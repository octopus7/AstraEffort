//! Windows desktop lifecycle. Only live gameplay may capture the mouse or open
//! an audio device. The surface smoke test runs an isolated, silent session.
mod overlay;
mod probe;
use crate::{
    audio::Audio,
    game::{self, Game},
    gpu::Gpu,
    hud::{self, Hud, Mode},
    render::Renderer,
    session::{Command, SEED, Session},
};
use anyhow::{Context, Result};
use std::{
    path::PathBuf,
    sync::Arc,
    time::{Duration, Instant, SystemTime, UNIX_EPOCH},
};
use winit::{
    application::ApplicationHandler,
    dpi::{PhysicalPosition, PhysicalSize},
    event::{DeviceEvent, DeviceId, ElementState, MouseScrollDelta, WindowEvent},
    event_loop::{ActiveEventLoop, ControlFlow, EventLoop},
    keyboard::{KeyCode, PhysicalKey},
    window::{CursorGrabMode, Fullscreen, Window, WindowId},
};

pub fn run(test_dir: Option<PathBuf>) -> Result<()> {
    let event_loop = EventLoop::new()?;
    let mut app = App {
        test_dir,
        desktop: None,
        error: None,
    };
    event_loop.run_app(&mut app)?;
    if let Some(error) = app.error {
        return Err(error);
    }
    Ok(())
}

// Keep the request separate from OS permission. A failed grab is retried
// only on the next entry into focused gameplay, never on every redraw.
#[derive(Default)]
struct MouseCapture {
    requested: bool,
    previous: Option<PhysicalPosition<f64>>,
}

impl MouseCapture {
    fn update(
        &mut self,
        requested: bool,
        mut grab: impl FnMut(CursorGrabMode) -> bool,
    ) -> Option<bool> {
        if requested == self.requested {
            return None;
        }
        self.requested = requested;
        self.previous = None;
        if requested {
            Some(grab(CursorGrabMode::Confined) || grab(CursorGrabMode::Locked))
        } else {
            grab(CursorGrabMode::None);
            Some(false)
        }
    }

    fn window_delta(&mut self, position: PhysicalPosition<f64>) -> Option<(f64, f64)> {
        let last = self.previous.replace(position)?;
        Some((position.x - last.x, position.y - last.y))
    }

    fn leave(&mut self, grabbed: bool, session: &mut Session) {
        self.previous = None;
        session.cursor = None;
        if self.requested && !grabbed {
            // A release outside this window might never arrive.
            session.input.mine = false;
            session.input.place = false;
        }
    }

    // At the edge of a fullscreen display an unconfined pointer cannot
    // turn any further. Arrow key presses and repeats still allow a turn.
    fn arrow_delta(&self, grabbed: bool, key: KeyCode) -> Option<(f64, f64)> {
        if !self.requested || grabbed {
            return None;
        }
        match key {
            KeyCode::ArrowLeft => Some((-24., 0.)),
            KeyCode::ArrowRight => Some((24., 0.)),
            KeyCode::ArrowUp => Some((0., -24.)),
            KeyCode::ArrowDown => Some((0., 24.)),
            _ => None,
        }
    }
}

struct Desktop {
    window: Arc<Window>,
    gpu: Gpu,
    config: wgpu::SurfaceConfiguration,
    renderer: Renderer,
    blitter: wgpu::util::TextureBlitter,
    session: Session,
    hud: Hud,
    audio: Option<Audio>,
    last_frame: Instant,
    last_save: Instant,
    screenshot: bool,
    focused: bool,
    capture: MouseCapture,
    grabbed: bool,
    scroll: f32,
    test_dir: Option<PathBuf>,
    frame_count: u32,
    chart_open: bool,
    overlay: overlay::Cache,
}

impl Desktop {
    fn create(events: &ActiveEventLoop, test_dir: Option<PathBuf>) -> Result<Self> {
        let testing = test_dir.is_some();
        let size = if testing {
            PhysicalSize::new(960, 540)
        } else {
            initial_size(events.primary_monitor().map(|m| m.size()))
        };
        let attrs = Window::default_attributes()
            .with_window_icon(winit::window::Icon::from_rgba(crate::art::icon(), 64, 64).ok())
            .with_title("rustcraft  •  Tideglass Islands")
            .with_inner_size(size)
            .with_min_inner_size(PhysicalSize::new(720, 405))
            .with_active(!testing)
            .with_visible(false);
        let window = Arc::new(events.create_window(attrs)?);
        let gpu = pollster::block_on(Gpu::open(Some(window.clone())))?;
        let (width, height) = window.inner_size().into();
        let surface = gpu.surface.as_ref().unwrap();
        let mut config = surface
            .get_default_config(&gpu.adapter, width, height)
            .context("Windows compositor does not support this video mode")?;
        config.present_mode = wgpu::PresentMode::AutoVsync;
        let caps = surface.get_capabilities(&gpu.adapter);
        if let Some(srgb) = caps.formats.into_iter().find(|f| f.is_srgb()) {
            config.format = srgb;
        }
        if testing && caps.usages.contains(wgpu::TextureUsages::COPY_SRC) {
            config.usage |= wgpu::TextureUsages::COPY_SRC;
        }
        surface.configure(&gpu.device, &config);
        let blitter = wgpu::util::TextureBlitter::new(&gpu.device, config.format);
        let session = if let Some(dir) = &test_dir {
            Session::from_game(Game::new(SEED), dir.join("isolated.rct"))
        } else {
            Session::open(game::save_path())
        };
        let renderer = Renderer::new_scaled(&gpu, width, height, session.render_percent);
        let hud = Hud::new();
        let mut audio = (!testing).then(Audio::new);
        if let Some(engine) = audio.as_mut() {
            engine.set_enabled(session.sound_on);
        }
        let now = Instant::now();
        if !testing {
            window.set_visible(true);
        }
        let focused = !testing && window.has_focus();
        let mut game = Self {
            window,
            gpu,
            config,
            renderer,
            blitter,
            session,
            hud,
            audio,
            test_dir,
            last_frame: now,
            last_save: now,
            screenshot: false,
            focused,
            capture: MouseCapture::default(),
            grabbed: false,
            scroll: 0.,
            frame_count: 0,
            chart_open: false,
            overlay: overlay::Cache::default(),
        };
        game.sync_cursor();
        Ok(game)
    }

    fn sync_cursor(&mut self) {
        let lock = self.focused && self.session.active() && self.test_dir.is_none();
        if let Some(grabbed) = self
            .capture
            .update(lock, |mode| self.window.set_cursor_grab(mode).is_ok())
        {
            self.grabbed = grabbed;
            self.window.set_cursor_visible(!grabbed);
        }
    }

    fn resize(&mut self, size: PhysicalSize<u32>) {
        if size.width == 0 || size.height == 0 {
            return;
        }
        let changed = (self.config.width, self.config.height) != (size.width, size.height);
        self.config.width = size.width;
        self.config.height = size.height;
        self.gpu
            .surface
            .as_ref()
            .unwrap()
            .configure(&self.gpu.device, &self.config);
        if changed {
            self.renderer.resize(
                &self.gpu,
                size.width,
                size.height,
                self.session.render_percent,
            );
        }
    }

    fn command(&mut self, command: Command, events: &ActiveEventLoop) {
        match command {
            Command::None => {}
            Command::Quit => {
                if self.test_dir.is_some() || self.session.try_quit(self.focused) {
                    events.exit();
                }
            }
            Command::Sound => {
                if let Some(audio) = &mut self.audio {
                    audio.set_enabled(!audio.enabled());
                    self.session.sound_on = audio.enabled();
                    self.session.say(if !audio.available() {
                        "NO AUDIO DEVICE"
                    } else if audio.enabled() {
                        "SOUND ON"
                    } else {
                        "SOUND OFF"
                    });
                }
            }
            Command::Screenshot => self.screenshot = true,
            Command::RenderScale => self.renderer.resize(
                &self.gpu,
                self.config.width,
                self.config.height,
                self.session.render_percent,
            ),
            Command::Fullscreen => {
                let want = self.window.fullscreen().is_none();
                self.window.set_fullscreen(
                    want.then(|| Fullscreen::Borderless(self.window.current_monitor())),
                );
            }
        }
        self.sync_cursor();
    }

    fn redraw(&mut self, events: &ActiveEventLoop) -> Result<()> {
        let now = Instant::now();
        let testing = self.test_dir.is_some();
        let dt = if testing {
            1. / 60.
        } else {
            now.duration_since(self.last_frame).as_secs_f32().min(0.1)
        };
        self.last_frame = now;
        if testing {
            self.probe_step(events)?;
        }
        self.session.tick(dt);
        let camera = self.session.camera();
        if let Some(audio) = self.audio.as_mut() {
            audio.set_rain(self.session.studio.rain);
            audio.set_underwater(camera.underwater);
            audio.update(&self.session.game, !self.session.active() || !self.focused);
        }
        self.session.game.events.clear();
        if !testing && self.last_save.elapsed() >= Duration::from_secs(120) && self.session.active()
        {
            self.session.start_autosave();
            self.last_save = now;
        }

        let surface = self.gpu.surface.as_ref().unwrap();
        use wgpu::CurrentSurfaceTexture::*;
        let frame = match surface.get_current_texture() {
            Success(t) | Suboptimal(t) => t,
            Lost | Outdated => {
                self.resize(self.window.inner_size());
                return Ok(());
            }
            Timeout | Occluded if !testing => return Ok(()),
            error => anyhow::bail!("Could not acquire a window frame: {error:?}"),
        };
        let mut enc = self.gpu.encoder();
        if self.session.mode == Mode::Chart && !self.chart_open {
            let game = &self.session.game;
            self.hud
                .prepare_chart(&game.world, game.feet, game.yaw, game.discoveries);
            self.overlay = overlay::Cache::default();
        }
        self.chart_open = self.session.mode == Mode::Chart;
        self.hud.set_korean(self.session.korean);
        self.hud.set_studio(self.session.studio);
        let mut state = self.session.state();
        if self.screenshot && state.mode == Mode::Studio {
            state.mode = Mode::Hidden;
        }
        if self
            .overlay
            .changed(&state, self.session.korean, self.session.studio)
        {
            let pixels = self.hud.draw(&state);
            self.renderer.ui(&self.gpu, pixels, state.mode.layout_id());
        }
        self.renderer.render(
            &self.gpu,
            &mut self.session.game.world,
            camera,
            &self.session.effects,
            &mut enc,
        );
        let view = frame
            .texture
            .create_view(&wgpu::TextureViewDescriptor::default());
        self.blitter.copy(
            &self.gpu.device,
            &mut enc,
            &self.renderer.output().view,
            &view,
        );
        self.gpu.queue.submit([enc.finish()]);
        if testing {
            self.inspect_surface(&frame.texture)?;
        }
        self.window.pre_present_notify();
        self.gpu.queue.present(frame);
        self.session.notice_presented();
        if testing {
            self.screenshot = false;
            if self.frame_count == probe::LAST {
                self.finish_probe()?;
                events.exit();
            }
        } else if std::mem::take(&mut self.screenshot) {
            let stamp = SystemTime::now().duration_since(UNIX_EPOCH)?.as_millis();
            let path = self
                .session
                .save_path
                .with_file_name("Screenshots")
                .join(format!("rustcraft-{stamp}.png"));
            match self.gpu.capture(&self.renderer.output().texture, &path) {
                Ok(()) => self.session.say("SCREENSHOT SAVED"),
                Err(e) => {
                    eprintln!("{e}");
                    self.session.say("SCREENSHOT FAILED");
                }
            }
        }
        self.frame_count = self.frame_count.wrapping_add(1);
        Ok(())
    }
}

struct App {
    test_dir: Option<PathBuf>,
    desktop: Option<Desktop>,
    error: Option<anyhow::Error>,
}

impl ApplicationHandler for App {
    fn resumed(&mut self, events: &ActiveEventLoop) {
        if self.desktop.is_some() {
            return;
        }
        match Desktop::create(events, self.test_dir.clone()) {
            Ok(desktop) => self.desktop = Some(desktop),
            Err(error) => {
                self.error = Some(error);
                events.exit();
            }
        }
    }

    fn device_event(&mut self, _: &ActiveEventLoop, _: DeviceId, event: DeviceEvent) {
        if let Some(d) = self.desktop.as_mut()
            && d.grabbed
            && let DeviceEvent::MouseMotion { delta: (dx, dy) } = event
        {
            d.session.look(dx, dy);
        }
    }

    fn window_event(&mut self, events: &ActiveEventLoop, _: WindowId, event: WindowEvent) {
        let Some(d) = self.desktop.as_mut() else {
            return;
        };
        let command = match event {
            WindowEvent::CloseRequested => Command::Quit,
            WindowEvent::Focused(focused) => {
                d.focused = focused;
                if !focused && let Some(audio) = &mut d.audio {
                    audio.update(&d.session.game, true);
                }
                if !focused && d.test_dir.is_none() {
                    d.session.blur();
                    d.scroll = 0.;
                }
                d.last_frame = Instant::now();
                Command::None
            }
            WindowEvent::Resized(size) => {
                d.resize(size);
                Command::None
            }
            WindowEvent::RedrawRequested => {
                if d.test_dir.is_none()
                    && let Err(e) = d.redraw(events)
                {
                    self.error = Some(e);
                    events.exit();
                }
                Command::None
            }
            WindowEvent::KeyboardInput {
                event,
                is_synthetic: false,
                ..
            } if d.focused => {
                if let PhysicalKey::Code(key) = event.physical_key {
                    let down = event.state == ElementState::Pressed;
                    if down && let Some((dx, dy)) = d.capture.arrow_delta(d.grabbed, key) {
                        d.session.look(dx, dy);
                    }
                    d.session.key(key, down, event.repeat)
                } else {
                    Command::None
                }
            }
            WindowEvent::MouseInput { state, button, .. } if d.focused => {
                d.session.button(button, state == ElementState::Pressed)
            }
            WindowEvent::MouseWheel { delta, .. } if d.focused => {
                d.scroll += match delta {
                    MouseScrollDelta::LineDelta(_, y) => y,
                    MouseScrollDelta::PixelDelta(v) => v.y as f32 / 48.,
                };
                let steps = d.scroll.trunc() as i32;
                d.scroll -= steps as f32;
                d.session.scroll(steps);
                Command::None
            }
            WindowEvent::CursorMoved { position, .. } if !d.grabbed && d.capture.requested => {
                // With a visible, unconfined cursor, use only in-window
                // movement. Raw device motion is exclusive to a real grab.
                if let Some((dx, dy)) = d.capture.window_delta(position) {
                    d.session.look(dx, dy);
                }
                Command::None
            }
            WindowEvent::CursorMoved { position, .. } if !d.grabbed => {
                d.session.pointer(hud_coordinates(
                    d.session.mode,
                    d.config.width,
                    d.config.height,
                    position.x,
                    position.y,
                ));
                Command::None
            }
            WindowEvent::CursorLeft { .. } => {
                d.capture.leave(d.grabbed, &mut d.session);
                Command::None
            }
            _ => return,
        };
        d.command(command, events);
    }

    fn about_to_wait(&mut self, events: &ActiveEventLoop) {
        let Some(d) = self.desktop.as_mut() else {
            return;
        };
        if events.exiting() {
            return;
        }
        if d.test_dir.is_some() {
            events.set_control_flow(ControlFlow::Poll);
            if let Err(e) = d.redraw(events) {
                self.error = Some(e);
                events.exit();
            }
        } else if d.window.is_minimized().unwrap_or(false) {
            events.set_control_flow(ControlFlow::Wait);
        } else if d.focused && (d.session.active() || d.session.mode == Mode::Studio) {
            events.set_control_flow(ControlFlow::Poll);
            d.window.request_redraw();
        } else {
            let next = d.last_frame + Duration::from_millis(if d.focused { 33 } else { 200 });
            events.set_control_flow(ControlFlow::WaitUntil(next));
            if Instant::now() >= next {
                d.window.request_redraw();
            }
        }
    }
}

fn initial_size(screen: Option<PhysicalSize<u32>>) -> PhysicalSize<u32> {
    let Some(monitor) = screen else {
        return PhysicalSize::new(1280, 720);
    };
    let unit = ((monitor.width.saturating_sub(68) / 16)
        .min(monitor.height.saturating_sub(112) / 9))
    .clamp(45, 90);
    PhysicalSize::new(16 * unit, 9 * unit)
}

// Inverse of the aspect-preserving HUD transform in post.wgsl.
fn hud_coordinates(mode: Mode, width: u32, height: u32, x: f64, y: f64) -> [f32; 2] {
    let (w, h) = (width as f32, height as f32);
    let (cw, ch) = (hud::WIDTH as f32, hud::HEIGHT as f32);
    let scale = (w / cw).min(h / ch);
    let mut p = [
        (x as f32 - w * 0.5) / scale + cw * 0.5,
        (y as f32 - h * 0.5) / scale + ch * 0.5,
    ];
    if mode == Mode::Studio && w * ch > h * cw {
        p[0] -= (w / scale - cw) * 0.5;
    } else if mode == Mode::Play && h * cw > w * ch {
        // Stretch only empty rows between the top hints, central reticle
        // and bottom hotbar. The pixel art itself keeps a uniform scale.
        let dy = (h / scale - ch) * 0.5;
        if p[1] < 128. {
            p[1] = (p[1] + dy).min(128.);
        } else if p[1] > 276. {
            p[1] = (p[1] - dy).max(276.);
        }
    }
    p
}

#[test]
fn failed_mouse_capture_uses_only_local_deltas_until_resumed() {
    let mut mouse = MouseCapture::default();
    let mut calls = Vec::new();
    let result = mouse.update(true, |mode| {
        calls.push(mode);
        false
    });
    assert_eq!(calls, [CursorGrabMode::Confined, CursorGrabMode::Locked]);
    assert_eq!(result, Some(false), "keep the cursor visible");
    assert!(mouse.requested);
    assert_eq!(mouse.arrow_delta(false, KeyCode::ArrowUp), Some((0., -24.)));
    assert_eq!(
        mouse.arrow_delta(false, KeyCode::ArrowRight),
        Some((24., 0.))
    );
    assert_eq!(mouse.arrow_delta(false, KeyCode::KeyW), None);
    let point = PhysicalPosition::new;
    assert_eq!(mouse.window_delta(point(90., 80.)), None);
    for _ in 0..100 {
        assert_eq!(mouse.update(true, |_| panic!("busy retry")), None);
    }
    assert_eq!(mouse.window_delta(point(94., 79.)), Some((4., -1.)));
    let mut session = Session::from_game(Game::new(SEED), "unused".into());
    session.input.mine = true;
    session.input.place = true;
    mouse.leave(false, &mut session);
    assert!(!session.input.mine && !session.input.place);
    assert_eq!(mouse.window_delta(point(0., 200.)), None);
    assert_eq!(mouse.update(false, |_| true), Some(false));
    assert!(!mouse.requested && mouse.previous.is_none());
    assert_eq!(mouse.arrow_delta(false, KeyCode::ArrowRight), None);
    assert_eq!(
        mouse.update(true, |mode| mode == CursorGrabMode::Locked),
        Some(true)
    );
    assert_eq!(mouse.arrow_delta(true, KeyCode::ArrowRight), None);
    session.input.mine = true;
    mouse.leave(true, &mut session);
    assert!(session.input.mine);
}

#[test]
fn mouse_capture_changes_only_when_play_gains_or_loses_focus() {
    let mut mouse = MouseCapture::default();
    let mut calls = Vec::new();
    let mut grab = |mode| {
        calls.push(mode);
        true
    };
    assert_eq!(mouse.update(false, &mut grab), None);
    assert_eq!(mouse.update(true, &mut grab), Some(true));
    assert_eq!(mouse.update(true, &mut grab), None);
    assert_eq!(mouse.update(false, &mut grab), Some(false));
    assert_eq!(mouse.update(false, &mut grab), None);
    assert_eq!(calls, [CursorGrabMode::Confined, CursorGrabMode::None]);
}

#[test]
fn gui_mapping_preserves_wide_and_tall_hit_regions() {
    for (w, h) in [
        (1024, 768),
        (2560, 1080),
        (1440, 810),
        (1365, 767),
        (720, 405),
        (820, 912),
    ] {
        let scale = (w as f64 / 720.).min(h as f64 / 405.);
        let mapped = hud_coordinates(
            Mode::Palette,
            w,
            h,
            0.5 * w as f64 + 234. * scale,
            0.5 * h as f64 + 105.5 * scale,
        );
        assert!((mapped[0] - 594.).abs() < 0.001 && (mapped[1] - 308.).abs() < 0.001);
    }
    let size = initial_size(Some(PhysicalSize::new(1366, 768)));
    assert!(size.height <= 656 && size.width <= 1298);
}

#[test]
fn standard_windows_keep_the_centered_transform() {
    for (w, h) in [(720, 405), (960, 540), (1280, 720), (1920, 1080)] {
        for (x, y) in [(8., 17.), (591.5, 299.5), (w as f64 - 3., h as f64 - 5.)] {
            let centered = hud_coordinates(Mode::Palette, w, h, x, y);
            for mode in [Mode::Play, Mode::Studio, Mode::Hidden] {
                assert_eq!(hud_coordinates(mode, w, h, x, y), centered);
            }
        }
    }
}

#[test]
fn tall_play_keeps_edge_insets_and_a_centered_reticle() {
    for (w, h) in [(813, 651), (1024, 768), (720, 1600)] {
        let scale = w as f64 / 720.;
        let sample = |y| hud_coordinates(Mode::Play, w, h, w as f64 * 0.5, y)[1];
        assert!((sample(13. * scale) - 13.).abs() < 0.001);
        assert!((sample(h as f64 - 46. * scale) - 359.).abs() < 0.001);
        assert!((sample(h as f64 * 0.5) - 202.5).abs() < 0.001);
        // A monotonic mapping prevents repeated or mirrored HUD bands.
        let mut previous = -1.;
        for y in 0..h {
            let row = sample(y as f64 + 0.5);
            assert!(row >= previous && row < 405.);
            previous = row;
        }
    }
}
