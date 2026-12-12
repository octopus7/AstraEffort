//! Keep the captions and controls legible on the darker studio paper.
use super::*;
use crate::lighting::Light;

#[derive(Clone, Copy)]
pub(super) struct Theme {
    pub ink: Color,
    pub muted: Color,
    pub copper: Color,
    pub rule: Color,
    pub gold: Color,
    pub paper: Color,
    pub pill: Color,
    pub leaf: Color,
    pub tip: Color,
}
pub(super) const DAY: Theme = Theme {
    ink: INK,
    muted: MUTED,
    copper: COPPER,
    rule: RULE,
    gold: GOLD,
    paper: PAPER,
    pill: Color::from_rgb(229, 232, 218),
    leaf: Color::from_rgb(67, 99, 64),
    tip: Color::from_rgb(87, 115, 66),
};

impl Theme {
    pub(super) fn get(preset: Light) -> Self {
        let rgb = Color::from_rgb;
        match preset {
            Light::Daylight => DAY,
            Light::Overcast => Self {
                ink: rgb(27, 50, 60),
                muted: rgb(63, 79, 88),
                copper: rgb(117, 64, 38),
                rule: rgb(152, 170, 174),
                gold: rgb(125, 88, 47),
                pill: rgb(199, 213, 214),
                ..DAY
            },
            Light::Sunset => Self {
                ink: rgb(70, 46, 42),
                muted: rgb(96, 66, 54),
                copper: rgb(129, 50, 27),
                rule: rgb(185, 142, 108),
                gold: rgb(174, 76, 24),
                pill: rgb(246, 215, 179),
                paper: rgb(249, 231, 207),
                ..DAY
            },
            Light::Moonlight => Self {
                ink: rgb(234, 238, 231),
                muted: rgb(180, 197, 209),
                copper: rgb(242, 173, 111),
                rule: rgb(77, 104, 125),
                gold: rgb(250, 195, 113),
                paper: rgb(21, 38, 53),
                pill: rgb(47, 72, 94),
                leaf: rgb(103, 167, 145),
                tip: rgb(155, 188, 163),
            },
        }
    }

    pub(super) fn comparison(self, p: &Painter, labels: &Labels<'_>, over: Option<Action>) {
        let g = labels.g;
        let l = labels.l;
        let u = l.unit;
        let center = l.center(Action::Compare);
        let ink = if over == Some(Action::Compare) {
            self.copper
        } else {
            self.ink
        };
        let rule = Stroke::new(u.max(1.), self.rule);
        let active = g.comparing();
        let r = Rect::from_center_size(center, vec2(190., 42.) * u);
        if active {
            p.rect_filled(r, 5. * u, self.ink);
        } else {
            p.rect_stroke(r, 5. * u, rule, StrokeKind::Inside);
        }
        let c = if active { self.paper } else { ink };
        let key = center - vec2(72., 0.) * u;
        p.rect_stroke(
            Rect::from_center_size(key, vec2(20., 22.) * u),
            4. * u,
            rule,
            StrokeKind::Inside,
        );
        p.text(key, CENTER, "C", font("bold", 12.4 * u), c);
        p.text(
            center + vec2(12., 0.) * u,
            CENTER,
            if active {
                "Single view"
            } else {
                "Compare lights"
            },
            font("bold", 15.5 * u),
            c,
        );
        if !active {
            return;
        }
        p.text(
            pos2(l.inset, r.bottom() + 29. * u),
            LEFT,
            "Select a light to keep it.",
            font("sans", 15. * u),
            self.muted,
        );
        for (slot, light) in l.slots.iter().zip(crate::lighting::Light::ALL) {
            let style = Self::get(light);
            let chosen = g.light == light;
            let hover = over == Some(Action::ChooseLight(light));
            let edge = if hover {
                Stroke::new((3. * u).max(1.), style.copper)
            } else {
                rule
            };
            p.rect_stroke(slot.rect, 0., edge, StrokeKind::Inside);
            let center = slot.rect.min + vec2(71., 25.) * u;
            let badge = Rect::from_center_size(center, vec2(114., 26.) * u);
            p.rect_filled(badge, 13. * u, style.paper);
            let accent = if hover { style.copper } else { style.ink };
            let dot = center - vec2(39., 0.) * u;
            if chosen {
                p.circle_filled(dot, 4.6 * u, style.copper);
            } else {
                p.circle_stroke(dot, 4.1 * u, Stroke::new(1.42 * u, style.muted));
            }
            p.text(
                center + vec2(9., 0.) * u,
                CENTER,
                light.name(),
                font("bold", 14.5 * u),
                accent,
            );
        }
    }
    pub(super) fn lighting(self, p: &Painter, labels: &Labels<'_>, over: Option<Action>) {
        let l = labels.l;
        let g = labels.g;
        let u = l.unit;
        let at = l.center(Action::Light);
        let accent = if over == Some(Action::Light) {
            self.copper
        } else {
            self.ink
        };
        let shortcut = at - vec2(49., 0.) * u;
        let keybox = Rect::from_center_size(shortcut, vec2(22., 22.) * u);
        p.rect_stroke(
            keybox,
            4. * u,
            Stroke::new(u.max(1.), self.rule),
            StrokeKind::Inside,
        );
        p.text(shortcut, CENTER, "L", font("bold", 13. * u), self.muted);
        p.text(
            shortcut + vec2(20., 0.) * u,
            LEFT,
            g.light.name(),
            font("sans", 14.8 * u),
            accent,
        );
        let left = l.center(Action::Relight(-1));
        let right = l.center(Action::Relight(1));
        for (at, dir) in [(left, -1), (right, 1)] {
            let c = if over == Some(Action::Relight(dir)) {
                self.copper
            } else {
                self.muted
            };
            arrow(p, at, dir as f32, 0.79 * u, c);
        }
        let c = if g.azimuth.abs() < 0.05 {
            self.muted
        } else {
            self.copper
        };
        let angle = if (g.azimuth - g.azimuth.round()).abs() < 0.05 {
            format!("{:.0}°", g.azimuth)
        } else {
            format!("{:.1}°", g.azimuth)
        };
        p.text(
            left.lerp(right, 0.5),
            CENTER,
            angle,
            font("bold", 14.1 * u),
            c,
        );
        if matches!(over, Some(Action::Light | Action::Relight(_))) {
            let center = at + vec2(63., -63.) * u;
            let r = Rect::from_center_size(center, vec2(332., 36.) * u);
            p.rect_filled(r, 6. * u, self.ink);
            p.text(
                center,
                CENTER,
                "L   Cycle light      ,  .   Turn light      R   Reset view",
                font("sans", 14.2 * u),
                self.paper,
            );
        }
    }
}
