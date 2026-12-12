//! Live photographic preview. Controls never dim the viewfinder. Drawing
//! and hit testing share the same logical tracks and button rectangles.
use super::*;

const FRAME: Rect = Rect::new(WIDTH as i32 - 238, 19, 224, 367);
const BACK: Rect = Rect::new(FRAME.x + FRAME.w - 72, FRAME.y + 6, 60, 17);
const RESET: Rect = Rect::new(FRAME.x + 14, FRAME.y + 331, 75, 23);
const LEFT: i32 = FRAME.x + 16;
const SPAN: i32 = FRAME.w - 32;
const ROW_STEP: i32 = 30;
const TRACK_Y: i32 = 21;
const ITEMS: [&str; Studio::ROWS] = [
    "Time of day",
    "Wind & waves",
    "Water clarity",
    "Cloud cover",
    "Mist density",
    "Exposure",
    "Field of view",
    "Rain intensity",
];

fn row(i: usize) -> Rect {
    Rect::new(
        FRAME.x + 7,
        FRAME.y + 58 + i as i32 * ROW_STEP,
        FRAME.w - 14,
        ROW_STEP - 1,
    )
}

fn preset_button(i: usize) -> Rect {
    Rect::new(FRAME.x + 12 + i as i32 * 34, BACK.y, 31, BACK.h)
}

pub(super) fn back(cursor: [f32; 2]) -> bool {
    BACK.contains(cursor)
}

impl Studio {
    /// Only a slider track captures the pointer. Presets, reset and row
    /// labels respond to a single click.
    pub fn press(&mut self, cursor: [f32; 2]) -> bool {
        if let Some(i) = (0..Self::PRESETS.len()).find(|&i| preset_button(i).contains(cursor)) {
            *self = self.preset(i);
            return false;
        }
        if RESET.contains(cursor) {
            self.reset();
            return false;
        }
        if let Some(i) = (0..Self::ROWS).find(|&i| row(i).contains(cursor)) {
            self.selected = i;
            if cursor[1] >= (row(i).y + TRACK_Y - 6) as f32 {
                self.drag(cursor);
                return true;
            }
        }
        false
    }

    /// A captured drag always belongs to the original row, including when
    /// a fast gesture crosses another track or reaches the panel edge.
    pub fn drag(&mut self, cursor: [f32; 2]) {
        self.seek((cursor[0] - LEFT as f32) / SPAN as f32);
    }
}

pub(super) fn draw(s: &mut Surface, state: &HudState<'_>, studio: Studio) {
    let r = FRAME;
    let hover = |rect: Rect| state.cursor.is_some_and(|p| rect.contains(p));
    s.panel(
        Rect::new(r.x - 2, r.y + 3, r.w + 4, r.h + 2),
        7,
        SHADE.alpha(127),
    );
    s.panel(r, 5, rgb(0x607a78));
    s.panel(r.inset(1), 4, DECK);
    let preset_hint = presets(s, studio, state.cursor);
    s.text_scaled(r.x + 14, r.y + 29, s.tr("Light & water"), 2, PAPER);
    s.panel(BACK, 3, if hover(BACK) { MINT } else { rgb(0x29444e) });
    let ink = if hover(BACK) { DECK } else { PAPER };
    s.text(BACK.x + 6, BACK.y + 5, "G / Esc", ink);
    for i in 0..7 {
        s.dot(BACK.x + 47 + i, BACK.y + 5 + i, ink);
        s.dot(BACK.x + 53 - i, BACK.y + 5 + i, ink);
    }
    for dy in [54, 299] {
        s.fill(Rect::new(LEFT, r.y + dy, SPAN, 1), rgb(0x35505a));
    }
    for (i, &name) in ITEMS.iter().enumerate() {
        slider(s, studio, i, name, hover(row(i)));
    }

    let (hint, color) = if !state.notice.is_empty() {
        (s.tr(state.notice), MINT)
    } else if let Some((label, ink)) = preset_hint {
        (s.tr(label), ink)
    } else {
        (s.tr("Drag a slider or use arrow keys"), MUTED)
    };
    let (first, second) = font::balanced_lines(hint, SPAN);
    let center = r.x + r.w / 2;
    if second.is_empty() {
        s.text_center(center, r.y + 311, first, color);
    } else {
        s.text_center(center, r.y + 305, first, color);
        s.text_center(center, r.y + 319, second, color);
    }
    s.panel(RESET, 3, if hover(RESET) { MINT } else { rgb(0x29444e) });
    s.text(
        RESET.x + 10,
        RESET.y + 8,
        "R",
        if hover(RESET) { DECK } else { MINT },
    );
    s.text(
        RESET.x + 25,
        RESET.y + 8,
        s.tr("Reset"),
        if hover(RESET) { DECK } else { PAPER },
    );
    let caption = s.tr("Clean shot");
    let x = LEFT + SPAN - measure(caption);
    s.text(x - 27, RESET.y + 8, "F12", GOLD);
    s.text(x, RESET.y + 8, caption, PAPER);
}

fn presets(
    s: &mut Surface,
    studio: Studio,
    cursor: Option<[f32; 2]>,
) -> Option<(&'static str, Ink)> {
    let icons = [
        ("1", SUN, GOLD),
        ("2", SUNSET, rgb(0xff9971)),
        ("3", RAIN, rgb(0x82d9ff)),
        ("4", MOON, rgb(0xc4c7ff)),
    ];
    let mut hovered = None;
    let mut selected = None;
    for (i, (key, icon, tint)) in icons.into_iter().enumerate() {
        let r = preset_button(i);
        let hover = cursor.is_some_and(|p| r.contains(p));
        let active = studio == studio.preset(i);
        if hover {
            hovered = Some((Studio::PRESETS[i], MINT));
        }
        if active {
            selected = Some((Studio::PRESETS[i], GOLD));
        }
        let ink = if hover {
            MINT
        } else if active {
            GOLD
        } else {
            PAPER
        };
        if active || hover {
            s.panel(r, 3, ink);
            s.panel(r.inset(1), 2, rgb(0x1c343d));
        } else {
            s.panel(r, 3, rgb(0x29444e));
        }
        s.text(r.x + 5, r.y + 5, key, ink);
        symbol(s, r.x + 14, r.y + (r.h - icon.len() as i32) / 2, icon, tint);
    }
    hovered.or(selected)
}

fn slider(s: &mut Surface, studio: Studio, i: usize, name: &str, hover: bool) {
    let r = row(i);
    let selected = studio.selected == i;
    let ink = if selected {
        GOLD
    } else if hover {
        MINT
    } else {
        PAPER
    };
    if selected || hover {
        s.panel(
            r,
            3,
            if selected {
                rgb(0x2a444a)
            } else {
                rgb(0x203842)
            },
        );
    }
    let amount = studio.value(i);
    let icon = match i {
        0 if !(0.25..0.775).contains(&amount) => MOON,
        0 => SUN,
        1 => WIND,
        2 => DROP,
        3 => CLOUD,
        4 => MIST,
        5 => EXPOSURE,
        6 => LENS,
        _ => RAIN,
    };
    symbol(s, LEFT, r.y + 2, icon, if selected { GOLD } else { MINT });
    s.text(LEFT + 21, r.y + 4, s.tr(name), ink);
    let value = match i {
        0 => {
            let minutes = (amount * 1440. + 0.0001) as u32;
            format!("{:02}:{:02}", minutes / 60, minutes % 60)
        }
        6 => format!("{amount:.0}°"),
        _ => format!("{:.0}%", amount * 100.),
    };
    s.text(LEFT + SPAN - measure(&value), r.y + 4, &value, ink);
    let y = r.y + TRACK_Y;
    let x = LEFT + (studio.position(i) * SPAN as f32).round() as i32;
    let neutral = LEFT + (Studio::default().position(i) * SPAN as f32).round() as i32;
    s.fill(Rect::new(LEFT - 1, y - 2, SPAN + 3, 5), SHADE);
    if i == 0 {
        for dx in 0..=SPAN {
            s.fill(Rect::new(LEFT + dx, y - 1, 1, 3), daylight(dx));
        }
    } else {
        s.fill(Rect::new(LEFT, y - 1, SPAN + 1, 3), rgb(0x39545c));
        let fill = if selected {
            GOLD
        } else if hover {
            MINT
        } else {
            rgb(0x5dbba9)
        };
        s.fill(Rect::new(LEFT, y - 1, x - LEFT + 1, 3), fill);
    }
    s.fill(Rect::new(neutral, y - 3, 1, 7), PAPER.alpha(146));
    s.panel(Rect::new(x - 4, y - 5, 9, 11), 2, SHADE);
    s.panel(Rect::new(x - 3, y - 4, 7, 9), 2, ink);
    s.fill(Rect::new(x, y - 2, 1, 5), DECK);
}

fn daylight(x: i32) -> Ink {
    // A stepped clock strip shows the two twilight windows at a glance.
    const RAMP: [Ink; 13] = [
        rgb(0x364878),
        rgb(0x404d84),
        rgb(0x626293),
        rgb(0xfa9868),
        rgb(0xffdd90),
        rgb(0x92dce2),
        rgb(0x62c8e6),
        rgb(0x8dd5da),
        rgb(0xffcf75),
        rgb(0xf18069),
        rgb(0x815b91),
        rgb(0x44497b),
        rgb(0x364878),
    ];
    let t = (x / 3) * 36;
    let index = (t / SPAN).min(11) as usize;
    let mix = t - index as i32 * SPAN;
    let mut out = RAMP[index];
    for k in 0..3 {
        let a = i32::from(out.0[k]);
        let b = i32::from(RAMP[index + 1].0[k]);
        out.0[k] = (a + (b - a) * mix / SPAN) as u8;
    }
    out
}

pub(super) const CAMERA: &[&str] = &[
    "     ####     ",
    "    ######    ",
    "##############",
    "#     ##   # #",
    "#    #  #    #",
    "#   #    #   #",
    "#   #    #   #",
    "#    #  #    #",
    "#     ##     #",
    "##############",
];
const WIND: &[&str] = &[
    "     ##      ",
    "    #  #     ",
    "       #     ",
    " ######   ## ",
    "         #  #",
    "            #",
    "############ ",
    "             ",
    "   #######   ",
    "          #  ",
    "       #  #  ",
    "        ##   ",
];
const SUNSET: &[&str] = &[
    "      *      ",
    "  *       *  ",
    "   *     *   ",
    "     ###     ",
    "    #####    ",
    "*  #######  *",
    "   #######   ",
    "             ",
    "~~~~  *** ~~~",
    "             ",
    "  ~~  ##  ~~ ",
];
const DROP: &[&str] = &[
    "      #      ",
    "     ###     ",
    "     # #     ",
    "    #   #    ",
    "   #     #   ",
    "  #       #  ",
    "  #       #  ",
    "  #  #    #  ",
    "  #   ##  #  ",
    "   #     #   ",
    "    #####    ",
];
const CLOUD: &[&str] = &[
    "             ",
    "     ####    ",
    "    #    #   ",
    "   #      #  ",
    "  ##      ## ",
    " #          #",
    "#           #",
    "#           #",
    " #         # ",
    "  #########  ",
];
const MIST: &[&str] = &[
    "             ",
    "   #######   ",
    "             ",
    " ####  ######",
    "             ",
    "##########   ",
    "             ",
    "   ####  ####",
    "             ",
    " #######     ",
];
const EXPOSURE: &[&str] = &[
    "    #####    ",
    "   #  ####   ",
    "  #   #####  ",
    " #    ###### ",
    " #    ###### ",
    " #    ###### ",
    " #    ###### ",
    " #    ###### ",
    "  #   #####  ",
    "   #  ####   ",
    "    #####    ",
];
const LENS: &[&str] = &[
    "####     ####",
    "#           #",
    "#           #",
    "             ",
    "      #      ",
    "    #####    ",
    "      #      ",
    "             ",
    "#           #",
    "#           #",
    "####     ####",
];
const RAIN: &[&str] = &[
    "     ###     ",
    "    #   #    ",
    "  ##     ##  ",
    " #         # ",
    "#           #",
    "#           #",
    " ########### ",
    "             ",
    "   #   #   # ",
    "  #   #   #  ",
    " #   #   #   ",
];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn numbered_presets_fit_the_header_and_bilingual_hint() {
        let mut s = Surface::new();
        for (i, name) in Studio::PRESETS.into_iter().enumerate() {
            let r = preset_button(i);
            assert!(r.x + r.w < BACK.x && r.y + r.h < FRAME.y + 26);
            let center = [(r.x + r.w / 2) as f32, (r.y + r.h / 2) as f32];
            let mut studio = Studio::default();
            assert_eq!(presets(&mut s, studio, Some(center)).unwrap().0, name);
            assert!(!studio.press(center));
            assert_eq!(presets(&mut s, studio, None).unwrap().0, name);
            s.korean = true;
            assert_ne!(s.tr(name), name);
            assert!(measure(name).max(measure(s.tr(name))) <= SPAN);
        }
    }

    #[test]
    fn only_tracks_capture_pointer_and_drag_stays_on_initial_row() {
        let mut studio = Studio::default();
        assert!(!studio.press([300., 140.]));
        assert_eq!(studio, Studio::default());
        let middle = (LEFT + SPAN / 2) as f32;
        let y = row(2).y as f32;
        assert!(!studio.press([middle, y + 8.]));
        assert_eq!(studio.selected, 2);
        assert_eq!(studio.clarity, 1.);
        assert!(studio.press([middle, y + TRACK_Y as f32]));
        assert_eq!(studio.clarity, 1.25);
        studio.drag([1., y - ROW_STEP as f32]);
        assert_eq!(studio.clarity, 0.5);
        studio.drag([WIDTH as f32, y + ROW_STEP as f32]);
        assert_eq!(studio.clarity, 2.);
        studio.drag([f32::NAN, y]);
        assert_eq!(studio.clarity, 2.);
        assert_eq!(studio.wind, 1.);
        assert_eq!(studio.clouds, 1.);
        assert!(!studio.press([RESET.x as f32 + 10., RESET.y as f32 + 10.]));
        assert_eq!(studio, Studio::default());
    }

    #[test]
    fn eighth_track_controls_rain_without_moving_the_lens() {
        let mut studio = Studio::default();
        assert!(studio.press([594., 308.]));
        assert_eq!((studio.selected, studio.rain), (7, 0.5));
        studio.drag([690., 275.]);
        assert_eq!((studio.rain, studio.fov), (1., 65.));
        studio.adjust(-1);
        assert_eq!(studio.rain, 0.95);
        studio.reset();
        assert_eq!(studio.rain, 0.);
    }
}
