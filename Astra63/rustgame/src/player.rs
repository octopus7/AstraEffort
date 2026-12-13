//! Native player. Input, simulation and UI switch together so a recording
//! never inherits the local player's pose, keys, debug pass or clock.
use crate::{
    camera::*,
    cinema::{Cast, REELS, Reel, Shot},
    people::{Avatar, ROLES, Role},
    render::*,
    ui::{self, Overlay, Page, Panel, Target},
};
use glam::*;
use std::{collections::HashSet, sync::Arc, time::Instant};
use wgpu::*;
use winit::{
    application::ApplicationHandler,
    dpi::PhysicalSize,
    event::{ElementState, MouseButton, MouseScrollDelta, WindowEvent},
    event_loop::{ActiveEventLoop, EventLoop},
    keyboard::{KeyCode as Key, PhysicalKey},
    window::{CursorIcon, Fullscreen, Window, WindowId},
};

#[cfg(windows)]
fn music(track: Option<&[u8]>, repeat: bool) -> bool {
    #[link(name = "winmm")]
    unsafe extern "system" {
        fn PlaySoundW(sound: *const u8, module: *mut std::ffi::c_void, flags: u32) -> i32;
    }
    const MEMORY: u32 = 4;
    const ASYNC: u32 = 1;
    const NODEFAULT: u32 = 2;
    const LOOP: u32 = 8;

    let (ptr, flags) = match track {
        None => (std::ptr::null(), 0),
        Some(bytes) => (
            bytes.as_ptr(),
            MEMORY | ASYNC | NODEFAULT | if repeat { LOOP } else { 0 },
        ),
    };
    // Sound stops playback before it reuses or releases the backing storage.
    unsafe { PlaySoundW(ptr, std::ptr::null_mut(), flags) != 0 }
}
#[cfg(not(windows))]
fn music(_: Option<&[u8]>, _: bool) -> bool {
    true
}

#[derive(Default)]
struct Sound {
    tail: Vec<u8>,
}
impl Sound {
    // The five masters are canonical stereo PCM WAV files. Seeking must
    // resume on a whole sample, even when pausing in the middle of a shot.
    fn prepare_tail(&mut self, wav: &[u8], time: f32) {
        let stride = u16::from_le_bytes(wav[32..34].try_into().unwrap()) as usize;
        let rate = u32::from_le_bytes(wav[24..28].try_into().unwrap());
        let start = (44 + (time * rate as f32) as usize * stride).min(wav.len());
        self.tail.clear();
        self.tail.extend_from_slice(&wav[..44]);
        self.tail.extend_from_slice(&wav[start..]);
        let len = self.tail.len() as u32;
        self.tail[4..8].copy_from_slice(&(len - 8).to_le_bytes());
        self.tail[40..44].copy_from_slice(&(len - 44).to_le_bytes());
    }
    fn play(&mut self, screen: Screen, mute: bool, paused: bool, t: f32) {
        music(None, false);
        if mute {
            return;
        }
        let ok = if let Screen::Movie(reel, _) = screen {
            if paused {
                return;
            }
            let Some(wav) = reel.soundtrack() else {
                return;
            };
            if t <= 0. {
                music(Some(wav), false)
            } else {
                self.prepare_tail(wav, t);
                self.tail.len() == 44 || music(Some(&self.tail), false)
            }
        } else {
            music(Some(include_bytes!("../assets/audio/village.wav")), true)
        };
        if !ok {
            eprintln!("Windows audio device unavailable");
        }
    }
}
impl Drop for Sound {
    fn drop(&mut self) {
        music(None, false);
    }
}
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Screen {
    Menu(Page),
    Play,
    Photo,
    Movie(Reel, Option<usize>),
}
struct Live {
    window: Arc<Window>,
    surface: Surface<'static>,
    config: SurfaceConfiguration,
    renderer: Renderer,
    overlay: Overlay,
    screen: Screen,
    focus: usize,
    sound: Sound,
    silent: bool,
    tick: Instant,
    time: f32,
    backdrop_time: f32,
    paused: bool,
    hints: f32,
    avatar: Option<Avatar>,
    boom: Camera,
    camera: Camera,
    follow: Option<Role>,
    mode: u32,
    held: HashSet<Key>,
    left: bool,
    right: bool,
    last: Option<Vec2>,
    frames: usize,
    quit: bool,
}
const TITLE: &str = "Where the Rill Bends";
impl Live {
    fn new(events: &ActiveEventLoop, smoke: bool) -> Self {
        let attrs = Window::default_attributes()
            .with_title(TITLE)
            .with_visible(!smoke)
            .with_inner_size(PhysicalSize::new(1440u32, 810u32))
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

        let overlay = Overlay::new(&renderer, config.format);
        Self {
            window,
            surface,
            config,
            renderer,
            overlay,
            screen: Screen::Menu(Page::Title),
            focus: 0,
            sound: Sound::default(),
            silent: smoke,
            tick: Instant::now(),
            time: 0.,
            backdrop_time: 0.,
            paused: false,
            hints: 0.,
            avatar: None,
            boom: preset(13),
            camera: preset(13),
            follow: None,
            mode: 0,
            held: HashSet::new(),
            left: false,
            right: false,
            last: None,
            frames: 0,
            quit: false,
        }
    }
    fn resize(&mut self, size: PhysicalSize<u32>) {
        if size.width == 0 || size.height == 0 {
            return;
        }
        self.config.width = size.width;
        self.config.height = size.height;
        self.surface.configure(&self.renderer.d, &self.config);
    }

    fn aspect(&self) -> f32 {
        self.config.width as f32 / self.config.height as f32
    }
    fn audio(&mut self) {
        self.sound
            .play(self.screen, self.silent, self.paused, self.time);
    }
    fn clear_input(&mut self) {
        self.held.clear();
        self.left = false;
        self.right = false;
    }
    fn switch(&mut self, screen: Screen, focus: usize) {
        let from = self.screen;
        self.screen = screen;
        self.focus = focus;
        self.clear_input();
        self.paused = false;
        self.mode = 0;
        self.follow = None;
        self.hints = 0.;
        self.window.set_cursor(CursorIcon::Default);
        self.window
            .set_cursor_visible(!matches!(screen, Screen::Movie(..)));
        self.window.set_title(TITLE);
        match screen {
            Screen::Menu(Page::Title | Page::Films) => {
                self.avatar = None;
            }
            Screen::Menu(_) => {}
            Screen::Play => {
                if from == Screen::Menu(Page::Characters) {
                    self.hints = 8.;
                }
            }
            Screen::Photo => {
                self.hints = f32::INFINITY;
                self.paused = self.avatar.is_some();
                if self.avatar.is_none() {
                    self.time = 0.;
                    self.camera = preset(13);
                }
            }
            Screen::Movie(reel, shot) => {
                self.time = shot.map_or(0., |i| reel.cuts()[i]);
                self.window.set_title(&format!(
                    "{}   ·   {}   ·   Esc to return",
                    reel.title(),
                    reel.series()
                ));
            }
        }
        if matches!(from, Screen::Movie(..)) || matches!(screen, Screen::Movie(..)) {
            self.audio();
        }
        self.tick = Instant::now();
    }
    fn menu(&mut self, page: Page, i: usize) {
        self.switch(Screen::Menu(page), i);
    }
    fn start(&mut self, role: Role) {
        let hero = Avatar::spawn(self.renderer.people.as_ref().unwrap(), role);
        self.boom = hero.camera();
        self.camera = self.boom;
        self.avatar = Some(hero);
        self.time = 0.;
        self.switch(Screen::Play, 0);
    }
    fn back(&mut self) {
        match self.screen {
            Screen::Menu(Page::Title) => self.quit = true,
            Screen::Menu(Page::Characters) if self.avatar.is_some() => self.menu(Page::Pause, 1),
            Screen::Menu(Page::Films) => self.menu(Page::Title, 1),
            Screen::Menu(Page::Pause) => self.switch(Screen::Play, 0),
            Screen::Movie(reel, Some(i)) => self.menu(Page::Shots(reel), i),
            Screen::Movie(reel, None) | Screen::Menu(Page::Shots(reel)) => {
                self.menu(Page::Films, reel.index())
            }
            Screen::Play => self.menu(Page::Pause, 0),
            Screen::Photo if self.avatar.is_some() => self.menu(Page::Pause, 2),
            _ => self.menu(Page::Title, 0),
        }
    }
    fn select(&mut self, target: Target) {
        let Screen::Menu(page) = self.screen else {
            return;
        };
        let i = match target {
            Target::Back => return self.back(),
            Target::Sound => return self.key(Key::KeyM),
            Target::Shots(i) => return self.menu(Page::Shots(REELS[i]), 0),
            Target::Turn(dir) => {
                self.focus = page.turn(self.focus, dir);
                return;
            }
            Target::Select(i) => i,
        };
        match page {
            Page::Title if i == 0 => self.menu(Page::Characters, 0),
            Page::Title => self.menu(Page::Films, 0),
            Page::Characters => self.start(ROLES[i]),
            Page::Films => self.switch(Screen::Movie(REELS[i], None), 0),
            Page::Shots(reel) => self.switch(Screen::Movie(reel, Some(i)), 0),
            Page::Pause => match i {
                0 => self.switch(Screen::Play, 0),
                1 => self.menu(
                    Page::Characters,
                    self.avatar.as_ref().unwrap().role as usize,
                ),
                2 => self.switch(Screen::Photo, 0),
                _ => self.menu(Page::Title, 0),
            },
            _ => unreachable!(),
        }
    }
    fn key(&mut self, k: Key) {
        match k {
            Key::Escape => return self.back(),
            Key::KeyM => {
                self.silent = !self.silent;
                self.audio();
                return;
            }
            Key::F11 => {
                let fs = self
                    .window
                    .fullscreen()
                    .is_none()
                    .then_some(Fullscreen::Borderless(None));
                self.window.set_fullscreen(fs);
                return;
            }
            Key::F1 if matches!(self.screen, Screen::Play | Screen::Photo) => {
                self.hints = if self.hints > 0. { 0. } else { f32::INFINITY };
                return;
            }
            _ => {}
        }
        match self.screen {
            Screen::Menu(page) => match k {
                Key::ArrowLeft | Key::KeyA => self.focus = page.navigate(self.focus, -1, 0),
                Key::Tab if page == Page::Films => self.select(Target::Shots(self.focus)),
                Key::PageDown if matches!(page, Page::Shots(_)) => self.select(Target::Turn(1)),
                Key::PageUp if matches!(page, Page::Shots(_)) => self.select(Target::Turn(-1)),
                Key::ArrowRight | Key::KeyD | Key::Tab => {
                    self.focus = page.navigate(self.focus, 1, 0)
                }
                Key::ArrowUp | Key::KeyW => self.focus = page.navigate(self.focus, 0, -1),
                Key::ArrowDown | Key::KeyS => self.focus = page.navigate(self.focus, 0, 1),
                Key::Enter | Key::NumpadEnter | Key::Space => {
                    self.select(Target::Select(self.focus))
                }
                Key::F2 if page == Page::Title => self.switch(Screen::Photo, 0),
                Key::KeyC | Key::KeyN if matches!(page, Page::Title | Page::Films) => {
                    self.shortcut(k)
                }
                _ => {}
            },
            Screen::Movie(reel, shot) => {
                match k {
                    Key::Space => self.paused = !self.paused,
                    Key::KeyR | Key::Home => {
                        self.time = shot.map_or(0., |i| reel.cuts()[i]);
                        self.paused = false;
                    }
                    Key::ArrowRight | Key::ArrowLeft => {
                        self.time = reel.seek(self.time, k == Key::ArrowRight);
                        if shot.is_some() {
                            let i = reel.cuts().partition_point(|&t| t <= self.time) - 1;
                            self.screen = Screen::Movie(reel, Some(i));
                        }
                    }
                    Key::KeyC | Key::KeyN => return self.shortcut(k),
                    _ => return,
                }
                self.audio();
                self.tick = Instant::now();
            }
            Screen::Play => match k {
                Key::F2 => self.switch(Screen::Photo, 0),
                Key::Space => self.back(),
                Key::KeyR => self.boom = self.avatar.as_ref().unwrap().camera(),
                _ => {
                    self.held.insert(k);
                }
            },
            Screen::Photo => self.photo_key(k),
        }
    }
    fn shortcut(&mut self, k: Key) {
        let next = Screen::Movie(
            if k == Key::KeyC {
                Reel::Tour
            } else {
                Reel::Morning
            },
            None,
        );
        if self.screen == next {
            self.back();
        } else {
            self.switch(next, 0);
        }
    }
    fn resident(&self, role: Role) -> (Vec3, f32) {
        let v = self.renderer.people.as_ref().unwrap();
        if let Some(a) = self.avatar.as_ref() {
            a.focus(v, role)
        } else {
            v.focus(role, self.time)
        }
    }
    fn photo_key(&mut self, key: Key) {
        match key {
            Key::F2 => return self.back(),
            Key::KeyN | Key::KeyC if self.avatar.is_none() => return self.shortcut(key),
            Key::Space => {
                self.paused = !self.paused;
                return;
            }
            Key::KeyR => {
                let r = ROLES[self.follow.map_or(0, |r| (r as usize + 1) % ROLES.len())];
                self.follow = Some(r);
                let (p, facing) = self.resident(r);
                self.camera = Camera::orbit(
                    p,
                    3.75,
                    facing + if r == Role::Herbalist { 0.55 } else { -0.55 },
                    0.256,
                );
                return;
            }
            _ => {}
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

    fn hit(&self) -> Option<Target> {
        let Screen::Menu(page) = self.screen else {
            return None;
        };
        page.hit(
            self.last?,
            vec2(self.config.width as f32, self.config.height as f32),
            self.focus,
        )
    }
    fn button(&mut self, b: MouseButton, on: bool) {
        if matches!(self.screen, Screen::Menu(_)) {
            if on
                && b == MouseButton::Left
                && let Some(hit) = self.hit()
            {
                self.select(hit);
            } else if on && b == MouseButton::Right && self.screen != Screen::Menu(Page::Title) {
                self.back();
            }
        } else {
            match b {
                MouseButton::Left => self.left = on,
                MouseButton::Right => self.right = on,
                _ => {}
            }
        }
    }
    fn cursor(&mut self, p: Vec2) {
        let last = self.last.replace(p);
        match self.screen {
            Screen::Menu(_) => {
                let hit = self.hit();
                if let Some(Target::Select(i) | Target::Shots(i)) = hit {
                    self.focus = i;
                }
                self.window.set_cursor(if hit.is_some() {
                    CursorIcon::Pointer
                } else {
                    CursorIcon::Default
                });
            }
            Screen::Play if self.left || self.right => {
                let d = p - last.unwrap_or(p);
                self.boom.yaw -= d.x * 0.0048;
                self.boom.elevation = (self.boom.elevation + d.y * 0.0048).clamp(0.06, 1.34);
            }
            Screen::Photo => {
                if self.right
                    && let Some(role) = self.follow
                {
                    self.camera.target = self.resident(role).0;
                }
                let d = p - last.unwrap_or(p);
                let c = &mut self.camera;
                if self.left {
                    c.yaw -= d.x * 0.0048;
                    c.elevation = (c.elevation + d.y * 0.0048).clamp(0.048, 1.569);
                }
                if self.right {
                    self.follow = None;
                    let right = vec3(c.yaw.cos(), 0., -c.yaw.sin());
                    let up = (c.eye() - c.target).normalize().cross(right);
                    let k = 2. * c.radius * (c.fov.to_radians() * 0.5).tan()
                        / self.config.height as f32;
                    c.target = (c.target + (-right * d.x + up * d.y) * k)
                        .clamp(vec3(-20., 0., -28.5), vec3(20., 11., 11.5));
                }
            }

            _ => {}
        }
    }
    fn zoom(&mut self, scroll: f32) {
        let scale = (-0.117 * scroll).exp();
        match self.screen {
            Screen::Play => self.boom.radius = (self.boom.radius * scale).clamp(2.15, 8.5),
            Screen::Photo => self.camera.radius = (self.camera.radius * scale).clamp(1., 83.),
            _ => {}
        }
    }
    fn walk(&mut self, dt: f32) {
        let pressed = |a, b| self.held.contains(&a) || self.held.contains(&b);
        let axis = |a: bool, b: bool| (a as i8 - b as i8) as f32;
        let x = axis(
            pressed(Key::KeyD, Key::ArrowRight),
            pressed(Key::KeyA, Key::ArrowLeft),
        );
        let z = axis(
            pressed(Key::KeyW, Key::ArrowUp),
            pressed(Key::KeyS, Key::ArrowDown),
        );
        let brisk = pressed(Key::ShiftLeft, Key::ShiftRight);
        let (s, c) = self.boom.yaw.sin_cos();
        let dir = vec2(c, -s) * x - vec2(s, c) * z;
        let v = self.renderer.people.as_ref().unwrap();
        let hero = self.avatar.as_mut().unwrap();
        hero.advance(v, dt, self.time, dir, brisk);
        self.camera = hero.follow(v, self.boom, dt);
    }
    fn update(&mut self) {
        let now = Instant::now();
        let delta = (now - self.tick).as_secs_f32();
        self.tick = now;
        let dt = delta.min(0.1);
        self.hints = (self.hints - dt).max(0.);
        if self.paused {
            return;
        }
        match self.screen {
            Screen::Movie(reel, shot) => {
                self.time += delta;
                let end = shot.map_or(reel.duration() as f32, |i| reel.cuts()[i + 1]);
                if self.time >= end {
                    self.back();
                }
            }
            Screen::Play => {
                self.time += dt;
                self.walk(dt);
            }
            Screen::Photo => {
                self.time += dt;
                if let Some(hero) = &mut self.avatar {
                    hero.advance(
                        self.renderer.people.as_ref().unwrap(),
                        dt,
                        self.time,
                        Vec2::ZERO,
                        false,
                    );
                }
            }
            Screen::Menu(_) => self.backdrop_time += dt,
        }
    }
    fn scene(&self, aspect: f32) -> Shot<'_> {
        let v = self.renderer.people.as_ref().unwrap();
        let mut c = self.camera;
        match self.screen {
            Screen::Movie(reel, _) => return reel.shot(v, self.time),
            Screen::Menu(p) if p != Page::Pause => {
                return Shot::village(
                    ui::backdrop(p, self.backdrop_time, aspect),
                    self.backdrop_time,
                );
            }
            Screen::Photo => {
                if let Some(role) = self.follow {
                    c.target = self.resident(role).0;
                    c = v.observer(c);
                }
                if c.fov < 24. && aspect < 2. {
                    c.fov = 2.
                        * ((c.fov.to_radians() * 0.5).tan() * 2. / aspect)
                            .atan()
                            .to_degrees();
                }
            }
            _ => {}
        }
        Shot {
            camera: c,
            time: self.time,
            cast: self.avatar.as_ref().map_or(Cast::Residents, Cast::Playing),
        }
    }
    fn panel(&self) -> Option<(Panel, f32)> {
        let (page, opacity) = match self.screen {
            Screen::Menu(page) => (page, 1.),
            Screen::Play if self.hints > 0. => (Page::Guide, self.hints.min(1.)),
            Screen::Photo if self.hints > 0. => (Page::Photo, self.hints.min(1.)),
            _ => return None,
        };
        Some((
            Panel {
                page,
                focus: self.focus,
                mute: self.silent,
            },
            opacity,
        ))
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

        self.update();
        let view = frame.texture.create_view(&Default::default());
        let mut enc = self.renderer.d.create_command_encoder(&Default::default());
        let aspect = if matches!(self.screen, Screen::Movie(..)) {
            16. / 9.
        } else {
            self.aspect()
        };
        self.renderer
            .frame(&mut enc, &view, self.scene(aspect), self.mode, aspect);
        if let Some((panel, opacity)) = self.panel() {
            self.overlay
                .draw(&self.renderer.q, &mut enc, &view, panel, opacity);
        }
        self.renderer.q.submit([enc.finish()]);
        self.window.pre_present_notify();
        self.renderer.q.present(frame);
        self.frames += 1;
    }
    fn smoke(&mut self) {
        // Exercise the same event handlers and swap chain used by the visible game.
        let click = |l: &mut Self, x: f32, y: f32| {
            let size = vec2(l.config.width as f32, l.config.height as f32);
            l.cursor(
                size * 0.5 + (vec2(x, y) - vec2(800., 450.)) * (size.x / 1600.).min(size.y / 900.),
            );
            l.button(MouseButton::Left, true);
            l.button(MouseButton::Left, false);
            l.draw();
        };
        click(self, 320., 540.);
        for (i, r) in ROLES.into_iter().enumerate() {
            assert_eq!(self.screen, Screen::Menu(Page::Characters));
            click(self, 364. + 436. * i as f32, 420.);
            assert_eq!(self.screen, Screen::Play);
            assert_eq!(self.avatar.as_ref().unwrap().role, r);
            let pos = self.resident(r).0;
            self.key(Key::KeyW);
            self.walk(0.1);
            assert!(self.resident(r).0.distance(pos) > 0.02);
            self.key(Key::Escape);
            assert!(self.held.is_empty());
            let frozen = self.time;
            self.draw();
            assert_eq!(self.time, frozen);
            self.key(Key::Enter);
            assert_eq!(self.screen, Screen::Play);
            self.key(Key::Escape);
            self.key(Key::ArrowDown);
            self.key(Key::Enter);
        }
        for k in [
            Key::Escape,
            Key::ArrowDown,
            Key::Enter,
            Key::KeyR,
            Key::KeyF,
            Key::F1,
            Key::Escape,
            Key::ArrowDown,
            Key::Enter,
        ] {
            self.key(k);
            self.draw();
        }
        assert_eq!(self.screen, Screen::Menu(Page::Title));
        click(self, 320., 635.);
        let mut shots = 0;
        for (i, r) in REELS.into_iter().enumerate() {
            assert_eq!(self.screen, Screen::Menu(Page::Films));
            if i > 0 {
                self.key(Key::ArrowRight);
            }
            assert_eq!(self.focus, i);
            self.key(Key::Enter);
            assert_eq!(self.screen, Screen::Movie(r, None));
            assert!(self.panel().is_none());
            self.draw();
            self.key(Key::Space);
            self.key(Key::ArrowRight);
            self.draw();
            assert_eq!(self.time, r.seek(0., true));
            self.key(Key::KeyR);
            self.time = r.duration() as f32;
            self.update();
            assert_eq!(self.screen, Screen::Menu(Page::Films));
            self.draw();
            if i == 0 {
                click(self, 170., 346.);
            } else {
                self.key(Key::Tab);
            }
            assert_eq!(self.screen, Screen::Menu(Page::Shots(r)));
            self.key(Key::ArrowLeft);
            self.draw();
            let index = r.cuts().len() - 2;
            assert_eq!(self.focus, index);
            self.key(Key::Enter);
            assert_eq!(self.screen, Screen::Movie(r, Some(index)));
            assert_eq!(self.time, r.cuts()[index]);
            self.draw();
            self.key(Key::ArrowRight);
            self.time = r.cuts()[1];
            self.update();
            assert_eq!(self.screen, Screen::Menu(Page::Shots(r)));
            assert_eq!(self.focus, 0);
            for (index, range) in r.cuts().windows(2).enumerate() {
                assert_eq!(self.focus, index);
                if index % 6 == 0 {
                    self.draw();
                }
                self.key(Key::Enter);
                assert_eq!(self.screen, Screen::Movie(r, Some(index)));
                assert_eq!(self.time, range[0]);
                assert!(self.panel().is_none());
                self.draw();
                self.time = range[1];
                self.update();
                assert_eq!(self.screen, Screen::Menu(Page::Shots(r)));
                assert_eq!(self.focus, index);
                self.key(Key::ArrowRight);
                shots += 1;
            }
            self.key(Key::Escape);
        }
        self.renderer.d.poll(PollType::wait_indefinitely()).unwrap();
        println!(
            "Windows swap chain presented {} frames, three playable villagers, six reels and {shots} shots",
            self.frames
        );
        assert!(self.frames > 0);
    }
}

struct App {
    live: Option<Live>,
    smoke: bool,
    initial: Screen,
}
impl ApplicationHandler for App {
    fn resumed(&mut self, events: &ActiveEventLoop) {
        if self.live.is_some() {
            return;
        }
        let mut live = Live::new(events, self.smoke);
        live.switch(self.initial, 0);
        live.draw();
        if !matches!(self.initial, Screen::Movie(..)) {
            live.audio();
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
            WindowEvent::KeyboardInput { event, .. } => {
                if let PhysicalKey::Code(k) = event.physical_key {
                    if !event.state.is_pressed() {
                        l.held.remove(&k);
                    } else if !event.repeat {
                        l.key(k);
                    }
                }
            }
            WindowEvent::CursorMoved { position, .. } => {
                l.cursor(vec2(position.x as f32, position.y as f32))
            }
            WindowEvent::CursorLeft { .. } => l.last = None,
            WindowEvent::MouseInput { state, button, .. } => {
                l.button(button, state == ElementState::Pressed)
            }
            WindowEvent::MouseWheel { delta, .. } => l.zoom(match delta {
                MouseScrollDelta::LineDelta(_, d) => d,
                MouseScrollDelta::PixelDelta(d) => d.y as f32 / 106.,
            }),
            WindowEvent::Focused(false) => {
                l.clear_input();
                l.last = None;
                if l.screen == Screen::Play {
                    l.back();
                }
            }
            WindowEvent::RedrawRequested => {
                l.draw();
                l.window.request_redraw();
            }
            _ => {}
        }
        if l.quit {
            events.exit();
        }
    }
}
pub fn run(smoke: bool, initial: Screen) {
    let events = EventLoop::new().unwrap();
    events
        .run_app(&mut App {
            live: None,
            smoke,
            initial,
        })
        .unwrap();
}

#[test]
fn all_recording_cuts_can_be_entered_and_their_audio_can_seek() {
    let mut sound = Sound::default();
    for (r, n) in REELS.into_iter().zip([7, 13, 4, 8, 14, 10]) {
        assert_eq!(Reel::find(r.slug()), Some(r));
        assert_eq!(r.shot_names().len(), n);
        let mut t = 0.;
        for i in 1..=n {
            let next = r.seek(t, true);
            assert_eq!(r.seek(next, false), t);
            if i == n {
                assert_eq!(next, 0.);
            } else {
                assert!(next > t && next < r.duration() as f32);
            }
            t = next;
        }
        let Some(wav) = r.soundtrack() else {
            assert_eq!(r, Reel::Details);
            continue;
        };
        assert_eq!(&wav[36..40], b"data");
        assert_eq!(wav.len(), 44 + r.duration() as usize * 48000 * 4);
        sound.prepare_tail(wav, 1.25);
        assert_eq!(&sound.tail[44..], &wav[44 + 60000 * 4..]);
        assert_eq!(
            u32::from_le_bytes(sound.tail[40..44].try_into().unwrap()),
            (sound.tail.len() - 44) as u32
        );
        assert_eq!(
            u32::from_le_bytes(sound.tail[4..8].try_into().unwrap()),
            (sound.tail.len() - 8) as u32
        );
    }
}
