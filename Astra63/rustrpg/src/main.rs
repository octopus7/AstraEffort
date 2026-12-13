#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod effects;
mod game;
mod hud;
mod pose;
mod render;
mod replay;
mod sound;
mod world;
use KeyCode::*;
use game::*;
use glam::{Vec3, vec3};
use render::Renderer;
use sound::Audio;
use std::{collections::HashSet, path::Path, sync::Arc, time::Instant};
use winit::{
    application::ApplicationHandler,
    dpi::PhysicalSize,
    event::{DeviceEvent, DeviceId, MouseButton, MouseScrollDelta, WindowEvent},
    event_loop::{ActiveEventLoop, EventLoop},
    keyboard::{KeyCode, PhysicalKey},
    window::{CursorGrabMode, Window, WindowId},
};

const STEP: f32 = 1. / 120.;
struct App {
    window: Option<Arc<Window>>,
    renderer: Option<Renderer>,
    audio: Option<Audio>,
    game: Game,
    keys: HashSet<KeyCode>,
    pending: Input,
    mouse_attack: bool,
    mouse_guard: bool,
    locked: bool,
    focused: bool,
    muted: bool,
    hide: bool,
    help: bool,
    prev: Instant,
    accumulator: f32,
    smoke: bool,
    frames: u32,
    cursor: glam::Vec2,
}
impl App {
    fn new(smoke: bool) -> Self {
        Self {
            window: None,
            renderer: None,
            audio: None,
            game: Game::new(vec![]),
            keys: HashSet::new(),
            pending: Input::default(),
            mouse_attack: false,
            mouse_guard: false,
            locked: false,
            focused: true,
            muted: false,
            hide: false,
            help: false,
            prev: Instant::now(),
            accumulator: 0.,
            smoke,
            frames: 0,
            cursor: glam::Vec2::ZERO,
        }
    }
    fn lock(&mut self, on: bool) {
        if self.locked == on || self.smoke {
            return;
        }
        if let Some(w) = &self.window {
            if on {
                let ok = w
                    .set_cursor_grab(CursorGrabMode::Locked)
                    .or_else(|_| w.set_cursor_grab(CursorGrabMode::Confined))
                    .is_ok();
                self.locked = ok;
            } else {
                let _ = w.set_cursor_grab(CursorGrabMode::None);
                self.locked = false
            }
            w.set_cursor_visible(!self.locked);
        }
    }
    fn clear_input(&mut self) {
        self.keys.clear();
        self.mouse_attack = false;
        self.mouse_guard = false;
        self.pending = Input::default();
    }
    fn toggle_pause(&mut self) {
        self.game.mode = match self.game.mode {
            Mode::Play => Mode::Pause,
            Mode::Pause => Mode::Play,
            _ => return,
        };
        self.clear_input();
        self.lock(self.game.mode == Mode::Play);
    }
    fn pressed(&mut self, k: KeyCode, el: &ActiveEventLoop) {
        match k {
            Escape => self.toggle_pause(),
            KeyQ if self.game.mode != Mode::Play => el.exit(),
            KeyR if self.game.mode != Mode::Play => {
                self.game.restart();
                self.clear_input();
                self.lock(false)
            }
            Digit1 | Digit2 | Digit3 if self.game.mode == Mode::Reward => {
                self.game.reward(match k {
                    Digit1 => 0,
                    Digit2 => 1,
                    _ => 2,
                });
                self.clear_input();
                self.lock(true);
            }
            F1 => {
                self.help = !self.help;
                self.hide = false;
            }
            F2 => self.hide = !self.hide,
            KeyM => {
                self.muted = !self.muted;
                if let Some(a) = &self.audio {
                    a.mute(self.muted)
                }
            }
            _ if self.game.mode == Mode::Play => {
                match k {
                    Tab => {
                        if let Some(e) =
                            self.game
                                .enemies
                                .iter()
                                .filter(|e| e.alive())
                                .min_by(|a, b| {
                                    let p = self.game.hero.p;
                                    p.distance_squared(a.p).total_cmp(&p.distance_squared(b.p))
                                })
                        {
                            self.game.yaw = angle(e.p - self.game.hero.p);
                            self.game.pitch = 0.18;
                        }
                    }
                    Space => self.pending.jump = true,
                    ShiftLeft | ShiftRight => self.pending.dash = true,
                    KeyE => self.pending.special = true,
                    KeyJ => self.pending.attack = true,
                    KeyK => self.pending.guard = true,
                    KeyW | KeyA | KeyS | KeyD => {}
                    _ => return,
                }
                self.lock(true);
            }
            _ => {}
        }
    }
    fn render(&mut self, el: &ActiveEventLoop) {
        let now = Instant::now();
        let dt = if self.smoke {
            1. / 30.
        } else {
            (now - self.prev).as_secs_f32().min(0.1)
        };
        self.prev = now;
        if self.smoke {
            match self.frames {
                0 => {
                    self.keys.insert(KeyW);
                    self.pressed(KeyW, el);
                }
                15 => {
                    self.keys.remove(&KeyW);
                    self.pressed(KeyJ, el);
                }
                23 => {
                    assert!(
                        self.game.hero.p.z < 7.
                            && self.game.started
                            && self.game.hero.swing > 0.
                            && self.game.hits > 0
                    );
                    self.pressed(Escape, el);
                }
                25 => {
                    assert_eq!(self.game.mode, Mode::Pause);
                    self.pressed(Escape, el);
                }
                26 => {
                    self.pressed(KeyE, el);
                }
                35 => {
                    self.pressed(ShiftLeft, el);
                }
                39 => {
                    assert!(self.game.hero.dash_cd > 0. && self.game.mode == Mode::Play);
                }
                _ => {}
            }
        }
        self.accumulator += dt;
        let down = |k| self.keys.contains(&k);
        let axis = |a, b| u8::from(down(a)) as f32 - u8::from(down(b)) as f32;
        if self.game.mode == Mode::Play {
            self.game.yaw += axis(ArrowRight, ArrowLeft) * 2.6 * dt;
            self.game.pitch =
                (self.game.pitch + axis(ArrowDown, ArrowUp) * 1.4 * dt).clamp(-0.13, 0.85);
        }
        while self.accumulator >= STEP {
            let mut input = std::mem::take(&mut self.pending);
            let fw = forward(self.game.yaw);
            input.movement = fw * axis(KeyW, KeyS) + fw.cross(Vec3::Y) * axis(KeyD, KeyA);
            input.attack |= self.mouse_attack || down(KeyJ);
            input.guard |= self.mouse_guard || down(KeyK);
            self.game.tick(input, STEP);
            self.accumulator -= STEP;
        }
        if self.game.mode != Mode::Play {
            self.lock(false)
        }
        if let Some(a) = &self.audio {
            for event in self.game.cues.drain(..) {
                a.push(event)
            }
        }
        if let Some(r) = &mut self.renderer {
            r.draw(
                &self.game,
                self.help,
                self.muted,
                self.hide && self.game.mode == Mode::Play,
                None,
            )
        }
        self.frames += 1;
        if self.smoke && self.frames >= 40 {
            let presented = self.renderer.as_ref().unwrap().presented;
            eprintln!(
                "Window check: {} frames, {} presentations, {} hits",
                self.frames, presented, self.game.best
            );
            assert!(presented > 0, "Surface did not present");
            el.exit()
        }
    }
}
impl ApplicationHandler for App {
    fn resumed(&mut self, el: &ActiveEventLoop) {
        if self.window.is_some() {
            return;
        }
        let attrs = Window::default_attributes()
            .with_title("Azureleaf   •   바람의 초원")
            .with_inner_size(PhysicalSize::new(1440, 810))
            .with_min_inner_size(PhysicalSize::new(960, 540))
            .with_visible(!self.smoke);
        let win = Arc::new(el.create_window(attrs).unwrap());
        let size = win.inner_size();
        let renderer = Renderer::new(Some(win.clone()), size.width, size.height);
        self.game = Game::new(renderer.obstacles());
        self.renderer = Some(renderer);
        self.window = Some(win);
        self.audio = Some(Audio::start());
        if self.smoke {
            self.audio.as_ref().unwrap().mute(true)
        }
        self.prev = Instant::now();
    }
    fn window_event(&mut self, el: &ActiveEventLoop, _: WindowId, event: WindowEvent) {
        match event {
            WindowEvent::CloseRequested => el.exit(),
            WindowEvent::Resized(s) => {
                if let Some(r) = &mut self.renderer {
                    r.resize(s.width, s.height)
                }
            }
            WindowEvent::Focused(on) => {
                self.focused = on;
                if !on {
                    self.clear_input();
                    self.lock(false);
                    if self.game.started && self.game.mode == Mode::Play {
                        self.toggle_pause()
                    }
                }
            }
            WindowEvent::KeyboardInput { event, .. } => {
                if let PhysicalKey::Code(k) = event.physical_key {
                    if event.state.is_pressed() {
                        if !event.repeat {
                            self.keys.insert(k);
                            self.pressed(k, el)
                        }
                    } else {
                        self.keys.remove(&k);
                    }
                }
            }
            WindowEvent::CursorMoved { position, .. } => {
                self.cursor = glam::vec2(position.x as f32, position.y as f32);
            }
            WindowEvent::MouseInput {
                state,
                button: MouseButton::Left,
                ..
            } if self.game.mode == Mode::Reward && state.is_pressed() => {
                let r = self.renderer.as_ref().unwrap();
                if let Some(i) = hud::Hud::reward_at(self.cursor, r.width, r.height) {
                    self.pressed([Digit1, Digit2, Digit3][i], el);
                }
            }
            WindowEvent::MouseInput { state, button, .. } if self.game.mode == Mode::Play => {
                let on = state.is_pressed();
                if on {
                    self.lock(true)
                }
                match button {
                    MouseButton::Left => {
                        self.mouse_attack = on;
                        self.pending.attack |= on
                    }
                    MouseButton::Right => {
                        self.mouse_guard = on;
                        self.pending.guard |= on
                    }
                    _ => {}
                }
            }
            WindowEvent::MouseWheel { delta, .. } if self.game.mode == Mode::Play => {
                let n = match delta {
                    MouseScrollDelta::LineDelta(_, v) => v,
                    MouseScrollDelta::PixelDelta(v) => v.y as f32 / 80.,
                };
                self.game.distance = (self.game.distance - n * 0.4).clamp(3.1, 8.);
            }
            WindowEvent::RedrawRequested if !self.smoke => self.render(el),
            _ => {}
        }
    }
    fn device_event(&mut self, _: &ActiveEventLoop, _: DeviceId, event: DeviceEvent) {
        if self.locked
            && self.focused
            && self.game.mode == Mode::Play
            && let DeviceEvent::MouseMotion { delta: (x, y) } = event
        {
            self.game.yaw += x as f32 * 0.0026;
            self.game.pitch = (self.game.pitch + y as f32 * 0.002).clamp(-0.13, 0.85)
        }
    }
    fn about_to_wait(&mut self, el: &ActiveEventLoop) {
        if el.exiting() {
            return;
        }
        if self.smoke && self.renderer.is_some() {
            el.set_control_flow(winit::event_loop::ControlFlow::Poll);
            self.render(el);
        } else if let Some(w) = &self.window
            && w.is_minimized() != Some(true)
        {
            w.request_redraw()
        }
    }
}
fn capture(dir: &Path) {
    std::fs::create_dir_all(dir).unwrap();
    let mut renderer = Renderer::new(None, 1600, 900);
    let mut g = Game::new(renderer.obstacles());
    let mut snap = |game: &Game, name: &str, hide: bool| {
        let file = dir.join(format!("{name}.png"));
        renderer.draw(
            game,
            false,
            false,
            hide,
            Some(render::Capture::Image(&file)),
        );
        eprintln!("Rendered {}", file.display());
    };
    snap(&g, "meadow", false);
    g.yaw = std::f32::consts::PI - 0.38;
    g.distance = 3.3;
    g.pitch = 0.08;
    snap(&g, "knight", true);
    g.yaw = 0.;
    g.distance = 5.15;
    g.pitch = 0.095;
    for i in 0..452 {
        let input = Input {
            movement: if i < 119 {
                vec3(0., 0., -1.)
            } else {
                Vec3::ZERO
            },
            attack: i >= 78,
            special: false,
            ..Input::default()
        };
        g.tick(input, STEP);
        match i {
            52 => snap(&g, "running", true),
            105 => snap(&g, "opening", false),
            215 => snap(&g, "air", false),
            397 => snap(&g, "combo", false),
            _ => {}
        }
    }
    g.mode = Mode::Pause;
    snap(&g, "pause", false);
    g.restart();
    let mut first_reward = false;
    let mut first_rock = false;
    let mut storm = false;
    let mut boss = false;
    for _ in 0..(150 * 120) {
        if g.mode == Mode::Reward {
            if !first_reward {
                snap(&g, "reward", false);
                first_reward = true
            }
            g.reward(0);
        }
        let input = replay::follow(&mut g);
        g.tick(input, STEP);
        g.cues.clear();
        if !first_rock && g.rocks.iter().any(|r| r.age > 0.74) {
            first_rock = true;
            snap(&g, "impact", false)
        }
        if !boss
            && g.enemies.iter().any(|e| {
                e.kind == Kind::Golem
                    && e.alive()
                    && planar(e.p - g.hero.p).length() < 8.
                    && forward(g.yaw).dot(planar(e.p - g.hero.p).normalize_or_zero()) > 0.95
            })
        {
            boss = true;
            snap(&g, "golem", false);
        }
        if !storm
            && g.wave == 2
            && g.hero.stage == 4
            && g.hero.swing > 0.
            && g.hero.progress() > 0.56
        {
            storm = true;
            snap(&g, "gale", false)
        }
        if matches!(g.mode, Mode::Defeat | Mode::Victory) {
            eprintln!(
                "Battle {:?} time {:.2} kills {} best {} hp {}",
                g.mode, g.elapsed, g.kills, g.best, g.hero.hp
            );
            snap(&g, "result", false);
            break;
        }
    }
}
fn main() {
    let args: Vec<_> = std::env::args().collect();
    if let Some(i) = args.iter().position(|a| a == "--record") {
        replay::record(Path::new(
            args.get(i + 1).expect("Provide a new output directory"),
        ));
        return;
    }
    if let Some(i) = args.iter().position(|a| a == "--capture") {
        capture(Path::new(
            args.get(i + 1).expect("Provide a directory for PNGs"),
        ));
        return;
    }
    let el = EventLoop::new().unwrap();
    let mut app = App::new(args.iter().any(|a| a == "--smoke"));
    el.run_app(&mut app).unwrap()
}
