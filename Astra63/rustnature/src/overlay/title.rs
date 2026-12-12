//! Typeset the film on the same paper, using the same fonts as the gallery.
use super::*;

#[derive(Clone, Copy)]
pub struct Title {
    pub clean: bool,
    pub program: crate::tour::Program,
    pub playing: Option<bool>,
    pub index: usize,
    pub shots: usize,
    pub exhibits: usize,
}

impl Title {
    pub(super) fn paint(self, p: &Painter, labels: &Labels<'_>, theme: theme::Theme) {
        let size = labels.l.size;
        let u = (size.x / 1920.).min(size.y / 1080.);
        let at = |x, y| {
            pos2(
                size.x * (140. / 1920.) + x * u,
                size.y * 0.5 + (y - 540.) * u,
            )
        };
        if let Some(playing) = self.playing {
            let caption = if playing {
                "Space   Pause"
            } else {
                "Space   Play"
            };
            let v = (size.x / 1440.).min(size.y / 760.);
            use crate::tour::Program::*;
            let switch = match self.program {
                Classic => "E   Encore      G   Fields",
                Encore => "D   Classic      G   Fields",
                Fields => "D   Classic      E   Encore",
            };
            let line = format!(
                "{switch}      {caption}      ←   →   Step      Enter   Inspect      Esc   Back"
            );
            p.text(
                pos2(size.x * 0.5, size.y - 24. * v),
                CENTER,
                line,
                font("bold", 15.4 * v),
                theme.muted,
            );
        }
        let text = |x, y, family, size, value: &str, ink| {
            p.text(at(x, y), LEFT, value, font(family, size * u), ink)
        };
        let rule = |x: f32, y, length| {
            p.line_segment(
                [at(x, y), at(x + length, y)],
                Stroke::new(2.3 * u, theme.gold),
            )
        };
        let cover = self.index == 0 || self.index + 1 == self.shots;
        if cover {
            mark(p, at(1., 304.), 2.22 * u, theme);
            let subtitle = match self.program {
                crate::tour::Program::Classic => None,
                crate::tour::Program::Encore => Some("Encore"),
                crate::tour::Program::Fields => Some("Fields"),
            };
            if let Some(name) = subtitle {
                text(113., 304., "italic", 42., name, theme.copper);
            }
            text(-5., 454., "book", 146., "Rust", theme.ink);
            text(-8., 599., "italic", 148., "Nature", theme.ink);
            rule(0., 754., 49.);
            text(
                74.,
                751.,
                "sans",
                31.,
                &format!(
                    "{} exhibits   ·   {} collections",
                    self.exhibits,
                    TABS.len() - 1
                ),
                theme.muted,
            );
            return;
        }
        let g = labels.g;
        mark(p, at(-2., 116.), 1.21 * u, theme);
        text(62., 114., "book", 36., "Rust Nature", theme.ink);
        let key = text(
            0.,
            379.,
            "italic",
            33.,
            &format!("Fig. {:02}", g.focus.unwrap() + 1),
            theme.copper,
        );
        let x = key.width() / u + 23.;
        rule(x, 382., 55.);
        text(x + 80., 378., "bold", 31., TABS[g.tab], theme.copper);
        let name = labels.info[0].name;
        let (a, b) = name.split_once(' ').unwrap_or((name, ""));
        let size = |word: &str| {
            let width = p
                .layout_no_wrap(word.to_owned(), font("book", 105. * u), theme.ink)
                .size()
                .x;
            105. * (500. * u / width.max(1.)).min(1.)
        };
        let em = size(a).min(size(b));
        text(-3., 504., "book", em, a, theme.ink);
        if !b.is_empty() {
            text(-3., 504. + 1.06 * em, "book", em, b, theme.ink);
        }
        // A short sequence of marks shows the position in the film.
        for i in 1..self.shots - 1 {
            let active = i == self.index;
            let x = (i - 1) as f32 * 17.;
            let h = if active { 20. } else { 9. };
            let col = if active { theme.copper } else { theme.rule };
            p.line_segment([at(x, 961.), at(x, 961. - h)], Stroke::new(3. * u, col));
        }
        text(334., 952., "italic", 26., g.light.name(), theme.muted);
    }
}
