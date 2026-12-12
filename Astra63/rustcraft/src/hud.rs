//! Pixel HUD at a fixed logical resolution. Cursor coordinates and hit boxes
//! live in this space too, independent of the window scale factor.
mod chart;
mod font;
mod hangul;
mod icons;
mod locale;
mod menus;
mod paint;
mod studio_panel;
#[cfg(test)]
mod tests;

use crate::block::Block;
use crate::studio::Studio;
pub use crate::world::LANDMARKS;
use crate::world::World;
pub use chart::discoveries;
use font::measure;
use glam::Vec3;
use icons::{Icons, MOON, SUN, WING, symbol};
pub use locale::site_name;
use paint::{Ink, Rect, Surface, rgb};

pub const WIDTH: u32 = 720;
pub const HEIGHT: u32 = 405;
pub const PALETTE_COLS: usize = 8;
const CX: i32 = WIDTH as i32 / 2;
const CY: i32 = HEIGHT as i32 / 2;

const DECK: Ink = rgb(0x11252d);
const SHADE: Ink = rgb(0x050e19);
const PAPER: Ink = rgb(0xfff5dc);
const GOLD: Ink = rgb(0xffc66c);
const MINT: Ink = rgb(0x84e4cc);
const MUTED: Ink = rgb(0xb3c8c9);

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mode {
    Play,
    Hidden,
    Pause,
    Help,
    Palette,
    Chart,
    Studio,
}

impl Mode {
    /// Stable codes for the aspect-ratio adjustments in post.wgsl.
    pub const fn layout_id(self) -> u32 {
        match self {
            Self::Studio => 1,
            Self::Play => 2,
            _ => 0,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Action {
    Resume,
    Save,
    ReturnToStart,
    Help,
    SaveAndQuit,
    Pick(usize),
    Back,
}

pub struct HudState<'a> {
    pub hotbar: &'a [Block],
    pub selected: usize,
    /// Local solar time in hours, e.g. 13.5 for 13:30.
    pub clock: f32,
    pub mode: Mode,
    pub flying: bool,
    pub palette: &'a [Block],
    pub cursor: Option<[f32; 2]>,
    pub focus: Option<usize>,
    pub notice: &'a str,
}

pub fn hit_test(state: &HudState<'_>) -> Option<Action> {
    menus::hit_test(state, state.cursor?)
}

pub fn label(block: Block) -> &'static str {
    use Block::*;
    match block {
        Air => "Air",
        Grass => "Meadow grass",
        Dirt => "Soil",
        Stone => "Stone",
        Sand => "Beach sand",
        Sandstone => "Sandstone",
        Slate => "Slate",
        Gravel => "Gravel",
        Snow => "Snow",
        Log => "Timber",
        Planks => "Teak planks",
        DarkWood => "Dark wood",
        Leaves => "Leaves",
        Pine => "Pine needles",
        Blossom => "Blossom",
        Moss => "Moss",
        Clay => "Clay",
        Brick => "Brick",
        Limestone => "Limestone",
        Coral => "Coral plaster",
        Roof => "Teal shingles",
        Copper => "Aged copper",
        Brass => "Brass",
        Lantern => "Sea lantern",
        Crystal => "Tide crystal",
        Basalt => "Basalt",
        Fern => "Fern",
        Tuft => "Wild grass",
        Flower => "Daisy",
        Poppy => "Poppy",
        Reed => "Reeds",
        Kelp => "Kelp",
        Water | Flow1 | Flow2 | Flow3 | Flow4 | Flow5 | Flow6 | Flow7 | Falling => "Water",
    }
}

pub struct Hud {
    surface: Surface,
    icons: Icons,
    chart: Option<chart::Chart>,
    studio: Studio,
}

impl Hud {
    pub fn new() -> Self {
        Self {
            surface: Surface::new(),
            icons: Icons::new(),
            chart: None,
            studio: Studio::default(),
        }
    }

    pub fn set_korean(&mut self, enabled: bool) {
        self.surface.korean = enabled;
    }

    pub fn set_studio(&mut self, studio: Studio) {
        self.studio = studio;
    }

    /// Survey the current save once each time the paused map opens. Reopening
    /// includes construction, excavated shorelines and new water channels.
    pub fn prepare_chart(&mut self, world: &World, feet: Vec3, yaw: f32, discovered: u32) {
        self.chart = Some(chart::Chart::survey(world, feet, yaw, discovered));
    }

    /// RGBA8 sRGB with premultiplied alpha, top row first.
    pub fn draw(&mut self, state: &HudState<'_>) -> &[u8] {
        let s = &mut self.surface;
        let transparent = matches!(state.mode, Mode::Play | Mode::Hidden | Mode::Studio);
        s.clear(if transparent {
            SHADE.alpha(0)
        } else {
            SHADE.alpha(156)
        });
        let mut notice_right = WIDTH as i32;
        match state.mode {
            Mode::Hidden => return s.bytes(),
            Mode::Play => {
                notice_right = status(s, state) - 6;
                reticle(s);
                hotbar(s, &self.icons, state);
            }
            Mode::Palette => menus::palette(s, &self.icons, state),
            Mode::Pause => menus::pause(s, state),
            Mode::Help => menus::help(s, state),
            Mode::Chart => chart::draw(s, state, self.chart.as_ref()),
            Mode::Studio => studio_panel::draw(s, state, self.studio),
        }
        if !state.notice.is_empty() && state.mode != Mode::Studio {
            let message = s.tr(state.notice);
            let w = measure(message) + 24;
            let y = if state.mode == Mode::Chart { 5 } else { 13 };
            let x = (CX - w / 2).min(notice_right - w);
            let r = Rect::new(x, y, w, 19);
            s.panel(r, 3, DECK.alpha(243));
            s.text_center(x + w / 2, r.y + 6, message, MINT);
        }
        s.bytes()
    }
}

/// Return the left edge of the localized shortcut strip for notice placement.
fn status(s: &mut Surface, state: &HudState<'_>) -> i32 {
    let minutes = (state.clock.rem_euclid(24.) * 60.) as u32 % 1440;
    let time = format!("{:02}:{:02}", minutes / 60, minutes % 60);
    let day = (360..1110).contains(&minutes);
    let flight = s.tr("Flight");
    s.panel(
        Rect::new(
            13,
            13,
            if state.flying {
                89 + measure(flight)
            } else {
                59
            },
            21,
        ),
        3,
        DECK.alpha(211),
    );
    if day {
        symbol(s, 19, 17, SUN, GOLD);
    } else {
        symbol(s, 19, 18, MOON, PAPER);
    }
    s.text(39, 20, &time, PAPER);
    if state.flying {
        s.fill(Rect::new(71, 18, 1, 11), MUTED.alpha(83));
        symbol(s, 78, 20, WING, MINT);
        s.text(95, 20, flight, MINT);
    }
    let second = 4 + 18 + measure(s.tr("Blocks")) + 9;
    let third = second + 18 + measure(s.tr("Map")) + 9;
    let fourth = third + 18 + measure(s.tr("Controls")) + 9;
    let width = fourth + 18 + 14 + 7;
    let left = WIDTH as i32 - 13 - width;
    s.panel(Rect::new(left, 13, width, 21), 3, DECK.alpha(211));
    for (offset, key, title) in [
        (4, "E", "Blocks"),
        (second, "M", "Map"),
        (third, "H", "Controls"),
        (fourth, "G", ""),
    ] {
        let x = left + offset;
        s.panel(Rect::new(x, 17, 13, 13), 2, MINT);
        s.text(x + 4, 20, key, DECK);
        if key == "G" {
            symbol(s, x + 18, 18, studio_panel::CAMERA, PAPER);
        } else {
            s.text(x + 18, 20, s.tr(title), PAPER);
        }
    }
    left
}

fn reticle(s: &mut Surface) {
    for (dx, dy) in [(0, 1), (0, -1), (1, 0), (-1, 0)] {
        for i in 1..=5 {
            for d in -1..=1 {
                s.dot(CX + dx * i + dy * d, CY + dy * i + dx * d, SHADE.alpha(113));
            }
        }
        for i in 2..=4 {
            s.dot(CX + dx * i, CY + dy * i, PAPER);
        }
    }
}

fn hotbar(s: &mut Surface, icons: &Icons, state: &HudState<'_>) {
    const STEP: i32 = 31;
    let width = STEP * state.hotbar.len() as i32;
    let left = CX - width / 2;
    let y = HEIGHT as i32 - 46;
    s.panel(
        Rect::new(left - 3, y - 2, width + 5, 37),
        4,
        SHADE.alpha(128),
    );
    s.panel(
        Rect::new(left - 3, y - 3, width + 5, 36),
        4,
        DECK.alpha(206),
    );
    for (i, &block) in state.hotbar.iter().enumerate() {
        let x = left + i as i32 * STEP;
        let selected = i == state.selected;
        let slot = Rect::new(x, y, STEP - 1, 30);
        if selected {
            s.panel(slot.inset(-1), 3, GOLD);
            s.panel(slot.inset(1), 2, rgb(0x394744));
        } else {
            s.panel(slot, 2, SHADE.alpha(83));
        }
        icons.draw(s, x + 16, y + 15, block, false);
        if let Some(rows) = DIGITS.get(i) {
            for (v, &row) in rows.iter().enumerate() {
                for u in 0..3 {
                    if (row >> (2 - u)) & 1 != 0 {
                        s.dot(
                            x + 3 + u,
                            y + 3 + v as i32,
                            if selected { GOLD } else { MUTED },
                        );
                    }
                }
            }
        }
    }
    if let Some(&block) = state.hotbar.get(state.selected) {
        let name = s.tr(label(block));
        let width = measure(name) + 18;
        let extra = i32::from(s.korean) * 3;
        s.panel(
            Rect::new(CX - width / 2, y - 24 - extra, width, 17 + extra),
            3,
            DECK.alpha(218),
        );
        s.text_center(CX, y - 19 - extra / 2, name, PAPER);
    }
}

const DIGITS: [[u8; 5]; 9] = [
    [2, 6, 2, 2, 7],
    [6, 1, 2, 4, 7],
    [6, 1, 2, 1, 6],
    [5, 5, 7, 1, 1],
    [7, 4, 6, 1, 6],
    [3, 4, 7, 5, 7],
    [7, 1, 2, 2, 2],
    [7, 5, 7, 5, 7],
    [7, 5, 7, 1, 6],
];
