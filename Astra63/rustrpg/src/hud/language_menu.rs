use super::*;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum LanguageAction {
    Select(Language),
    Confirm,
}

const ROW_Y: f32 = -67.;
const ROW_STEP: f32 = 76.;
const CONFIRM_Y: f32 = 181.;

impl Hud {
    pub fn language_at(cursor: Vec2, w: u32, h: u32) -> Option<LanguageAction> {
        if w == 0 || h == 0 {
            return None;
        }
        let p = (cursor / vec2(w as f32, h as f32) - 0.5) * Self::canvas(w, h);
        for (i, lang) in Language::ALL.into_iter().enumerate() {
            if p.x.abs() <= 212. && (p.y - ROW_Y - i as f32 * ROW_STEP).abs() <= 32. {
                return Some(LanguageAction::Select(lang));
            }
        }
        if p.x.abs() <= 153. && (p.y - CONFIRM_Y).abs() <= 28. {
            return Some(LanguageAction::Confirm);
        }
        None
    }

    pub(super) fn language_menu(&mut self, picker: Picker, size: Vec2) {
        let t = picker.focus.strings();
        let mid = size.x * 0.5;
        let cy = size.y * 0.5;
        self.rect(0., 0., size.x, size.y, 0x071a32, 0.36);
        self.rect(mid - 268., cy - 282., 536., 576., 0x04182b, 0.26);
        self.rect(mid - 264., cy - 286., 528., 572., 0x10283f, 0.965);
        for side in [-1., 1.] {
            let p = vec2(mid, cy + side * 286.);
            self.line(p - Vec2::X * 264., p + Vec2::X * 264., 2., GOLD, 0.9);
            self.diamond(p, 7., GOLD, 1.);
            let d = vec2(mid + side * 102., cy - 225.);
            self.diamond(d, 4., GOLD, 1.);
            self.line(d, d + Vec2::X * side * 76., 1., GOLD, 0.65);
        }
        self.text("Azureleaf", mid, cy - 228., 32., GOLD, 0.5, true, 1.);
        self.label(t.choose, mid, cy - 161., 30., SNOW);
        for (i, lang) in Language::ALL.into_iter().enumerate() {
            let p = vec2(mid, cy + ROW_Y + i as f32 * ROW_STEP);
            let selected = lang == picker.focus;
            let hovered = self.language_hover == Some(LanguageAction::Select(lang));
            let edge = if selected {
                SKY
            } else if hovered {
                GOLD
            } else {
                0x42617a
            };
            self.rect(mid - 212., p.y - 32., 424., 64., edge, 1.);
            self.rect(
                mid - 210.,
                p.y - 30.,
                420.,
                60.,
                if selected { 0x14547a } else { 0x1c3953 },
                1.,
            );
            self.text(
                &lang.code().to_ascii_uppercase(),
                mid - 166.,
                p.y - 1.,
                18.,
                if selected { GOLD } else { 0xacc7d7 },
                0.5,
                true,
                1.,
            );
            self.rect(mid - 122., p.y - 11., 1.5, 22., edge, 0.7);
            self.text(lang.native(), mid - 91., p.y - 2., 24., SNOW, 0., false, 1.);
            let mark = p + Vec2::X * 168.;
            self.arc(
                mark,
                10.,
                1.7,
                1.,
                if selected { GOLD } else { 0x7a9ab0 },
                1.,
            );
            if selected {
                self.diamond(mark, 5.5, GOLD, 1.);
                self.rect(mid - 212., p.y - 32., 5., 64., SKY, 1.);
            }
        }
        let button = vec2(mid, cy + CONFIRM_Y);
        let hover = self.language_hover == Some(LanguageAction::Confirm);
        self.pill(button, 306., 56., if hover { SNOW } else { GOLD }, 1.);
        self.pill(
            button,
            302.,
            52.,
            if hover { 0x277395 } else { 0x1c5175 },
            1.,
        );
        self.label(t.confirm, mid - 31., button.y - 2., 22., SNOW);
        self.label("Enter", mid + 77., button.y - 1., 16., GOLD);
        self.label(
            if picker.save_failed {
                t.unsaved
            } else if picker.first_run {
                t.first_hint
            } else {
                t.cancel_hint
            },
            mid,
            cy + 245.,
            16.,
            if picker.save_failed { GOLD } else { 0xb9d7eb },
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn click_targets_on_wide_and_tall_screens() {
        for (w, h) in [(960, 540), (1440, 810), (1920, 800), (960, 1200)] {
            let screen = vec2(w as f32, h as f32);
            let at = |y| {
                Hud::language_at(
                    screen * 0.5 + Vec2::Y * y * screen / Hud::canvas(w, h),
                    w,
                    h,
                )
            };
            for (i, lang) in Language::ALL.into_iter().enumerate() {
                assert_eq!(
                    at(ROW_Y + i as f32 * ROW_STEP),
                    Some(LanguageAction::Select(lang))
                );
            }
            assert_eq!(at(CONFIRM_Y), Some(LanguageAction::Confirm));
            assert_eq!(at(ROW_Y + ROW_STEP * 0.5), None);
        }
    }

    #[test]
    fn all_translations_have_glyphs_without_windows_language_packs() {
        let hud = Hud::new();
        for ch in include_str!("../strings.rs")
            .chars()
            .chain("한국어日本語↑↓←→·×".chars())
        {
            if !ch.is_control() {
                assert!(hud.sans.has_glyph(ch), "missing {ch}");
            }
        }
    }
}
