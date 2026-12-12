//! Collection index laid over a live, unmodified camera view.
use super::*;
use crate::index::{Index, Panel};

fn loupe(p: &Painter, at: Pos2, u: f32, c: Color) {
    let stroke = Stroke::new(1.9 * u, c);
    p.circle_stroke(at - vec2(1.9, 1.9) * u, u * 6.35, stroke);
    p.line_segment([at + vec2(2.65, 2.65) * u, at + vec2(8.3, 8.3) * u], stroke);
}

pub(super) fn header(p: &Painter, l: &Layout, over: Option<Action>, style: theme::Theme) {
    let u = l.unit;
    let a = Action::Index;
    let at = l.center(a);
    let r = Rect::from_center_size(at, vec2(88., 34.) * u);
    let (fill, c) = if over == Some(a) {
        (style.ink, style.paper)
    } else {
        (style.pill, style.ink)
    };
    p.rect_filled(r, 16. * u, fill);
    loupe(p, at - vec2(23., 0.) * u, u * 0.91, c);
    p.text(
        at + vec2(9., -0.5) * u,
        CENTER,
        "Index",
        font("bold", 15.8 * u),
        c,
    );
    for &(a, r) in &l.buttons {
        let Action::MoreTabs(dir, _) = a else {
            continue;
        };
        let c = if over == Some(a) {
            style.copper
        } else {
            style.muted
        };
        arrow(p, r.center(), dir as f32, 0.82 * u, c);
    }
}

pub(super) fn panel(p: &Painter, l: &Layout, idx: &Index, panel: &Panel, over: Option<Action>) {
    let u = l.unit;
    let r = panel.rect;
    let at = |x, y| r.min + vec2(x, y) * u;
    let slate = Color::from_rgb(232, 233, 220);
    let forest = Color::from_rgb(24, 48, 38);
    let line = Stroke::new(u.max(1.), RULE);
    let color = |a| if over == Some(a) { COPPER } else { INK };
    p.rect_filled(
        Rect::from_min_size(Pos2::ZERO, l.size),
        0.,
        Color::from_rgba_unmultiplied(23, 39, 34, 118),
    );
    for (spread, alpha) in [(12., 11), (7., 13), (3., 24)] {
        p.rect_filled(
            r.expand(u * spread).translate(vec2(0., 7.) * u),
            (14. + spread) * u,
            Color::from_black_alpha(alpha),
        );
    }
    p.rect_filled(r, 14. * u, PAPER);
    mark(p, at(37., 55.), u * 0.82, theme::DAY);
    p.text(at(83., 53.), LEFT, "Index", font("book", 31. * u), INK);
    p.text(
        at(177., 55.),
        LEFT,
        format!("{} models  /  {} collections", idx.total, TABS.len() - 1),
        font("sans", 16. * u),
        MUTED,
    );
    for program in crate::index::PROGRAMS {
        use crate::tour::Program::*;
        let a = Action::Tour(program);
        let center = l.center(a);
        let hovered = over == Some(a);
        let bg = if hovered { forest } else { slate };
        let fg = if hovered { PAPER } else { INK };
        let label = match program {
            Classic => "Classic",
            Encore => "Encore",
            Fields => "Fields",
        };
        let bounds = Rect::from_center_size(center, vec2(105., 35.) * u);
        p.rect_filled(bounds, 17. * u, bg);
        let cue = center - vec2(32., 0.) * u;
        p.add(Shape::convex_polygon(
            [vec2(-3., -5.2), vec2(5., 0.), vec2(-3., 5.2)]
                .map(|v| cue + v * u)
                .to_vec(),
            if hovered { GOLD } else { COPPER },
            Stroke::NONE,
        ));
        p.text(
            center + vec2(8., -0.5) * u,
            CENTER,
            label,
            font("bold", 15.2 * u),
            fg,
        );
    }
    let close = l.center(Action::CloseIndex);
    let close_box = Rect::from_center_size(close, vec2(48., 27.) * u);
    p.rect_stroke(close_box, 5. * u, line, StrokeKind::Inside);
    p.text(
        close,
        CENTER,
        "Esc",
        font("bold", 14. * u),
        color(Action::CloseIndex),
    );
    let filter = Action::FilterActions;
    let center = l.center(filter);
    let selected = idx.query.eq_ignore_ascii_case("interactive");
    let fg = if selected { PAPER } else { color(filter) };
    let bg = if selected { forest } else { slate };
    p.rect_filled(
        Rect::from_center_size(center, vec2(150., 31.) * u),
        15. * u,
        bg,
    );
    let label = if selected {
        "Clear filter".into()
    } else {
        format!("{} interactive", idx.interactive)
    };
    p.text(center, CENTER, label, font("bold", 14.7 * u), fg);
    let search = panel.input;
    p.rect_filled(search, 7. * u, Color::from_rgb(255, 254, 247));
    p.rect_stroke(
        search,
        7. * u,
        Stroke::new(1.3 * u, Color::from_rgb(115, 135, 110)),
        StrokeKind::Inside,
    );
    loupe(p, at(62., 122.), 1.1 * u, INK);
    let text = at(87., 122.);
    let caret = if idx.query.is_empty() {
        p.text(
            text + vec2(6., 0.) * u,
            LEFT,
            "Search by model or collection",
            font("sans", 17. * u),
            MUTED,
        );
        text
    } else {
        let box_rect = p.text(text, LEFT, &idx.query, font("sans", 18. * u), INK);
        if idx.composing() {
            p.line_segment(
                [box_rect.left_bottom(), box_rect.right_bottom()],
                Stroke::new(u.max(1.), COPPER),
            );
        }
        let clear = l.center(Action::ClearSearch);
        let stroke = Stroke::new(1.6 * u, color(Action::ClearSearch));
        for d in [-1., 1.] {
            let v = vec2(d * 5.3, 5.3) * u;
            p.line_segment([clear - v, clear + v], stroke);
        }
        box_rect.right_center() + vec2(2., 0.) * u
    };
    let h = vec2(0., 10.) * u;
    p.line_segment([caret - h, caret + h], Stroke::new(1.6 * u, COPPER));
    if panel.rows.is_empty() {
        p.text(
            at(450., 295.),
            CENTER,
            "No matches",
            font("book", 25. * u),
            INK,
        );
        p.text(
            at(450., 337.),
            CENTER,
            "Try a shorter name or press Delete to see every collection.",
            font("sans", 16. * u),
            MUTED,
        );
    }
    for &(i, rect) in &panel.rows {
        let entry = &idx.entries[i];
        let selected = i == idx.cursor;
        let hover = over == Some(Action::Pick(i));
        let (fg, digit, note) = if selected {
            p.rect_filled(rect, 6. * u, forest);
            (
                PAPER,
                Color::from_rgb(244, 189, 104),
                Color::from_rgb(198, 210, 190),
            )
        } else {
            if hover {
                p.rect_filled(rect, 6. * u, slate);
            }
            (INK, COPPER, MUTED)
        };
        let left = rect.left_center();
        let num = entry.model.map_or_else(
            || format!("{:02}", entry.tab + 1),
            |n| format!("{:02}", n + 1),
        );
        let size = if entry.model.is_some() { 17.4 } else { 19.6 };
        p.text(
            left + vec2(25., 0.) * u,
            CENTER,
            num,
            font("italic", 14.5 * u),
            digit,
        );
        let origin = left + vec2(54., 0.) * u;
        let right = rect.right_center() - vec2(36., 0.) * u;
        let bounds = p.text(
            right,
            Align2::RIGHT_CENTER,
            &entry.note,
            font("sans", 13.9 * u),
            note,
        );
        let mut label = p.layout_no_wrap(entry.label.clone(), font("book", size * u), fg);
        let available = bounds.left() - origin.x - 10. * u;
        if label.size().x > available {
            label = p.layout_no_wrap(
                entry.label.clone(),
                font("book", size * u * available / label.size().x),
                fg,
            );
        }
        p.galley(origin - vec2(0., label.size().y * 0.5), label, fg);
        arrow(
            p,
            rect.right_center() - vec2(17., 0.) * u,
            1.,
            u * 0.68,
            if hover && !selected { COPPER } else { note },
        );
    }
    p.line_segment([at(36., 502.), at(864., 502.)], line);
    let status = if idx.query.is_empty() {
        "Type to search".into()
    } else {
        format!(
            "{} {}",
            idx.entries.len(),
            if idx.entries.len() == 1 {
                "match"
            } else {
                "matches"
            }
        )
    };
    p.text(at(37., 534.), LEFT, status, font("bold", 15. * u), INK);
    p.text(
        at(177., 534.),
        LEFT,
        "Arrow keys to select     /     Enter to open",
        font("sans", 14.6 * u),
        MUTED,
    );
    if idx.pages() > 1 {
        for dir in [-1, 1] {
            let a = Action::Browse(dir);
            arrow(p, l.center(a), dir as f32, 0.84 * u, color(a));
        }
        p.text(
            at(800., 534.),
            CENTER,
            format!("{} / {}", idx.page() + 1, idx.pages()),
            font("bold", 14.7 * u),
            INK,
        );
    }
}
