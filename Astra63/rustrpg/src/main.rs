#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod capture;
mod climate;
mod effects;
mod game;
mod hud;
mod language;
mod light;
mod strings;
use language::{Language, Picker, Preferences};
mod pose;
mod render;
mod replay;
mod sound;
mod world;
use KeyCode::*;
use game::*;
use glam::Vec3;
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
    prefs: Preferences,
    roster: Option<Game>,
    keys: HashSet<KeyCode>,
    pending: Input,
    mouse_attack: bool,
    mouse_guard: bool,
    locked: bool,
    sky_drag: bool,
    roster_drag: bool,
    resume_lock: bool,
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
            prefs: Preferences::load(smoke),
            roster: Some(Game::showcase(Role::Knight, false)),
            keys: HashSet::new(),
            pending: Input::default(),
            mouse_attack: false,
            mouse_guard: false,
            locked: false,
            sky_drag: false,
            roster_drag: false,
            resume_lock: false,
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
        self.roster_drag = false;
        self.sky_drag = false;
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
    fn toggle_sky(&mut self) {
        self.clear_input();
        if self.game.mode == Mode::Play {
            self.resume_lock = self.locked;
            self.game.mode = Mode::Sky;
            self.lock(false);
        } else if self.game.mode == Mode::Sky {
            self.game.mode = Mode::Play;
            self.game.climate.notice = 2.8;
            self.lock(self.resume_lock && self.focused);
        }
    }
    fn choose_sky(&mut self) {
        let r = self.renderer.as_ref().unwrap();
        if let Some(action) = hud::Hud::sky_at(self.cursor, r.width, r.height, self.sky_drag) {
            self.sky_drag = matches!(action, hud::SkyChoice::Minute(_));
            if action == hud::SkyChoice::Close {
                self.toggle_sky();
            } else {
                action.apply(&mut self.game.climate);
            }
        }
    }
    fn title(&self) -> String {
        format!("Azureleaf   •   {}", self.prefs.current.strings().meadow)
    }
    fn language_input(&mut self, k: KeyCode, el: &ActiveEventLoop) {
        let Some(menu) = &mut self.prefs.picker else {
            return;
        };
        match k {
            ArrowUp | ArrowLeft => menu.select(menu.focus.step(-1)),
            ArrowDown | ArrowRight | Tab => menu.select(menu.focus.step(1)),
            Digit1 => menu.select(Language::English),
            Digit2 => menu.select(Language::Korean),
            Digit3 => menu.select(Language::Japanese),
            Enter | NumpadEnter | Space => self.prefs.confirm(),
            Escape if menu.first_run => el.exit(),
            Escape | F7 if !menu.first_run => self.prefs.picker = None,
            _ => {}
        }
        if self.prefs.picker.is_none() {
            self.clear_input();
            self.prev = Instant::now();
            if let Some(w) = &self.window {
                w.set_title(&self.title());
            }
            self.lock(self.resume_lock && self.focused && self.game.mode == Mode::Play);
        }
    }
    fn select_hero(&mut self, k: KeyCode, el: &ActiveEventLoop) {
        let Some(preview) = self.roster.as_mut() else {
            return;
        };
        let role = preview.hero.role;
        let next = match k {
            Digit1 => Role::Knight,
            Digit2 => Role::Elf,
            ArrowLeft | ArrowRight | Tab => role.other(),
            KeyJ | KeyK | KeyE => {
                preview.demonstrate(match k {
                    KeyJ => Demo::Attack,
                    KeyK => Demo::Guard,
                    _ => Demo::Skill,
                });
                return;
            }
            KeyR | Home => {
                preview.showcase.reset_view();
                return;
            }
            Enter | NumpadEnter | Space => {
                let sky = self.game.climate;
                self.game.restart();
                self.game.climate = sky;
                self.game.hero.role = role;
                self.roster = None;
                self.clear_input();
                self.accumulator = 0.;
                self.prev = Instant::now();
                self.hide = false;
                self.help = false;
                return;
            }
            Escape => {
                if self.game.mode == Mode::Play {
                    el.exit()
                } else {
                    self.roster = None;
                    self.clear_input();
                }
                return;
            }
            _ => return,
        };
        preview.select_role(next);
    }
    fn roster_pointer(&mut self, down: bool, el: &ActiveEventLoop) {
        self.roster_drag = false;
        if !down {
            return;
        }
        let r = self.renderer.as_ref().unwrap();
        use hud::RosterAction::*;
        let key = match hud::Hud::roster_at(self.cursor, r.width, r.height) {
            Some(Select(Role::Knight)) => Digit1,
            Some(Select(Role::Elf)) => Digit2,
            Some(Begin) => Enter,
            Some(Language) => F7,
            Some(Back) => Escape,
            Some(Reset) => KeyR,
            Some(Show(Demo::Attack)) => KeyJ,
            Some(Show(Demo::Guard)) => KeyK,
            Some(Show(Demo::Skill)) => KeyE,
            None => {
                self.roster_drag = true;
                return;
            }
        };
        self.pressed(key, el);
    }
    fn cursor_moved(&mut self, pos: glam::Vec2) {
        if self.roster_drag
            && let Some(preview) = &mut self.roster
            && let Some(r) = &self.renderer
        {
            let scale = hud::Hud::canvas(r.width, r.height).x / r.width as f32;
            preview
                .showcase
                .rotate((self.cursor.x - pos.x) * scale * 0.008);
        }
        self.cursor = pos;
        if self.sky_drag && self.game.mode == Mode::Sky {
            self.choose_sky();
        }
    }
    fn pressed(&mut self, k: KeyCode, el: &ActiveEventLoop) {
        if self.prefs.picker.is_some() {
            self.language_input(k, el);
            return;
        }
        if k == F7 && self.game.mode != Mode::Sky {
            self.prefs.picker = Some(Picker::new(self.prefs.current, false));
            self.resume_lock = self.locked;
            self.clear_input();
            self.lock(false);
            return;
        }
        if k == KeyM {
            self.muted = !self.muted;
            if let Some(a) = &self.audio {
                a.mute(self.muted)
            }
            return;
        }
        if self.roster.is_some() {
            self.select_hero(k, el);
            return;
        }
        if k == F8
            && matches!(
                self.game.mode,
                Mode::Play | Mode::Pause | Mode::Victory | Mode::Defeat
            )
        {
            if self.game.mode == Mode::Play {
                self.toggle_pause();
            }
            self.clear_input();
            self.lock(false);
            self.roster = Some(Game::showcase(self.game.hero.role, false));
            return;
        }
        if self.game.mode == Mode::Sky {
            let fine = self.keys.contains(&ShiftLeft) || self.keys.contains(&ShiftRight);
            let step = if fine { 1 } else { 5 };
            let sky = &mut self.game.climate;
            match k {
                F6 | Escape | Enter => self.toggle_sky(),
                F3 => sky.change_weather(),
                F4 => sky.change_hour(),
                F5 => sky.toggle_speed(),
                ArrowLeft => sky.shift_minutes(-step),
                ArrowRight => sky.shift_minutes(step),
                _ => {}
            }
            return;
        }
        match k {
            Escape => self.toggle_pause(),
            KeyQ if self.game.mode != Mode::Play => el.exit(),
            KeyR if self.game.mode != Mode::Play => {
                let sky = self.game.climate;
                self.game.restart();
                self.game.climate = sky;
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
            F3 if self.game.mode == Mode::Play => self.game.climate.change_weather(),
            F4 if self.game.mode == Mode::Play => self.game.climate.change_hour(),
            F5 if self.game.mode == Mode::Play => self.game.climate.toggle_speed(),
            F6 if self.game.mode == Mode::Play => self.toggle_sky(),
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
            if self.frames == 0 {
                assert_eq!(self.prefs.picker.unwrap().focus, Language::system());
                self.pressed(KeyJ, el);
                self.pressed(Digit3, el);
            } else if self.frames == 1 {
                assert!(
                    !self.game.started && self.prefs.picker.unwrap().focus == Language::Japanese
                );
                self.pressed(Enter, el);
                self.prefs.verify_smoke();
                self.pressed(F7, el);
                self.pressed(ArrowDown, el);
                assert_eq!(self.prefs.picker.unwrap().focus, Language::English);
            } else if self.frames == 2 {
                self.pressed(Escape, el);
                assert_eq!(self.prefs.current, Language::Japanese);
                assert!(self.prefs.picker.is_none() && self.keys.is_empty());
                self.pressed(ArrowRight, el);
                assert_eq!(self.roster.as_ref().unwrap().hero.role, Role::Elf);
                let r = self.renderer.as_ref().unwrap();
                let view = glam::vec2(r.width as f32, r.height as f32);
                self.cursor_moved(view * 0.5);
                self.roster_pointer(true, el);
                self.cursor_moved(view * glam::vec2(0.62, 0.5));
                self.roster_pointer(false, el);
                self.keys.insert(KeyW);
            } else if self.frames == 13 {
                let preview = self.roster.as_ref().unwrap();
                assert!(preview.showcase.zoom > 0.25 && forward(preview.hero.yaw).x > 0.7);
                self.keys.remove(&KeyW);
                // Hit the third demo button in the test window at 16:9.
                let r = self.renderer.as_ref().unwrap();
                self.cursor_moved(glam::vec2(r.width as f32 * 0.86, r.height as f32 * 0.6));
                self.roster_pointer(true, el);
                self.roster_pointer(false, el);
                assert_eq!(
                    self.roster.as_ref().unwrap().showcase.action,
                    Some(Demo::Skill)
                );
            } else if self.frames == 42 {
                let preview = self.roster.as_ref().unwrap();
                assert!(preview.showcase.zoom < 0.01 && preview.arrows.len() == 7);
                assert!(self.game.arrows.is_empty() && !self.game.started);
                self.pressed(KeyK, el);
                assert!(self.roster.as_ref().unwrap().hero.guard);
                self.pressed(KeyJ, el);
                assert!(self.roster.as_ref().unwrap().hero.swing > 0.);
            } else if self.frames >= 48 {
                match self.frames - 48 {
                    0 => {
                        assert!(!self.game.started);
                        self.pressed(Digit1, el);
                        self.pressed(Enter, el);
                        assert!(self.roster.is_none() && self.keys.is_empty());
                        self.keys.insert(KeyW);
                        self.pressed(KeyW, el);
                    }
                    15 => {
                        self.keys.remove(&KeyW);
                        self.pressed(KeyJ, el);
                    }
                    3 => self.pressed(F3, el),
                    4 => self.pressed(F3, el),
                    6 => self.pressed(F4, el),
                    7 => {
                        assert_eq!(self.game.climate.current(), climate::Weather::Rain);
                        assert_eq!(self.game.climate.fixed, Some(climate::DayTime::Noon));
                    }
                    20 => self.pressed(F5, el),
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
                    29 => self.pressed(F6, el),
                    30 => {
                        assert_eq!(self.game.mode, Mode::Sky);
                        let r = self.renderer.as_ref().unwrap();
                        let size = hud::Hud::sky_canvas(r.width, r.height);
                        self.cursor = glam::vec2(
                            r.width as f32 * 0.5,
                            (size.y - 79.) / size.y * r.height as f32,
                        );
                        self.choose_sky();
                        assert_eq!(self.game.climate.minutes(), 720);
                        self.pressed(ArrowLeft, el);
                        assert_eq!(self.game.climate.minutes(), 715);
                        self.keys.insert(ShiftLeft);
                        self.pressed(ArrowRight, el);
                        assert_eq!(self.game.climate.minutes(), 716);
                        self.keys.insert(KeyD);
                        self.pressed(KeyM, el);
                        assert!(self.muted);
                    }
                    31 => {
                        assert!(self.game.yaw > 0.);
                        self.pressed(F5, el);
                        self.pressed(Escape, el);
                        assert!(self.keys.is_empty());
                        assert_eq!(self.game.mode, Mode::Play);
                    }
                    39 => {
                        assert!(self.game.hero.dash_cd > 0. && self.game.mode == Mode::Play);
                        assert!(self.game.climate.fast && self.game.climate.fixed.is_none());
                        self.pressed(F8, el);
                        self.pressed(Digit2, el);
                    }
                    40 => {
                        self.pressed(Escape, el);
                        assert_eq!(self.game.mode, Mode::Pause);
                        assert!(self.game.started && self.game.hero.role == Role::Knight);
                        self.pressed(F8, el);
                        self.pressed(Digit2, el);
                        self.pressed(Enter, el);
                        assert!(self.roster.is_none() && !self.game.started);
                        assert_eq!(self.game.hero.role, Role::Elf);
                        self.pressed(KeyE, el);
                    }
                    53 => {
                        assert_eq!(self.game.arrows.len(), 7);
                        assert_eq!(self.game.mode, Mode::Play);
                    }
                    76 => {
                        assert!(self.game.kills > 0);
                        self.pressed(Escape, el);
                        self.pressed(KeyR, el);
                        assert_eq!(self.game.hero.role, Role::Elf);
                        assert!(!self.game.started && self.game.arrows.is_empty());
                    }
                    _ => {}
                }
            }
        }
        if self.prefs.picker.is_none() {
            if let Some(preview) = &mut self.roster {
                let turn =
                    i32::from(self.keys.contains(&KeyD)) - i32::from(self.keys.contains(&KeyA));
                let zoom =
                    i32::from(self.keys.contains(&KeyW)) - i32::from(self.keys.contains(&KeyS));
                preview.showcase.rotate(turn as f32 * dt * 2.35);
                preview.showcase.zoom_by(zoom as f32 * dt * 1.28);
                preview.tick(Input::default(), dt);
                if let Some(audio) = &self.audio {
                    for cue in preview.cues.drain(..) {
                        audio.push(cue);
                    }
                }
            } else {
                self.simulate(dt);
            }
        }
        if let Some(r) = &mut self.renderer {
            r.set_language(self.prefs.current, self.prefs.picker, self.cursor);
            if self.game.mode == Mode::Sky {
                r.sky_hover(self.cursor);
            }
            if self.roster.is_some() {
                r.roster_input(self.cursor, self.game.mode != Mode::Play);
            }
            let scene = if self.prefs.picker.is_some() {
                &self.game
            } else {
                self.roster.as_ref().unwrap_or(&self.game)
            };
            r.draw(
                scene,
                self.help,
                self.muted,
                self.hide
                    && self.game.mode == Mode::Play
                    && self.prefs.picker.is_none()
                    && self.roster.is_none(),
                None,
            )
        }
        self.frames += 1;
        if self.smoke && self.frames >= 125 {
            let presented = self.renderer.as_ref().unwrap().presented;
            eprintln!(
                "Window check: {} frames, {} presentations, {} hits",
                self.frames, presented, self.game.best
            );
            assert!(presented > 0, "Surface did not present");
            el.exit()
        }
    }
    fn simulate(&mut self, dt: f32) {
        self.accumulator += dt;
        let down = |k| self.keys.contains(&k);
        let axis = |a, b| u8::from(down(a)) as f32 - u8::from(down(b)) as f32;
        let orbit = match self.game.mode {
            Mode::Play => Some((
                axis(ArrowRight, ArrowLeft) * 2.6,
                axis(ArrowDown, ArrowUp) * 1.4,
            )),
            Mode::Sky => Some((axis(KeyD, KeyA) * 1.28, axis(KeyS, KeyW) * 0.68)),
            _ => None,
        };
        if let Some((pan, tilt)) = orbit {
            self.game.yaw += pan * dt;
            self.game.pitch = (self.game.pitch + tilt * dt).clamp(-0.13, 0.85);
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
            a.rain(self.game.climate.sky.y);
            for event in self.game.cues.drain(..) {
                a.push(event)
            }
        }
    }
}
impl ApplicationHandler for App {
    fn resumed(&mut self, el: &ActiveEventLoop) {
        if self.window.is_some() {
            return;
        }
        let attrs = Window::default_attributes()
            .with_title(self.title())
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
                    if self.prefs.picker.is_none()
                        && self.game.started
                        && self.game.mode == Mode::Play
                    {
                        self.toggle_pause()
                    }
                }
            }
            WindowEvent::KeyboardInput { event, .. } => {
                if let PhysicalKey::Code(k) = event.physical_key {
                    if event.state.is_pressed() {
                        if !event.repeat
                            || (self.game.mode == Mode::Sky && matches!(k, ArrowLeft | ArrowRight))
                        {
                            self.keys.insert(k);
                            self.pressed(k, el)
                        }
                    } else {
                        self.keys.remove(&k);
                    }
                }
            }
            WindowEvent::CursorLeft { .. } => {
                self.cursor = glam::Vec2::splat(-1.);
                self.sky_drag = false;
                self.roster_drag = false;
            }
            WindowEvent::CursorMoved { position, .. } => {
                self.cursor_moved(glam::vec2(position.x as f32, position.y as f32));
            }
            WindowEvent::MouseInput { state, button, .. } if self.prefs.picker.is_some() => {
                if button == MouseButton::Left && state.is_pressed() {
                    let r = self.renderer.as_ref().unwrap();
                    match hud::Hud::language_at(self.cursor, r.width, r.height) {
                        Some(hud::LanguageAction::Select(lang)) => {
                            self.prefs.picker.as_mut().unwrap().select(lang)
                        }
                        Some(hud::LanguageAction::Confirm) => self.language_input(Enter, el),
                        None => {}
                    }
                }
            }
            WindowEvent::MouseInput { state, button, .. } if self.roster.is_some() => {
                match button {
                    MouseButton::Left => self.roster_pointer(state.is_pressed(), el),
                    MouseButton::Right if state.is_pressed() => self.select_hero(KeyR, el),
                    _ => {}
                }
            }
            WindowEvent::MouseWheel { .. } if self.prefs.picker.is_some() => {}
            WindowEvent::MouseWheel { delta, .. } if self.roster.is_some() => {
                let lines = match delta {
                    MouseScrollDelta::LineDelta(_, v) => v,
                    MouseScrollDelta::PixelDelta(v) => v.y as f32 / 80.,
                };
                if let Some(preview) = &mut self.roster {
                    preview.showcase.zoom_by(lines * 0.14);
                }
            }
            WindowEvent::MouseInput {
                state,
                button: MouseButton::Left,
                ..
            } if self.game.mode == Mode::Sky => {
                if state.is_pressed() {
                    self.choose_sky();
                } else {
                    self.sky_drag = false;
                }
            }
            WindowEvent::MouseWheel { delta, .. } if self.game.mode == Mode::Sky => {
                let n = match delta {
                    MouseScrollDelta::LineDelta(_, v) => v,
                    MouseScrollDelta::PixelDelta(v) => v.y as f32 / 80.,
                };
                self.game.climate.shift_minutes((n * 5.).round() as i32);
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
fn usage() -> ! {
    eprintln!(
        "Usage: rustrpg [--smoke | --capture DIR [SHOT ...] | --benchmark FILE.csv [WIDTH] | \
         --record DIR [WIDTH] | --motion-film DIR [WIDTH] | --combat-film DIR [WIDTH] | --elf-film DIR [WIDTH] | --weather-film DIR [WIDTH] | --weather-battle DIR [WIDTH]]\n\
         Width must be between 640 and 3840. Video widths must be divisible by 32."
    );
    std::process::exit(2);
}

fn output_width(value: Option<&str>, video: bool) -> Option<u32> {
    let width = value
        .unwrap_or(if video { "1280" } else { "1600" })
        .parse::<u32>()
        .ok()?;
    ((640..=3840).contains(&width) && (!video || width.is_multiple_of(32))).then_some(width)
}

fn main() {
    use replay::Recording;
    let args: Vec<_> = std::env::args().skip(1).collect();
    let command = args.first().map(String::as_str);
    let path = || Path::new(args.get(1).unwrap_or_else(|| usage()));
    match command {
        Some("--capture") => return capture::capture(path(), &args[2..]),
        Some(
            "--record" | "--motion-film" | "--combat-film" | "--elf-film" | "--weather-film"
            | "--weather-battle" | "--benchmark",
        ) if args.len() <= 3 => {
            let video = command != Some("--benchmark");
            let width =
                output_width(args.get(2).map(String::as_str), video).unwrap_or_else(|| usage());
            let scene = match command {
                Some("--record") => Recording::Battle,
                Some("--combat-film") => Recording::Combat,
                Some("--motion-film") => Recording::Motion,
                Some("--elf-film") => Recording::Elf,
                Some("--weather-film") => Recording::Sky,
                Some("--weather-battle") => Recording::WeatherBattle,
                _ => return replay::benchmark(path(), width),
            };
            return replay::record(path(), scene, width);
        }
        None | Some("--smoke") if args.len() <= 1 => {}
        _ => usage(),
    }
    let el = EventLoop::new().unwrap();
    let mut app = App::new(command == Some("--smoke"));
    el.run_app(&mut app).unwrap()
}
