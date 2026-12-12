//! Windows viewer. Model picking uses the exact same layout as rendering.
use crate::{
    gallery::{Action, Gallery, Layout},
    render::*,
};
use egui::{Pos2, pos2};
use std::{sync::Arc, time::Instant};
use wgpu::*;
use winit::{
    application::ApplicationHandler,
    dpi::{PhysicalPosition, PhysicalSize},
    event::{ElementState, Ime, MouseButton, MouseScrollDelta, WindowEvent},
    event_loop::{ActiveEventLoop, EventLoop},
    keyboard::{KeyCode as Key, PhysicalKey},
    window::{Window, WindowId},
};

use winit::window::CursorIcon;
struct Live {
    window: Arc<Window>,
    surface: Surface<'static>,
    config: SurfaceConfiguration,
    renderer: Renderer,
    tick: Instant,
    gallery: Gallery,
    mouse: Option<Pos2>,
    press: Option<(Pos2, Option<Action>)>,
    drag: bool,
    pan: bool,
    frames: usize,
    minimized: bool,
    ime_allowed: bool,
}
impl Live {
    fn new(events: &ActiveEventLoop, smoke: bool) -> Self {
        let attrs = Window::default_attributes()
            .with_title("Rust Nature   ·   Mesh Showcase")
            .with_visible(!smoke)
            .with_inner_size(PhysicalSize::new(1440u32, 900u32))
            .with_min_inner_size(PhysicalSize::new(860u32, 540u32));
        let window = Arc::new(events.create_window(attrs).unwrap());
        let size = window.inner_size();
        let instance = Instance::new(InstanceDescriptor::new_without_display_handle_from_env());
        let surface = instance.create_surface(window.clone()).unwrap();
        let adapter = adapter(&instance, Some(&surface));
        let mut config = surface
            .get_default_config(&adapter, size.width, size.height)
            .expect("Window surface format");
        if let Some(format) = surface
            .get_capabilities(&adapter)
            .formats
            .iter()
            .find(|q| matches!(q, TextureFormat::Bgra8Unorm | TextureFormat::Rgba8Unorm))
        {
            config.format = *format;
        }
        config.present_mode = PresentMode::AutoVsync;

        let renderer = Renderer::new(
            adapter,
            size.width,
            size.height,
            config.format,
            Sampling::Adaptive,
        );
        surface.configure(&renderer.d, &config);
        Self {
            window,
            surface,
            config,
            renderer,
            tick: Instant::now(),
            gallery: Gallery::new(),
            mouse: None,
            press: None,
            drag: false,
            pan: false,
            frames: 0,
            minimized: false,
            ime_allowed: false,
        }
    }
    fn layout(&self) -> Layout {
        Layout::new(
            &self.renderer.catalog,
            &self.gallery,
            self.config.width,
            self.config.height,
        )
    }
    fn update_ime(&mut self) {
        let allowed = self.gallery.index.is_some();
        if self.ime_allowed != allowed {
            self.ime_allowed = allowed;
            self.window.set_ime_allowed(allowed);
            if allowed {
                self.place_ime();
            }
        }
    }
    fn place_ime(&self) {
        if self.ime_allowed {
            let l = self.layout();
            if let Some(panel) = l.index {
                let n = self
                    .gallery
                    .index
                    .as_ref()
                    .map_or(0, |idx| idx.query.chars().count());
                let x = panel.input.left() + (53. + n as f32 * 16.) * l.unit;
                self.window.set_ime_cursor_area(
                    PhysicalPosition::new(x, panel.input.top()),
                    PhysicalSize::new(1u32, panel.input.height() as u32),
                );
            }
        }
    }
    fn resize(&mut self, size: PhysicalSize<u32>) {
        self.minimized = size.width == 0 || size.height == 0;
        if self.minimized {
            return;
        }
        self.config.width = size.width;
        self.config.height = size.height;
        self.surface.configure(&self.renderer.d, &self.config);
        self.renderer.resize(size.width, size.height);
        self.place_ime();
        self.window.request_redraw();
    }
    fn scrub(&mut self, p: Pos2) {
        if let Some((a, b)) = self.layout().track() {
            self.gallery.seek((p.x - a.x) / (b.x - a.x));
        }
    }
    fn cursor(&mut self, p: Pos2) {
        let d = p - self.mouse.unwrap_or(p);
        self.mouse = Some(p);
        if self.gallery.tour.is_some() {
            self.window.set_cursor(CursorIcon::Pointer);
            return;
        }
        if matches!(self.press, Some((_, Some(Action::Scrub)))) && self.gallery.index.is_none() {
            self.scrub(p);
            self.window.set_cursor(CursorIcon::EwResize);
            return;
        }
        if self.gallery.index.is_none()
            && let Some((first, button)) = self.press
            && matches!(
                button,
                None | Some(Action::Inspect(_) | Action::ChooseLight(_))
            )
        {
            self.drag |= p.distance(first) > 4.;
            if self.drag {
                self.gallery.spinning = false;
                self.gallery.yaw -= 0.009 * d.x;
                let gallery = &mut self.gallery;
                let catalog = &self.renderer.catalog;
                let models = &catalog.groups[gallery.tab];
                let start = gallery.focus.unwrap_or(gallery.page * crate::catalog::PAGE);
                let count = if gallery.focus.is_some() {
                    1
                } else {
                    crate::catalog::PAGE
                };
                let mut bounds = (f32::MAX, f32::MIN);
                for &id in models.iter().skip(start).take(count) {
                    let pitch = catalog.models[id].pitch;
                    bounds = (bounds.0.min(pitch), bounds.1.max(pitch));
                }
                let pole = std::f32::consts::FRAC_PI_2;
                gallery.pitch =
                    (gallery.pitch + 0.007 * d.y).clamp(-pole - bounds.1, pole - bounds.0);
            }
        } else if self.gallery.index.is_none() && self.pan && self.gallery.focus.is_some() {
            let scale = if self.gallery.comparing() { 2. } else { 1. };
            self.gallery.pan += d * scale;
        }
        self.window.set_cursor(if self.drag || self.pan {
            CursorIcon::Grabbing
        } else if self.layout().hit(p).is_some() {
            CursorIcon::Pointer
        } else {
            CursorIcon::Grab
        });
    }
    fn button(&mut self, key: MouseButton, down: bool) {
        if self.gallery.tour.is_some() {
            self.drag = false;
            self.pan = false;
            self.press = None;
            if down && key == MouseButton::Left {
                self.gallery.key(&self.renderer.catalog, Key::Enter);
            }
            return;
        }
        if key == MouseButton::Right {
            self.pan = down;
        }
        if key != MouseButton::Left {
            return;
        }
        if down {
            self.press = self.mouse.map(|p| (p, self.layout().hit(p)));
            if let Some((p, Some(Action::Scrub))) = self.press {
                self.scrub(p);
            }
        } else {
            if !self.drag
                && let Some((_, Some(a))) = self.press.take()
                && self.mouse.and_then(|p| self.layout().hit(p)) == Some(a)
            {
                self.gallery.act(&self.renderer.catalog, a);
            }
            self.press = None;
            self.drag = false;
            if let Some(p) = self.mouse {
                self.cursor(p);
            }
        }
    }
    fn draw(&mut self) {
        if self.minimized {
            return;
        }
        let frame = match self.surface.get_current_texture() {
            CurrentSurfaceTexture::Success(frame) | CurrentSurfaceTexture::Suboptimal(frame) => {
                frame
            }
            CurrentSurfaceTexture::Outdated | CurrentSurfaceTexture::Lost => {
                self.resize(self.window.inner_size());
                return;
            }
            CurrentSurfaceTexture::Occluded | CurrentSurfaceTexture::Timeout => return,
            CurrentSurfaceTexture::Validation => panic!("swap chain rejected a frame"),
        };

        let now = Instant::now();
        self.gallery
            .advance((now - self.tick).as_secs_f32().min(0.1));
        self.tick = now;
        let view = frame.texture.create_view(&Default::default());
        let mut enc = self.renderer.d.create_command_encoder(&Default::default());
        let display = self
            .gallery
            .tour
            .as_ref()
            .map(|tour| tour.frame(self.config.width));
        let current = display.as_ref().unwrap_or(&self.gallery);
        let layout = Layout::new(
            &self.renderer.catalog,
            current,
            self.config.width,
            self.config.height,
        );
        self.renderer
            .draw(&mut enc, &view, current, &layout, self.mouse);
        self.renderer.q.submit([enc.finish()]);
        self.window.pre_present_notify();
        self.renderer.q.present(frame);
        self.frames += 1;
    }
    fn smoke(&mut self) {
        self.draw();
        let point = self.layout().slots[1].rect.center();
        self.cursor(point);
        self.button(MouseButton::Left, true);
        self.button(MouseButton::Left, false);
        assert_eq!(self.gallery.focus, Some(1));
        self.draw();
        for k in [
            Key::KeyF,
            Key::KeyH,
            Key::Escape,
            Key::Escape,
            Key::Digit2,
            Key::ArrowRight,
            Key::Digit5,
            Key::Digit7,
            Key::Digit8,
            Key::Enter,
            Key::ArrowDown,
            Key::ArrowDown,
            Key::ArrowUp,
            Key::Space,
            Key::KeyA,
        ] {
            assert!(!self.gallery.key(&self.renderer.catalog, k));
            self.draw();
        }
        assert_eq!(self.gallery.focus, Some(crate::catalog::PAGE));
        for k in [Key::Digit9, Key::Enter] {
            assert!(!self.gallery.key(&self.renderer.catalog, k));
        }
        self.cursor(self.layout().center(Action::Interact));
        self.button(MouseButton::Left, true);
        self.button(MouseButton::Left, false);
        assert!(self.gallery.opened);
        for _ in 0..4 {
            self.gallery.advance(0.25);
            self.draw();
        }
        assert_eq!(self.gallery.pose, 1.);
        self.gallery.key(&self.renderer.catalog, Key::KeyO);
        assert!(!self.gallery.opened);
        self.gallery.advance(0.8);
        self.draw();
        assert_eq!(self.gallery.pose, 0.);
        assert_eq!(self.gallery.focus, Some(0));
        self.cursor(self.layout().center(Action::Index));
        self.button(MouseButton::Left, true);
        self.button(MouseButton::Left, false);
        self.draw();
        self.gallery
            .index
            .as_mut()
            .unwrap()
            .type_text(&self.renderer.catalog, "tea blossom");
        self.draw();
        self.cursor(self.layout().center(Action::Pick(0)));
        self.button(MouseButton::Left, true);
        self.button(MouseButton::Left, false);
        self.draw();
        assert!(self.gallery.index.is_none());
        assert_eq!(self.gallery.tab, crate::gallery::CROP_TAB);
        // The paper cannot hide the model from below. Both poles should be
        // reachable and pulling back a single pixel must release the clamp.
        let id = self.renderer.catalog.groups[self.gallery.tab][self.gallery.focus.unwrap()];
        let elevation = self.renderer.catalog.models[id].pitch;
        let pole = std::f32::consts::FRAC_PI_2;
        self.cursor(pos2(680., 488.));
        self.button(MouseButton::Left, true);
        for (target, expected) in [
            (-280., -pole),
            (-279., -pole + 0.007),
            (698., pole),
            (697., pole - 0.007),
        ] {
            self.cursor(pos2(680., target));
            assert!((self.gallery.pitch + elevation - expected).abs() < 0.0001);
            self.draw();
        }
        self.button(MouseButton::Left, false);
        for expected in crate::lighting::Light::ALL
            .into_iter()
            .cycle()
            .skip(1)
            .take(4)
        {
            self.cursor(self.layout().center(Action::Light));
            self.button(MouseButton::Left, true);
            self.button(MouseButton::Left, false);
            assert_eq!(self.gallery.light, expected);
            self.draw();
        }
        self.cursor(self.layout().center(Action::Relight(-1)));
        self.button(MouseButton::Left, true);
        self.button(MouseButton::Left, false);
        assert_eq!(self.gallery.azimuth, -15.);
        self.draw();
        self.gallery.key(&self.renderer.catalog, Key::Period);
        assert_eq!(self.gallery.azimuth, 0.);
        self.draw();
        self.cursor(self.layout().center(Action::Compare));
        self.button(MouseButton::Left, true);
        self.button(MouseButton::Left, false);
        assert!(self.gallery.comparing());
        self.draw();
        let night = crate::lighting::Light::Moonlight;
        let p = self.layout().center(Action::ChooseLight(night));
        let yaw = self.gallery.yaw;
        self.cursor(p);
        self.button(MouseButton::Left, true);
        self.cursor(p + egui::vec2(17., 12.));
        self.button(MouseButton::Left, false);
        assert!(self.gallery.comparing() && self.gallery.yaw != yaw);
        self.draw();
        self.button(MouseButton::Left, true);
        self.button(MouseButton::Left, false);
        assert!(!self.gallery.comparing() && self.gallery.light == night);
        self.draw();
        let before = (self.gallery.tab, self.gallery.focus, self.gallery.light);
        self.cursor(
            self.layout()
                .center(Action::Tour(crate::tour::Program::Classic)),
        );
        self.button(MouseButton::Left, true);
        self.button(MouseButton::Left, false);
        assert!(self.gallery.tour.is_some());
        self.draw();
        for key in [Key::ArrowLeft, Key::Space, Key::ArrowRight, Key::Escape] {
            assert!(!self.gallery.key(&self.renderer.catalog, key));
            self.draw();
        }
        assert!(self.gallery.tour.is_none());
        assert_eq!(
            (self.gallery.tab, self.gallery.focus, self.gallery.light),
            before
        );
        self.gallery.key(&self.renderer.catalog, Key::KeyD);
        self.gallery.key(&self.renderer.catalog, Key::ArrowRight);
        self.draw();
        self.button(MouseButton::Left, true);
        self.button(MouseButton::Left, false);
        assert!(self.gallery.tour.is_none());
        assert_eq!(
            (self.gallery.tab, self.gallery.focus),
            (crate::gallery::CROP_TAB, Some(0))
        );
        self.draw();
        self.renderer.d.poll(PollType::wait_indefinitely()).unwrap();
        for key in [Key::KeyE, Key::ArrowLeft, Key::Space, Key::Enter] {
            assert!(!self.gallery.key(&self.renderer.catalog, key));
            self.draw();
        }
        assert!(self.gallery.tour.is_none() && self.gallery.paused);
        let id = self.renderer.catalog.groups[self.gallery.tab][self.gallery.focus.unwrap()];
        assert_eq!(self.renderer.catalog.models[id].name, "Ferris wheel");
        let (a, b) = self.layout().track().unwrap();
        self.cursor(a);
        self.button(MouseButton::Left, true);
        self.cursor(a + (b - a) * 0.39);
        self.button(MouseButton::Left, false);
        self.draw();
        assert!(self.gallery.holding_pose && (self.gallery.pose - 0.39).abs() < 0.001);
        self.gallery.key(&self.renderer.catalog, Key::KeyO);
        self.draw();
        assert!(!self.gallery.holding_pose);
        self.renderer.d.poll(PollType::wait_indefinitely()).unwrap();
        self.gallery.key(&self.renderer.catalog, Key::Slash);
        self.update_ime();
        assert!(self.ime_allowed);
        let c = &self.renderer.catalog;
        let index = self.gallery.index.as_mut().unwrap();
        index.type_text(c, "녹");
        index.preedit(c, "차");
        self.draw();
        self.gallery
            .index
            .as_mut()
            .unwrap()
            .type_text(&self.renderer.catalog, "차");
        for action in [
            Action::FilterActions,
            Action::Tour(crate::tour::Program::Fields),
        ] {
            self.cursor(self.layout().center(action));
            self.button(MouseButton::Left, true);
            self.button(MouseButton::Left, false);
            self.update_ime();
            self.draw();
        }
        assert!(!self.ime_allowed && self.gallery.tour.is_some());
        self.gallery.key(&self.renderer.catalog, Key::ArrowRight);
        self.draw();
        self.gallery.key(&self.renderer.catalog, Key::Enter);
        assert_eq!(
            (self.gallery.tab, self.gallery.focus),
            (crate::gallery::CROP_TAB, Some(0))
        );
        self.renderer.d.poll(PollType::wait_indefinitely()).unwrap();
        println!("Windows swap chain presented {} frames", self.frames);
        assert_eq!(before.1, Some(2 * crate::catalog::PAGE + 1));
        assert!(self.frames > 0);
    }
}

struct App {
    live: Option<Live>,
    tour: Option<crate::tour::Program>,
    smoke: bool,
}
impl ApplicationHandler for App {
    fn resumed(&mut self, events: &ActiveEventLoop) {
        if self.live.is_some() {
            return;
        }
        let mut live = Live::new(events, self.smoke);
        if let Some(program) = self.tour {
            live.gallery
                .act(&live.renderer.catalog, Action::Tour(program));
        }
        if self.smoke {
            live.smoke();
            events.exit();
        } else {
            live.window.request_redraw();
        }
        self.live = Some(live);
    }
    fn window_event(&mut self, events: &ActiveEventLoop, _: WindowId, event: WindowEvent) {
        let Some(l) = &mut self.live else {
            return;
        };
        match event {
            WindowEvent::CloseRequested => events.exit(),
            WindowEvent::Resized(size) => l.resize(size),
            WindowEvent::Ime(ime) => {
                if let Some(index) = &mut l.gallery.index {
                    let c = &l.renderer.catalog;
                    match ime {
                        Ime::Preedit(text, _) => index.preedit(c, &text),
                        Ime::Commit(text) => index.type_text(c, &text),
                        Ime::Disabled => index.preedit(c, ""),
                        Ime::Enabled => {}
                    }
                    l.place_ime();
                }
            }
            WindowEvent::KeyboardInput { event, .. } if event.state.is_pressed() => {
                if l.gallery.index.as_ref().is_some_and(|idx| idx.composing()) {
                    return;
                }
                if let Some(index) = &mut l.gallery.index
                    && let Some(text) = event.text.as_deref()
                    && text.chars().any(|c| !c.is_control())
                {
                    index.type_text(&l.renderer.catalog, text);
                } else if let PhysicalKey::Code(k) = event.physical_key
                    && (!event.repeat || l.gallery.index.is_some())
                    && l.gallery.key(&l.renderer.catalog, k)
                {
                    events.exit();
                }
            }
            WindowEvent::CursorMoved { position, .. } => {
                l.cursor(pos2(position.x as f32, position.y as f32))
            }
            WindowEvent::CursorLeft { .. } => l.mouse = None,
            WindowEvent::MouseInput { state, button, .. } => {
                l.button(button, state == ElementState::Pressed)
            }
            WindowEvent::MouseWheel { delta, .. } => {
                let scroll = match delta {
                    MouseScrollDelta::LineDelta(_, d) => d,
                    MouseScrollDelta::PixelDelta(d) => d.y as f32 / 106.,
                };
                let hit = l.mouse.and_then(|p| l.layout().hit(p));
                l.gallery.wheel(&l.renderer.catalog, hit, scroll);
            }
            WindowEvent::Focused(false) => {
                l.mouse = None;
                l.press = None;
                l.drag = false;
                l.pan = false;
            }
            WindowEvent::RedrawRequested => {
                l.draw();
                if !l.minimized && l.gallery.needs_frame() {
                    l.window.request_redraw();
                }
                return;
            }
            _ => return,
        }
        l.update_ime();
        l.window.request_redraw();
    }
}

pub fn run(smoke: bool, tour: Option<crate::tour::Program>) {
    EventLoop::new()
        .unwrap()
        .run_app(&mut App {
            live: None,
            smoke,
            tour,
        })
        .unwrap();
}
