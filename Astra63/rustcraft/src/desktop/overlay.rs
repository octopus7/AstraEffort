//! Compare the small set of visible UI values before painting or submitting
//! the 720×405 RGBA buffer. The texture survives window and scale changes.
use crate::{
    block::Block,
    hud::{HudState, Mode},
    studio::Studio,
};

#[derive(PartialEq)]
struct Screen {
    mode: Mode,
    minutes: u32,
    items: [Block; 9],
    selected: usize,
    flying: bool,
    korean: bool,
    cursor: Option<[f32; 2]>,
    focus: Option<usize>,
    studio: Option<Studio>,
}

#[derive(Default)]
pub(super) struct Cache {
    screen: Option<Screen>,
    message: String,
}

impl Cache {
    pub(super) fn changed(&mut self, state: &HudState<'_>, korean: bool, studio: Studio) -> bool {
        if state.mode == Mode::Hidden
            && self.screen.as_ref().is_some_and(|s| s.mode == Mode::Hidden)
        {
            return false;
        }
        let screen = Screen {
            mode: state.mode,
            minutes: (state.clock.rem_euclid(24.) * 60.) as u32 % 1440,
            items: state
                .hotbar
                .try_into()
                .expect("a live session has nine slots"),
            selected: state.selected,
            flying: state.flying,
            korean,
            cursor: state.cursor,
            focus: state.focus,
            studio: (state.mode == Mode::Studio).then_some(studio),
        };
        if self.screen.as_ref() == Some(&screen) && self.message == state.notice {
            return false;
        }
        self.screen = Some(screen);
        self.message.clear();
        self.message.push_str(state.notice);
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{
        game::Game,
        hud::Hud,
        session::{SEED, Session},
    };
    use winit::keyboard::KeyCode::*;
    #[test]
    fn cached_overlay_matches_full_repaints() {
        let mut session = Session::from_game(Game::new(SEED), "unused".into());
        let mut cache = Cache::default();
        let mut actual = Hud::new();
        let mut reference = Hud::new();
        let mut pixels = vec![];
        let mut changes = 0;
        for frame in 0..1200 {
            session.tick(1. / 60.);
            let state = session.state();
            let changed = cache.changed(&state, session.korean, session.studio);
            if changed {
                changes += 1;
                pixels = actual.draw(&state).to_vec();
            }
            if changed || frame % 10 == 0 {
                assert!(pixels == reference.draw(&state), "mismatch at {frame}");
            }
        }
        assert!((24..=26).contains(&changes));
        println!("1,200 frames, {changes} HUD uploads");
        for key in [
            Digit8, KeyF, KeyL, F1, F1, KeyG, ArrowDown, ArrowRight, KeyG, KeyE, ArrowRight, Escape,
        ] {
            session.key(key, true, false);
            session.key(key, false, false);
            assert!(
                cache.changed(&session.state(), session.korean, session.studio),
                "{key:?}"
            );
            assert!(!cache.changed(&session.state(), session.korean, session.studio));
        }
    }
}
