//! Gameplay state and menu transitions, independent of the Win32 message loop.
use crate::studio::Studio;
use crate::{
    block::Block,
    game::{self, Game, Input},
    hud::{self, Action, HudState, Mode},
    render::Camera,
};
use std::{
    path::PathBuf,
    time::{Duration, Instant},
};
use winit::{event::MouseButton, keyboard::KeyCode as Key};

pub const SEED: u64 = 618;

const QUIT_WARNING: &str = "SAVE FAILED - CLOSE AGAIN TO QUIT WITHOUT SAVING";

// A failed save cannot authorize a second close until a frame has shown
// the warning. Replacing that notice also cancels the confirmation.
enum Notice {
    None,
    Message(String, f32),
    QuitPending,
    QuitVisible(Instant),
}

impl Notice {
    fn permits_quit(&self, now: Instant) -> bool {
        matches!(self, Self::QuitVisible(until) if now < *until)
    }

    fn text(&self, now: Instant) -> &str {
        match self {
            Self::Message(text, remaining) if *remaining > 0. => text,
            Self::QuitPending => QUIT_WARNING,
            Self::QuitVisible(_) if self.permits_quit(now) => QUIT_WARNING,
            _ => "",
        }
    }
}

// Keep exactly one writer. Manual saves and reloads wait for a pending
// publication, and even an event-loop error cannot detach the writer.
#[derive(Default)]
struct AutoSave(Option<std::thread::JoinHandle<std::io::Result<()>>>);

impl AutoSave {
    fn finish(&mut self) -> std::io::Result<()> {
        if let Some(worker) = self.0.take() {
            worker
                .join()
                .map_err(|_| std::io::Error::other("autosave thread failed"))??;
        }
        Ok(())
    }
}

impl Drop for AutoSave {
    fn drop(&mut self) {
        if let Err(e) = self.finish() {
            eprintln!("Auto save failed: {e}");
        }
    }
}

#[derive(Default, Debug, PartialEq)]
pub enum Command {
    #[default]
    None,
    Quit,
    Fullscreen,
    RenderScale,
    Screenshot,
    Sound,
}

pub struct Session {
    pub game: Game,
    pub mode: Mode,
    pub hidden: bool,
    pub input: Input,
    pub seconds: f64,
    day_error: f64,
    pub frozen: bool,
    pub korean: bool,
    pub sound_on: bool,
    pub render_percent: u32,
    pub persist_preferences: bool,
    pub studio: Studio,
    pub effects: crate::effects::Effects,
    dragging: bool,
    pub cursor: Option<[f32; 2]>,
    pub focus: Option<usize>,
    pub save_path: PathBuf,
    autosave: AutoSave,
    notice: Notice,
    back: Mode,
    taps: Input,
    stride: f32,
    bob: f32,
}

impl Session {
    pub fn open(save_path: PathBuf) -> Self {
        let backup = game::backup_path(&save_path);
        let (game, tip) = if let Ok(game) = Game::load(&save_path) {
            (game, "WORLD RESTORED")
        } else if let Ok(game) = Game::load(&backup) {
            (game, "RECOVERED FROM BACKUP")
        } else if save_path.exists() {
            (Game::new(SEED), "COULD NOT LOAD - NEW ISLANDS")
        } else {
            (Game::new(SEED), "H  CONTROLS     E  BLOCKS")
        };
        let mut s = Self::from_game(game, save_path);
        s.persist_preferences = true;
        s.read_preferences();
        s.say(tip);
        s
    }

    pub fn from_game(game: Game, save_path: PathBuf) -> Self {
        Self {
            game,
            mode: Mode::Play,
            hidden: false,
            input: Input::default(),
            seconds: 0.,
            day_error: 0.,
            frozen: false,
            korean: true,
            cursor: None,
            focus: None,
            save_path,
            sound_on: true,
            render_percent: 100,
            persist_preferences: false,
            studio: Studio::default(),
            dragging: false,
            effects: Default::default(),
            autosave: AutoSave::default(),
            notice: Notice::None,
            back: Mode::Play,
            taps: Input::default(),
            stride: 0.,
            bob: 0.,
        }
    }

    pub fn say(&mut self, text: impl Into<String>) {
        self.notice = Notice::Message(text.into(), 3.2);
    }

    pub fn notice_presented(&mut self) {
        if self.mode == Mode::Pause && matches!(self.notice, Notice::QuitPending) {
            self.notice = Notice::QuitVisible(Instant::now() + Duration::from_secs(5));
        }
    }

    pub fn try_quit(&mut self, focused: bool) -> bool {
        let confirmed =
            focused && self.mode == Mode::Pause && self.notice.permits_quit(Instant::now());
        // Always retry the save, even on a confirmed close.
        if self.save() || confirmed {
            return true;
        }
        self.menu(Mode::Pause);
        if focused {
            self.notice = Notice::QuitPending;
        } else {
            self.say("SAVE FAILED - CHECK DISK");
        }
        false
    }

    pub fn active(&self) -> bool {
        self.mode == Mode::Play
    }

    pub fn blur(&mut self) {
        if self.active() {
            self.menu(Mode::Pause);
        }
        if matches!(self.notice, Notice::QuitPending | Notice::QuitVisible(_)) {
            self.notice = Notice::None;
        }
        self.dragging = false;
        self.cursor = None;
        self.input = Input::default();
        self.taps = Input::default();
    }

    pub fn menu(&mut self, next: Mode) {
        if next == Mode::Studio {
            self.studio.time = self.game.time;
            self.day_error = 0.;
        }
        self.mode = next;
        self.dragging = false;
        self.cursor = None;
        self.focus = match next {
            Mode::Palette => Block::PALETTE
                .iter()
                .position(|b| *b == self.game.selected_block()),
            Mode::Pause => Some(0),
            _ => None,
        };
        self.input = Input::default();
        self.taps = Input::default();
        self.notice = Notice::None;
    }

    pub fn state(&self) -> HudState<'_> {
        HudState {
            hotbar: &self.game.slots,
            selected: self.game.selected,
            clock: self.game.time * 24.,
            mode: if self.hidden && self.active() {
                Mode::Hidden
            } else {
                self.mode
            },
            flying: self.game.flying,
            palette: Block::PALETTE,
            cursor: self.cursor,
            focus: self.focus,
            notice: self.notice.text(Instant::now()),
        }
    }

    pub fn camera(&self) -> Camera {
        let mut camera = self.view();
        if !self.hidden && self.active() {
            camera.selection = self.game.target().map(|h| h.pos.as_vec3());
        }
        camera
    }

    fn view(&self) -> Camera {
        let eye = self.game.eye() + glam::Vec3::Y * self.bob;
        Camera {
            eye,
            forward: self.game.forward(),
            held: self.game.selected_block(),
            studio: Studio {
                time: self.game.time,
                ..self.studio
            },
            seconds: self.seconds as f32,
            underwater: game::eye_underwater(
                &self.game.world,
                eye,
                self.seconds as f32,
                self.studio.wind,
            ),
            selection: None,
        }
    }

    fn tick_lens(&mut self, dt: f32) {
        if self.game.flying {
            self.effects.clear_lens();
            return;
        }
        let camera = self.view();
        // The full trough-to-crest range is under 20 cm. Require that much
        // cover once during the dive so waves alone cannot keep rearming it.
        let covered = camera.underwater
            && game::eye_underwater(
                &self.game.world,
                camera.eye + glam::Vec3::Y * 0.2,
                camera.seconds,
                camera.studio.wind,
            );
        self.effects
            .update_lens(camera.eye, camera.underwater, covered, dt);
    }

    fn advance_clock(&mut self, dt: f32) {
        // Preserve the fractional step lost to the f32 used by shaders and
        // save files. A high-refresh display should not change day length.
        self.seconds += f64::from(dt);
        if !self.frozen {
            let exact =
                (f64::from(self.game.time) + self.day_error + f64::from(dt) / 1200.).rem_euclid(1.);
            let rounded = exact as f32;
            self.day_error = exact - f64::from(rounded);
            self.game.time = rounded.fract();
        }
    }

    pub fn tick(&mut self, dt: f32) {
        if let Notice::Message(_, remaining) = &mut self.notice {
            *remaining -= dt;
        }
        if self
            .autosave
            .0
            .as_ref()
            .is_some_and(|worker| worker.is_finished())
        {
            self.finish_autosave();
        }
        if self.mode == Mode::Studio {
            self.seconds += f64::from(dt);
            self.game.time = self.studio.time.rem_euclid(1.);
            self.tick_lens(dt);
        }
        if !self.active() {
            return;
        }
        self.advance_clock(dt);
        let mut input = self.input;
        input.mine |= self.taps.mine;
        input.place |= self.taps.place;
        input.jump |= self.taps.jump;
        self.taps = Input::default();
        self.game.update(dt, &input);
        self.effects.update(&self.game, dt);
        let visit = hud::discoveries(self.game.feet) & !self.game.discoveries;
        if visit != 0 {
            self.game.discoveries |= visit;
            let label = hud::site_name(visit.trailing_zeros() as usize, self.korean);
            let count = self.game.discoveries.count_ones();
            self.say(format!(
                "{}  {}/{}",
                label.to_ascii_uppercase(),
                count,
                hud::LANDMARKS.len()
            ));
        }
        let horizontal = self.game.velocity().with_y(0.).length();
        let walking = self.game.grounded() && !self.game.flying && horizontal > 0.2;
        let step = if walking {
            self.stride += horizontal * dt * 3.8;
            self.stride.sin() * 0.028
        } else {
            0.
        };
        self.bob += (step - self.bob) * (1. - (-dt * 16.).exp());
        self.tick_lens(dt);
    }

    pub fn start_autosave(&mut self) {
        if self.autosave.0.is_some() {
            return;
        }
        self.save_preferences();
        match self.game.save_in_background(&self.save_path) {
            Ok(worker) => self.autosave.0 = Some(worker),
            Err(e) => {
                eprintln!("Could not start auto save: {e}");
                self.say("AUTO SAVE FAILED");
            }
        }
    }

    fn finish_autosave(&mut self) {
        if let Err(e) = self.autosave.finish() {
            eprintln!("Auto save failed: {e}");
            self.say("AUTO SAVE FAILED");
        }
    }

    pub fn save(&mut self) -> bool {
        self.finish_autosave();
        self.save_preferences();
        match self.game.save(&self.save_path) {
            Ok(()) => {
                self.effects.clear_lens();
                self.say("WORLD SAVED");
                true
            }
            Err(err) => {
                eprintln!("Save failed: {err}");
                self.say("SAVE FAILED - CHECK DISK");
                false
            }
        }
    }

    pub fn reload(&mut self) {
        self.finish_autosave();
        self.effects.clear_lens();
        let primary = Game::load(&self.save_path);
        let backup = primary.is_err();
        match primary.or_else(|_| Game::load(&game::backup_path(&self.save_path))) {
            Ok(game) => {
                self.game = game;
                self.effects = Default::default();
                self.day_error = 0.;
                self.bob = 0.;
                self.stride = 0.;
                self.menu(Mode::Play);
                self.say(if backup {
                    "RECOVERED FROM BACKUP"
                } else {
                    "WORLD RELOADED"
                });
            }
            Err(_) => self.say("NO VALID SAVE FOUND"),
        }
    }

    fn act(&mut self, a: Action) -> Command {
        match a {
            Action::Resume => self.menu(Mode::Play),
            Action::Save => {
                self.save();
            }
            Action::SaveAndQuit => return Command::Quit,
            Action::Help => {
                self.back = self.mode;
                self.menu(Mode::Help);
            }
            Action::Pick(i) => {
                if let Some(&block) = Block::PALETTE.get(i) {
                    self.game.assign(block);
                    self.menu(Mode::Play);
                }
            }
            Action::Back => {
                let next = if self.mode == Mode::Help {
                    self.back
                } else {
                    Mode::Play
                };
                self.menu(next);
            }
            Action::ReturnToStart => {
                self.game.respawn();
                self.bob = 0.;
                self.stride = 0.;
                self.effects = Default::default();
                self.menu(Mode::Play);
                self.say("TIDEGLASS OVERLOOK");
            }
        }
        Command::None
    }

    pub fn scroll(&mut self, direction: i32) {
        if self.mode == Mode::Studio {
            self.studio.adjust(direction);
            self.game.time = self.studio.time.rem_euclid(1.);
        }
        if self.active() || self.mode == Mode::Palette {
            let i = (self.game.selected as i32 - direction).rem_euclid(9) as usize;
            self.game.select(i);
        }
    }

    pub fn button(&mut self, button: MouseButton, pressed: bool) -> Command {
        if button == MouseButton::Left && !pressed {
            self.dragging = false;
        }
        if self.active() {
            match button {
                MouseButton::Left => {
                    self.input.mine = pressed;
                    self.taps.mine |= pressed;
                }
                MouseButton::Right => {
                    self.input.place = pressed;
                    self.taps.place |= pressed;
                }
                MouseButton::Middle if pressed => {
                    self.game.pick();
                }
                _ => {}
            }
        } else if pressed && button == MouseButton::Left {
            if let Some(action) = hud::hit_test(&self.state()) {
                return self.act(action);
            }
            if self.mode == Mode::Studio
                && let Some(cursor) = self.cursor
            {
                self.dragging = self.studio.press(cursor);
                self.game.time = self.studio.time.rem_euclid(1.);
            }
        }
        Command::None
    }

    pub fn pointer(&mut self, p: [f32; 2]) {
        self.cursor = Some(p);
        if self.mode == Mode::Studio && self.dragging {
            self.studio.drag(p);
            self.game.time = self.studio.time.rem_euclid(1.);
        }
    }

    pub fn look(&mut self, dx: f64, dy: f64) {
        if !self.active() {
            return;
        }
        self.game.yaw = (self.game.yaw + dx as f32 * 0.00235).rem_euclid(std::f32::consts::TAU);
        self.game.pitch = (self.game.pitch - dy as f32 * 0.00235).clamp(-1.555, 1.555);
    }

    pub fn key(&mut self, key: Key, down: bool, repeat: bool) -> Command {
        use Key::*;
        if self.active() {
            match key {
                KeyW => self.input.forward = down,
                KeyS => self.input.back = down,
                KeyA => self.input.left = down,
                KeyD => self.input.right = down,
                ShiftLeft | ShiftRight => self.input.sprint = down,
                ControlLeft | ControlRight => self.input.descend = down,
                Space => {
                    self.input.jump = down;
                    self.taps.jump |= down && !repeat;
                }
                _ => {}
            }
        }
        if !down {
            return Command::None;
        }
        if self.mode == Mode::Studio
            && matches!(key, ArrowUp | ArrowDown | ArrowLeft | ArrowRight | KeyR)
        {
            match key {
                ArrowUp => self.studio.select(-1),
                ArrowDown => self.studio.select(1),
                ArrowLeft => self.studio.adjust(-1),
                ArrowRight => self.studio.adjust(1),
                _ => {
                    self.studio.reset();
                    self.effects.clear_lens();
                }
            }
            self.cursor = None;
            self.game.time = self.studio.time.rem_euclid(1.);
            return Command::None;
        }
        if repeat {
            return Command::None;
        }
        if let Some(i) = [
            Digit1, Digit2, Digit3, Digit4, Digit5, Digit6, Digit7, Digit8, Digit9,
        ]
        .iter()
        .position(|&item| key == item)
        {
            match self.mode {
                Mode::Play | Mode::Palette => self.game.select(i),
                Mode::Studio if i < Studio::PRESETS.len() => {
                    self.dragging = false;
                    self.cursor = None;
                    self.studio = self.studio.preset(i);
                    self.game.time = self.studio.time;
                }
                _ => {}
            }
            return Command::None;
        }
        match key {
            F11 => return Command::Fullscreen,
            F12 => return Command::Screenshot,
            F6 => {
                self.render_percent = match self.render_percent {
                    100 => 75,
                    75 => 50,
                    _ => 100,
                };
                self.say(format!("RENDER SCALE {}%", self.render_percent));
                return Command::RenderScale;
            }
            F5 => return self.act(Action::Save),
            F9 => self.reload(),
            KeyV => return Command::Sound,
            KeyL => {
                self.korean = !self.korean;
                self.say(if self.korean { "한국어" } else { "English" });
            }
            Escape if self.active() => self.menu(Mode::Pause),
            Escape if self.mode == Mode::Pause => self.menu(Mode::Play),
            Escape => return self.act(Action::Back),
            KeyH if self.mode == Mode::Help => return self.act(Action::Back),
            KeyH => return self.act(Action::Help),
            KeyR if self.active() || self.mode == Mode::Pause => {
                return self.act(Action::ReturnToStart);
            }
            KeyE if self.active() => self.menu(Mode::Palette),
            KeyE if self.mode == Mode::Palette => self.menu(Mode::Play),
            KeyZ if self.active() && self.input.descend => {
                let done = self.game.undo();
                self.say(if done {
                    "UNDO"
                } else if self.game.history_blocked() {
                    "MOVE CLEAR TO UNDO"
                } else {
                    "NOTHING TO UNDO"
                });
            }
            KeyY if self.active() && self.input.descend => {
                let done = self.game.redo();
                self.say(if done {
                    "REDO"
                } else if self.game.history_blocked() {
                    "MOVE CLEAR TO REDO"
                } else {
                    "NOTHING TO REDO"
                });
            }
            KeyM if self.active() => self.menu(Mode::Chart),
            KeyM if self.mode == Mode::Chart => self.menu(Mode::Play),
            KeyG if self.active() => self.menu(Mode::Studio),
            KeyG if self.mode == Mode::Studio => self.menu(Mode::Play),
            ArrowUp | ArrowDown | ArrowLeft | ArrowRight if self.mode == Mode::Chart => {
                let dir = if matches!(key, ArrowUp | ArrowLeft) {
                    -1
                } else {
                    1
                };
                let index = self
                    .focus
                    .map_or(if dir < 0 { 0 } else { -1 }, |i| i as isize);
                self.focus = Some((index + dir).rem_euclid(hud::LANDMARKS.len() as isize) as usize);
                self.cursor = None;
            }
            F1 if self.active() => self.hidden = !self.hidden,
            KeyF if self.active() => {
                self.game.toggle_flight();
                self.effects.clear_lens();
                self.say(if self.game.flying {
                    "FLIGHT ON"
                } else {
                    "FLIGHT OFF"
                });
            }
            KeyP if self.active() => {
                self.frozen = !self.frozen;
                self.say(if self.frozen {
                    "SUN PAUSED"
                } else {
                    "SUN MOVING"
                });
            }
            KeyT if self.active() => {
                self.day_error = 0.;
                let stops = [0.27, 0.36, 0.50, 0.665, 0.715, 0.756, 0.89];
                self.game.time = stops
                    .into_iter()
                    .find(|&t| t > self.game.time + 0.004)
                    .unwrap_or(0.27);
            }
            _ if matches!(self.mode, Mode::Palette | Mode::Pause) => return self.navigate(key),
            _ => {}
        }
        Command::None
    }

    fn navigate(&mut self, key: Key) -> Command {
        let palette = self.mode == Mode::Palette;
        let width = if palette {
            hud::PALETTE_COLS as isize
        } else {
            1
        };
        let buttons = [
            Action::Resume,
            Action::Save,
            Action::ReturnToStart,
            Action::Help,
            Action::SaveAndQuit,
        ];
        let n = if palette {
            Block::PALETTE.len()
        } else {
            buttons.len()
        };
        let i = self.focus.unwrap_or(0);
        let delta = match key {
            Key::ArrowLeft => -1,
            Key::ArrowRight => 1,
            Key::ArrowUp => -width,
            Key::ArrowDown => width,
            Key::Enter | Key::Space => {
                return self.act(
                    hud::hit_test(&self.state())
                        .unwrap_or_else(|| if palette { Action::Pick(i) } else { buttons[i] }),
                );
            }
            _ => return Command::None,
        };
        self.cursor = None;
        self.focus = Some((i as isize + delta).rem_euclid(n as isize) as usize);
        Command::None
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use Key::*;
    fn fresh() -> Session {
        Session::from_game(Game::new(SEED), "test-never-saved.rct".into())
    }

    #[test]
    fn failed_close_requires_a_presented_five_second_warning() {
        let mut s = fresh();
        s.hidden = true;
        s.game.yaw = f32::NAN; // Reject the snapshot before any disk access.
        assert!(!s.try_quit(true));
        assert!(s.state().mode == Mode::Pause);
        assert_eq!(s.state().notice, QUIT_WARNING);
        assert!(!s.try_quit(true), "a queued second close is not consent");

        let before = Instant::now();
        s.notice_presented();
        let after = Instant::now();
        let Notice::QuitVisible(deadline) = s.notice else {
            panic!("the warning was not armed");
        };
        assert!((before..=after).contains(&(deadline - Duration::from_secs(5))));
        s.notice_presented();
        let last = deadline - Duration::from_nanos(1);
        assert_eq!(s.notice.text(last), QUIT_WARNING);
        assert!(s.notice.permits_quit(last));
        assert_eq!(s.notice.text(deadline), "");
        assert!(!s.notice.permits_quit(deadline));

        s.notice = Notice::QuitVisible(Instant::now());
        assert!(!s.try_quit(true));
        s.notice_presented();
        assert!(s.try_quit(true));
        assert_eq!(
            s.state().notice,
            "SAVE FAILED - CHECK DISK",
            "retry the save"
        );
    }

    #[test]
    fn failed_close_disarms_on_resume_new_notice_or_focus_loss() {
        let mut s = fresh();
        s.game.yaw = f32::NAN;
        assert!(!s.try_quit(true));
        s.notice_presented();
        s.key(Escape, true, false);
        assert!(s.active());
        s.key(Escape, true, false);
        assert_eq!(s.state().notice, "");
        assert!(!s.try_quit(true));
        s.notice_presented();
        s.key(F6, true, false);
        assert_eq!(s.state().notice, "RENDER SCALE 75%");
        assert!(!s.try_quit(true));
        s.notice_presented();
        s.blur();
        assert_eq!(s.state().notice, "");
        assert!(!s.try_quit(true));
        s.blur(); // Losing focus before the next frame also cancels.
        s.notice_presented();
        assert_eq!(s.state().notice, "");
        assert!(!s.try_quit(true));
        s.notice_presented();
        assert!(!s.try_quit(false));
        s.notice_presented();
        assert_eq!(s.state().notice, "SAVE FAILED - CHECK DISK");
        assert!(!s.try_quit(true));
    }

    #[test]
    fn swimming_lens_follows_the_final_eye_and_dries_after_emergence() {
        let mut s = fresh();
        s.frozen = true;
        s.game.time = 0.62;
        s.studio.wind = 0.23;
        s.game.feet = glam::Vec3::new(4.5, 28., 33.5);
        let mut exit = None;
        for frame in 1..=230 {
            if frame == 31 {
                s.key(Space, true, false);
            }
            s.tick(1. / 60.);
            s.game.events.clear();
            let cam = s.camera();
            if !cam.underwater && exit.is_none() {
                exit = Some(frame);
                eprintln!("Lens emergence at frame {frame}, eye={:?}", cam.eye);
            }
            let wet = s.effects.lens_water();
            if let Some(first) = exit {
                let expected = (1. - (frame - first) as f32 / 114.).max(0.);
                assert!(!cam.underwater && (wet - expected).abs() < 1e-6);
                if matches!(frame - first, 1 | 6 | 57 | 114) {
                    eprintln!("Lens frame {frame}, eye={:?}, wet={wet}", cam.eye);
                }
            } else {
                assert_eq!(wet, 0.);
            }
        }
        assert_eq!(exit, Some(65), "scripted swim changed the emergence frame");
        assert_eq!(s.effects.lens_water(), 0.);
    }

    #[test]
    fn lens_can_emerge_while_the_unbobbed_eye_is_still_wet() {
        let mut s = fresh();
        s.studio.wind = 0.;
        s.game.feet = glam::Vec3::new(4.5, 30., 33.5);
        for _ in 0..24 {
            s.tick(1. / 60.);
        }
        s.game.feet.y = 31.895 - 1.62;
        s.bob = 0.028;
        s.tick(1. / 120.);
        assert!(s.game.underwater());
        assert!(!s.camera().underwater);
        assert_eq!(s.effects.lens_water(), 1.);
    }

    #[test]
    fn stationary_lens_at_the_wave_line_does_not_rearm() {
        let mut s = fresh();
        s.game.feet = glam::Vec3::new(4.5, 31.9 - 1.62, 33.5);
        s.studio.wind = 2.;
        s.menu(Mode::Studio);
        let mut wet = s.camera().underwater;
        let mut crossings = 0;
        for _ in 0..1200 {
            s.tick(1. / 60.);
            let now = s.camera().underwater;
            crossings += usize::from(now != wet);
            wet = now;
            assert_eq!(s.effects.lens_water(), 0.);
        }
        assert!(crossings > 3);
    }

    fn wet_lens(s: &mut Session) {
        let eye = s.game.eye();
        for _ in 0..30 {
            s.effects.update_lens(eye, true, true, 1. / 60.);
        }
        s.effects.update_lens(eye, false, false, 1. / 60.);
        assert_eq!(s.effects.lens_water(), 1.);
    }

    #[test]
    fn lens_freezes_in_menus_and_clears_on_reset_flight_and_teleports() {
        let mut s = fresh();
        assert_eq!(s.effects.lens_water(), 0.);
        wet_lens(&mut s);
        for mode in [Mode::Pause, Mode::Help, Mode::Chart, Mode::Palette] {
            s.menu(mode);
            s.tick(0.1);
            assert_eq!(s.effects.lens_water(), 1.);
        }
        s.menu(Mode::Studio);
        s.tick(0.1);
        assert!(s.effects.lens_water() < 1.);
        s.key(KeyR, true, false);
        assert_eq!(s.effects.lens_water(), 0.);
        s.menu(Mode::Play);
        wet_lens(&mut s);
        s.key(KeyF, true, false);
        assert_eq!(s.effects.lens_water(), 0.);
        s.game.feet = glam::Vec3::new(4.5, 28., 33.5);
        for _ in 0..30 {
            s.tick(1. / 60.);
        }
        s.input.jump = true;
        for _ in 0..50 {
            s.tick(1. / 60.);
            assert_eq!(s.effects.lens_water(), 0.);
        }
        s.key(KeyF, true, false);
        wet_lens(&mut s);
        s.game.respawn();
        s.tick(1. / 60.);
        assert_eq!(s.effects.lens_water(), 0.);
        wet_lens(&mut s);
        s.key(KeyR, true, false);
        assert_eq!(s.effects.lens_water(), 0.);
    }

    #[test]
    fn one_day_at_different_display_rates() {
        let mut s = fresh();
        for hz in [24, 30, 60, 120, 144, 165, 240, 360] {
            let t0 = s.game.time;
            let s0 = s.seconds;
            for _ in 0..(hz * 1200) {
                s.advance_clock(1. / hz as f32);
            }
            assert!((s.game.time - t0).abs() < 0.000001);
            assert!((s.seconds - s0 - 1200.).abs() < 0.0001);
        }
        let t = s.game.time;
        let start = s.seconds;
        s.key(KeyP, true, false);
        s.tick(0.05);
        assert_eq!(s.game.time, t);
        assert!(s.seconds > start);
    }

    #[test]
    fn manual_save_wins_and_reload_waits_for_snapshot() {
        let mut s = fresh();
        let name = format!(
            "auto-{}-{}.rct",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        );
        s.save_path = std::env::current_exe().unwrap().with_file_name(name);
        s.game.time = 0.19;
        s.start_autosave();
        assert!(s.autosave.0.is_some());
        s.game.time = 0.7;
        wet_lens(&mut s);
        assert!(s.save());
        assert_eq!(s.effects.lens_water(), 0.);
        assert_eq!(Game::load(&s.save_path).unwrap().time, 0.7);
        assert_eq!(
            Game::load(&game::backup_path(&s.save_path)).unwrap().time,
            0.19
        );
        s.game.time = 0.8;
        s.start_autosave();
        s.game.time = 0.9;
        wet_lens(&mut s);
        s.key(F9, true, false);
        assert_eq!(s.effects.lens_water(), 0.);
        assert_eq!(s.game.time, 0.8);
        assert!(s.autosave.0.is_none());
        std::fs::remove_file(game::backup_path(&s.save_path)).unwrap();
        std::fs::remove_file(s.save_path).unwrap();
    }
    #[test]
    fn studio_keys_and_clicks_share_presets_without_changing_slots() {
        let mut s = fresh();
        s.key(Digit8, true, false);
        s.key(KeyG, true, false);
        s.studio.fov = 78.;
        for (i, key) in [Digit1, Digit2, Digit3, Digit4].into_iter().enumerate() {
            let expected = s.studio.preset(i);
            s.key(key, true, false);
            assert_eq!(s.studio, expected);
            assert_eq!(s.game.time, expected.time);
            s.key(ArrowRight, true, false);
            assert_ne!(s.game.time, expected.time);
            s.pointer([509. + i as f32 * 34., 35.]);
            s.button(MouseButton::Left, true);
            s.button(MouseButton::Left, false);
            assert!(!s.dragging && s.mode == Mode::Studio);
            assert_eq!(s.studio, expected);
            assert_eq!(s.game.time, expected.time);
        }
        s.key(Digit9, true, false);
        assert_eq!(s.game.selected, 7);
        assert_eq!(s.key(F12, true, false), Command::Screenshot);
        s.key(KeyR, true, false);
        assert_eq!(s.studio, Studio::default());
        s.key(Escape, true, false);
        s.key(Digit2, true, false);
        assert_eq!(s.game.selected, 1);
        s.key(KeyE, true, false);
        s.key(Digit3, true, false);
        assert_eq!(s.game.selected, 2);
    }

    #[test]
    fn losing_focus_releases_inputs_and_cancels_drags() {
        let mut s = fresh();
        s.key(KeyW, true, false);
        s.button(MouseButton::Left, true);
        s.blur();
        assert!(s.mode == Mode::Pause && !s.input.forward && !s.input.mine && !s.taps.mine);
        s.key(Escape, true, false);
        s.key(KeyG, true, false);
        s.pointer([648., 128.]);
        s.button(MouseButton::Left, true);
        let wind = s.studio.wind;
        assert!(wind > 1. && s.dragging);
        s.blur();
        s.pointer([509., 128.]);
        assert_eq!(s.studio.wind, wind);
        assert!(s.mode == Mode::Studio);
        s.key(KeyG, true, false);
        s.key(KeyM, true, false);
        s.key(ArrowUp, true, false);
        assert_eq!(s.focus, Some(hud::LANDMARKS.len() - 1));
        for expected in [75, 50, 100] {
            assert_eq!(s.key(F6, true, false), Command::RenderScale);
            assert_eq!(s.render_percent, expected);
            assert!(s.mode == Mode::Chart);
        }
    }
}
