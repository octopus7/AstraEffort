//! Interactive Windows player. The movie and live fly-through use the
//! same simulation timestamp, camera path and two-channel master.
use super::{camera::*, render::*};
use glam::*;
use std::{sync::Arc, time::Instant};
use wgpu::*;
use winit::{
    application::ApplicationHandler,
    dpi::PhysicalSize,
    event::{ElementState, MouseButton, MouseScrollDelta, WindowEvent},
    event_loop::{ActiveEventLoop, EventLoop},
    keyboard::{KeyCode as Key, PhysicalKey},
    window::{Window, WindowId},
};

#[cfg(windows)]
fn music(film: Option<bool>) -> bool {
    #[link(name = "winmm")]
    unsafe extern "system" {
        fn PlaySoundW(sound: *const u8, module: *mut std::ffi::c_void, flags: u32) -> i32;
    }
    const MEMORY: u32 = 4;
    const ASYNC: u32 = 1;
    const NODEFAULT: u32 = 2;
    const LOOP: u32 = 8;
    let (ptr, flags) = match film {
        None => (std::ptr::null(), 0),
        Some(true) => (
            include_bytes!("../assets/audio/film.wav").as_ptr(),
            MEMORY | ASYNC | NODEFAULT,
        ),
        Some(false) => (
            include_bytes!("../assets/audio/village.wav").as_ptr(),
            MEMORY | ASYNC | NODEFAULT | LOOP,
        ),
    };
    // Both buffers are static RIFF files embedded in this executable.
    // Their storage outlives asynchronous WinMM playback.
    unsafe { PlaySoundW(ptr, std::ptr::null_mut(), flags) != 0 }
}
#[cfg(not(windows))]
fn music(_: Option<bool>) -> bool {
    true
}

struct Live {
    window: Arc<Window>,
    surface: Surface<'static>,
    config: SurfaceConfiguration,
    renderer: Renderer,
    clock: Instant,
    paused: Option<Instant>,
    follow: Option<crate::people::Role>,
    cinema: Option<Instant>,
    morning: bool,
    camera: Camera,
    mode: u32,
    left: bool,
    right: bool,
    last: Option<Vec2>,
    silent: bool,
    frames: usize,
}
const HELP: &str = "Rill   ·   N Morning    R Residents    Space Pause    1–0 Views    V Village    W Well    C Film    M Music    F Shading    Esc Exit";
impl Live {
    fn new(events: &ActiveEventLoop, smoke: bool) -> Self {
        let attrs = Window::default_attributes()
            .with_title(HELP)
            .with_visible(!smoke)
            .with_inner_size(PhysicalSize::new(1440u32, 900u32))
            .with_min_inner_size(PhysicalSize::new(640u32, 360u32));
        let window = Arc::new(events.create_window(attrs).unwrap());
        let size = window.inner_size();
        let instance = Instance::default();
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
        let renderer = Renderer::new(adapter, size.width, size.height, 1, config.format, false);
        surface.configure(&renderer.d, &config);
        Self {
            window,
            surface,
            config,
            renderer,
            clock: Instant::now(),
            paused: None,
            follow: None,
            cinema: None,
            morning: false,
            camera: preset(13),
            mode: 0,
            left: false,
            right: false,
            last: None,
            silent: smoke,
            frames: 0,
        }
    }
    fn playback(&mut self, cinematic: bool) {
        self.mode = 0;
        if !music((!self.silent).then_some(cinematic)) {
            eprintln!("Unable to start the Windows audio device");
        }
        self.cinema = cinematic.then(Instant::now);
        self.window.set_title(if cinematic {
            if self.morning {
                "Morning Rounds    •    45 s    •    N Return"
            } else {
                "Where the Rill Bends    •    45 s    •    C Return"
            }
        } else {
            HELP
        });
    }
    fn resize(&mut self, size: PhysicalSize<u32>) {
        if size.width == 0 || size.height == 0 {
            return;
        }
        self.config.width = size.width;
        self.config.height = size.height;
        self.surface.configure(&self.renderer.d, &self.config);
    }
    fn key(&mut self, key: Key) {
        if matches!(key, Key::KeyC | Key::KeyN) {
            let desired = key == Key::KeyN;
            let start = self.cinema.is_none() || desired != self.morning;
            self.morning = desired;
            self.playback(start);
            return;
        }
        if key == Key::KeyM {
            self.silent = !self.silent;
            if self.cinema.is_none() || self.silent {
                music((!self.silent).then_some(false));
            } else {
                self.playback(true);
            }
            return;
        }
        if self.cinema.is_some() {
            self.playback(false);
        }
        if key == Key::Space {
            let now = Instant::now();
            if let Some(paused) = self.paused.take() {
                self.clock += now - paused;
            } else {
                self.paused = Some(now);
            }
            return;
        }
        if key == Key::KeyR {
            use crate::people::Role::*;
            let role = match self.follow {
                None => Herbalist,
                Some(Herbalist) => Carrier,
                Some(Carrier) => Farmer,
                Some(Farmer) => Herbalist,
            };
            self.follow = Some(role);
            let (p, facing) = self
                .renderer
                .people
                .as_ref()
                .unwrap()
                .focus(role, self.now());
            let angle = if role == Herbalist { 0.55 } else { -0.55 };
            self.camera = Camera::orbit(p, 3.75, facing + angle, 0.256);
            return;
        }
        let n = match key {
            Key::Digit1 => 0,
            Key::Digit2 => 1,
            Key::Digit3 => 2,
            Key::Digit4 => 3,
            Key::Digit5 => 4,
            Key::Digit6 => 5,
            Key::Digit7 => 6,
            Key::Digit8 => 7,
            Key::Digit9 => 8,
            Key::Digit0 => 16,
            Key::KeyT => 17,
            Key::KeyW => 11,
            Key::KeyL => 12,
            Key::KeyV | Key::Home => 13,
            Key::KeyG => 14,
            Key::KeyP => 15,
            Key::KeyH => 18,
            Key::KeyF => {
                self.mode = (self.mode + 1) % 8;
                return;
            }
            Key::ArrowLeft => {
                self.camera.yaw -= 0.1;
                return;
            }
            Key::ArrowRight => {
                self.camera.yaw += 0.1;
                return;
            }
            _ => return,
        };
        self.follow = None;
        self.camera = preset(n);
    }
    fn now(&self) -> f32 {
        self.paused
            .unwrap_or_else(Instant::now)
            .duration_since(self.clock)
            .as_secs_f32()
    }
    fn cursor(&mut self, p: Vec2) {
        let Some(last) = self.last.replace(p) else {
            return;
        };
        let d = p - last;
        if self.cinema.is_some() {
            return;
        }
        let c = &mut self.camera;
        if self.left {
            c.yaw -= d.x * 0.0048;
            c.elevation = (c.elevation + d.y * 0.0048).clamp(0.048, 1.569);
        }
        if self.right {
            self.follow = None;
            let right = vec3(c.yaw.cos(), 0., -c.yaw.sin());
            let up = (c.eye() - c.target).normalize().cross(right);
            let k = 2. * c.radius * (c.fov.to_radians() * 0.5).tan() / self.config.height as f32;
            c.target = (c.target + (-right * d.x + up * d.y) * k)
                .clamp(vec3(-20., 0., -28.5), vec3(20., 11., 11.5));
        }
    }
    fn draw(&mut self) {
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
        if self
            .cinema
            .is_some_and(|c| c.elapsed().as_secs_f32() >= DURATION)
        {
            self.playback(false);
        }
        let t = self
            .cinema
            .map_or_else(|| self.now(), |start| start.elapsed().as_secs_f32());
        let mut scene_time = t;
        let mut c = if self.cinema.is_some() && self.morning {
            let (camera, simulation) =
                crate::morning::shot(self.renderer.people.as_ref().unwrap(), t);
            scene_time = simulation;
            camera
        } else if self.cinema.is_some() {
            film(t)
        } else if let Some(role) = self.follow {
            let village = self.renderer.people.as_ref().unwrap();
            self.camera.target = village.focus(role, t).0;
            village.observer(self.camera)
        } else {
            self.camera
        };
        if self.cinema.is_none() {
            let aspect = self.config.width as f32 / self.config.height as f32;
            if c.fov < 24. && aspect < 2. {
                c.fov = 2.
                    * ((c.fov.to_radians() * 0.5).tan() * 2. / aspect)
                        .atan()
                        .to_degrees();
            }
        }
        let view = frame.texture.create_view(&Default::default());
        let mut enc = self.renderer.d.create_command_encoder(&Default::default());
        self.renderer.frame(
            &mut enc,
            &view,
            c,
            scene_time,
            self.mode,
            self.config.width as f32 / self.config.height as f32,
        );
        self.renderer.q.submit([enc.finish()]);
        self.window.pre_present_notify();
        self.renderer.q.present(frame);
        self.frames += 1;
    }
}
struct App {
    live: Option<Live>,
    smoke: bool,
    cinema: bool,
}
impl ApplicationHandler for App {
    fn resumed(&mut self, events: &ActiveEventLoop) {
        if self.live.is_some() {
            return;
        }
        let mut live = Live::new(events, self.smoke);
        live.draw();
        live.playback(self.cinema);
        if self.smoke {
            for key in [
                Key::KeyV,
                Key::Digit8,
                Key::KeyW,
                Key::Space,
                Key::KeyR,
                Key::KeyR,
                Key::KeyR,
                Key::Space,
                Key::KeyF,
                Key::KeyC,
                Key::KeyC,
                Key::KeyN,
                Key::KeyN,
                Key::Digit0,
            ] {
                live.key(key);
                live.draw();
            }
            live.renderer.d.poll(PollType::wait_indefinitely()).unwrap();
            println!("Windows swap chain presented {} frames", live.frames);
            assert!(live.frames > 0);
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
            WindowEvent::KeyboardInput { event, .. }
                if event.state.is_pressed() && !event.repeat =>
            {
                if let PhysicalKey::Code(code) = event.physical_key {
                    if code == Key::Escape {
                        if l.cinema.is_some() {
                            l.playback(false);
                        } else {
                            events.exit();
                        }
                    } else {
                        l.key(code);
                    }
                }
            }
            WindowEvent::CursorMoved { position, .. } => {
                l.cursor(vec2(position.x as f32, position.y as f32))
            }
            WindowEvent::MouseInput { state, button, .. } => {
                let on = state == ElementState::Pressed;
                match button {
                    MouseButton::Left => l.left = on,
                    MouseButton::Right => l.right = on,
                    _ => {}
                }
            }
            WindowEvent::MouseWheel { delta, .. } if l.cinema.is_none() => {
                let scroll = match delta {
                    MouseScrollDelta::LineDelta(_, d) => d,
                    MouseScrollDelta::PixelDelta(d) => d.y as f32 / 106.,
                };
                l.camera.radius = (l.camera.radius * (-0.117 * scroll).exp()).clamp(1., 83.);
            }
            WindowEvent::Focused(false) => {
                l.left = false;
                l.right = false;
                l.last = None;
            }
            WindowEvent::RedrawRequested => {
                l.draw();
                l.window.request_redraw();
            }
            _ => {}
        }
    }
    fn exiting(&mut self, _: &ActiveEventLoop) {
        music(None);
    }
}
pub fn run(smoke: bool, cinema: bool) {
    let events = EventLoop::new().unwrap();
    events
        .run_app(&mut App {
            live: None,
            smoke,
            cinema,
        })
        .unwrap();
}
