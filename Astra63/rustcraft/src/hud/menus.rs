use super::icons::BEACON;
use super::*;

const PAUSE: Rect = Rect::centered(216, 224);
const HELP: Rect = Rect::centered(430, 334);
const PALETTE: Rect = Rect::centered(352, 258);
const GRID: i32 = 40;
const BUTTONS: [(Action, &str, &str); 5] = [
    (Action::Resume, "Resume", "Esc"),
    (Action::Save, "Save world", "F5"),
    (Action::ReturnToStart, "Return to start", "R"),
    (Action::Help, "Controls", "H"),
    (Action::SaveAndQuit, "Save & quit", ""),
];

fn button(i: usize) -> Rect {
    Rect::new(PAUSE.x + 16, PAUSE.y + 58 + i as i32 * 31, PAUSE.w - 32, 26)
}

fn swatch(i: usize) -> Rect {
    let x = (i % PALETTE_COLS) as i32 * GRID;
    let y = (i / PALETTE_COLS) as i32 * GRID;
    Rect::new(PALETTE.x + 17 + x, PALETTE.y + 56 + y, GRID - 2, GRID - 2)
}

fn back(r: Rect) -> Rect {
    Rect::new(r.x + r.w - 75, r.y + 16, 58, 20)
}

pub(super) fn hit_test(state: &HudState<'_>, cursor: [f32; 2]) -> Option<Action> {
    match state.mode {
        Mode::Pause => BUTTONS
            .iter()
            .enumerate()
            .find(|(i, _)| button(*i).contains(cursor))
            .map(|(_, entry)| entry.0),
        Mode::Help if back(HELP).contains(cursor) => Some(Action::Back),
        Mode::Palette if back(PALETTE).contains(cursor) => Some(Action::Back),
        Mode::Chart if back(chart::FRAME).contains(cursor) => Some(Action::Back),
        Mode::Studio if studio_panel::back(cursor) => Some(Action::Back),
        Mode::Palette => (0..state.palette.len())
            .find(|&i| swatch(i).contains(cursor))
            .map(Action::Pick),
        _ => None,
    }
}

pub(super) fn header(s: &mut Surface, state: &HudState<'_>, r: Rect, title: &str) {
    s.panel(
        Rect::new(r.x - 2, r.y + 2, r.w + 4, r.h + 3),
        7,
        SHADE.alpha(112),
    );
    s.panel(r, 5, rgb(0x607a78));
    s.panel(r.inset(1), 4, DECK);
    s.fill(Rect::new(r.x + 16, r.y + 46, r.w - 32, 1), rgb(0x35505a));
    symbol(s, r.x + 17, r.y + 15, BEACON, GOLD);
    s.text(
        r.x + 52,
        r.y + if s.korean { 8 } else { 12 },
        "TIDEGLASS ISLANDS",
        GOLD,
    );
    s.text_scaled(
        r.x + 52,
        r.y + if s.korean { 22 } else { 23 },
        s.tr(title),
        2,
        PAPER,
    );
    let language = if s.korean {
        "L  English"
    } else {
        "L  한국어"
    };
    if state.mode != Mode::Pause {
        let b = back(r);
        let hover = super::hit_test(state) == Some(Action::Back);
        s.text(b.x - 12 - measure(language), b.y + 6, language, MUTED);
        s.panel(b, 3, if hover { MINT } else { rgb(0x29444e) });
        s.text(b.x + 6, b.y + 6, "Esc", if hover { DECK } else { MINT });
        s.text(
            b.x + 29,
            b.y + 6,
            s.tr("Back"),
            if hover { DECK } else { PAPER },
        );
    } else {
        s.text(
            r.x + r.w - 10 - measure(language),
            r.y + if s.korean { 8 } else { 12 },
            language,
            MUTED,
        );
    }
}

pub(super) fn pause(s: &mut Surface, state: &HudState<'_>) {
    header(s, state, PAUSE, "Paused");
    let active =
        super::hit_test(state).or_else(|| state.focus.and_then(|i| BUTTONS.get(i).map(|b| b.0)));
    for (i, &(action, title, key)) in BUTTONS.iter().enumerate() {
        let r = button(i);
        let selected = active == Some(action);
        let fill = if selected { GOLD } else { rgb(0x253f49) };
        let text = if selected {
            DECK
        } else if i == 0 {
            MINT
        } else {
            PAPER
        };
        s.panel(r, 3, fill);
        s.text(r.x + 11, r.y + 9, s.tr(title), text);
        s.text(
            r.x + r.w - 11 - measure(key),
            r.y + 9,
            key,
            if selected { DECK } else { MUTED },
        );
    }
}

pub(super) fn palette(s: &mut Surface, icons: &Icons, state: &HudState<'_>) {
    header(s, state, PALETTE, "Block palette");
    let held = state.hotbar.get(state.selected);
    let focus = match super::hit_test(state) {
        Some(Action::Pick(i)) => Some(i),
        _ => state.focus,
    };
    for (i, &block) in state.palette.iter().enumerate() {
        let r = swatch(i);
        let selected = held == Some(&block);
        let hovered = focus == Some(i);
        if selected || hovered {
            s.panel(r, 3, if hovered { MINT } else { GOLD });
            s.panel(
                r.inset(2),
                2,
                if hovered {
                    rgb(0x305355)
                } else {
                    rgb(0x444641)
                },
            );
        } else {
            s.panel(r, 3, rgb(0x1d3640));
        }
        icons.draw(s, r.x + r.w / 2, r.y + r.h / 2 - 1, block, true);
    }
    let name = focus.and_then(|i| state.palette.get(i)).or(held);
    let y = PALETTE.y + PALETTE.h - 24;
    if let Some(block) = name {
        s.text(
            PALETTE.x + 18,
            y,
            s.tr(label(*block)),
            if focus.is_some() { MINT } else { GOLD },
        );
    }
    let slot = if s.korean {
        format!("{}번 칸", state.selected + 1)
    } else {
        format!("Slot {}", state.selected + 1)
    };
    s.text(PALETTE.x + PALETTE.w - 135, y, &slot, PAPER);
    s.text(PALETTE.x + PALETTE.w - 92, y, s.tr("1-9 to switch"), MUTED);
}

pub(super) fn help(s: &mut Surface, state: &HudState<'_>) {
    header(s, state, HELP, "Controls");
    let title_end = HELP.x + 52 + 2 * measure(s.tr("Controls"));
    keycap(s, title_end + 26, HELP.y + 30, "H");
    let (x, y) = (HELP.x + 18, HELP.y + 58);
    group(
        s,
        x,
        y,
        "MOVEMENT",
        &[
            ("Move", "W A S D"),
            ("Look", "Mouse"),
            ("Sprint", "Shift"),
            ("Jump / rise", "Space"),
            ("Sneak / descend", "Ctrl"),
            ("Toggle flight", "F"),
        ],
    );
    group(
        s,
        x,
        y + 122,
        "BUILDING",
        &[
            ("Mine", "Left click"),
            ("Place", "Right click"),
            ("Pick block", "Middle click"),
            ("Select slot", "Wheel / 1-9"),
            ("Block palette", "E"),
            ("Undo", "Ctrl+Z"),
            ("Redo", "Ctrl+Y"),
        ],
    );
    group(
        s,
        x + 210,
        y,
        "WORLD",
        &[
            ("Return to start", "R"),
            ("Change time", "T"),
            ("Freeze sun", "P"),
            ("Save world", "F5"),
            ("Reload save", "F9"),
            ("Pause", "Esc"),
        ],
    );
    group(
        s,
        x + 210,
        y + 122,
        "DISPLAY & SOUND",
        &[
            ("Sea chart", "M"),
            ("Light & water", "G"),
            ("Show / hide HUD", "F1"),
            ("Render scale", "F6"),
            ("Sound", "V"),
            ("Fullscreen", "F11"),
            ("Screenshot", "F12"),
        ],
    );
    s.fill(Rect::new(x, HELP.y + 308, HELP.w - 36, 1), rgb(0x35505a));
    s.text_center(
        CX,
        HELP.y + 318,
        s.tr("To remove a water source, select Water before mining."),
        MINT,
    );
}

fn group(s: &mut Surface, x: i32, y: i32, name: &str, rows: &[(&str, &str)]) {
    s.text(x, y, s.tr(name), MINT);
    for (i, &(title, key)) in rows.iter().enumerate() {
        let title = s.tr(title);
        let key = s.tr(key);
        let cy = y + 20 + i as i32 * 16;
        s.text(x, cy - 3, title, PAPER);
        keycap(s, x + 184, cy, key);
    }
}

fn keycap(s: &mut Surface, right: i32, cy: i32, key: &str) {
    let w = (measure(key) + 10).max(17);
    let cap = Rect::new(right - w, cy - 6, w, if s.korean { 14 } else { 13 });
    s.panel(cap, 2, rgb(0x2b464e));
    s.text_center(cap.x + cap.w / 2, cy - 3, key, PAPER);
}
