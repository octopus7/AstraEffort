use super::paint::{Ink, Surface, rgb};
use super::{GOLD, MINT, PAPER, SHADE};
use crate::art::{self, TILE};
use crate::block::Block;

pub(super) struct Icons {
    small: Vec<Icon>,
    large: Vec<Icon>,
}

impl Icons {
    pub fn new() -> Self {
        let generate = |size| Block::ALL.iter().map(|&b| Icon::new(b, size)).collect();
        Self {
            small: generate(20),
            large: generate(28),
        }
    }

    pub fn draw(&self, s: &mut Surface, cx: i32, cy: i32, block: Block, large: bool) {
        let icons = if large { &self.large } else { &self.small };
        let icon = &icons[block as usize];
        for &(u, v, _) in &icon.pixels {
            s.dot(cx + u, cy + v + 2, SHADE.alpha(145));
        }
        for &(u, v, ink) in &icon.pixels {
            s.dot(cx + u, cy + v, ink);
        }
    }
}

/// Downsample the real block textures onto a 2:1 isometric miniature. Caching
/// the result also keeps the HUD independent of world lighting and time.
struct Icon {
    pixels: Vec<(i32, i32, Ink)>,
}

impl Icon {
    fn new(block: Block, size: i32) -> Self {
        let mut pixels = Vec::new();
        let side = art::tile(block, 4);
        let cap = art::tile(block, 2);
        for y in 0..size {
            for x in 0..size {
                let mut total = [0.; 3];
                let mut samples = 0;
                for i in 0..4 {
                    for j in 0..4 {
                        let u = (x as f32 + (i as f32 + 0.5) / 4.) / size as f32;
                        let v = (y as f32 + (j as f32 + 0.5) / 4.) / size as f32;
                        let (face, a, b, shade) = if block.is_plant() {
                            (&side, u, v, [1.11, 1.09, 1.07])
                        } else {
                            let dx = (u - 0.5) * 2.;
                            let top = dx.abs() * 0.25;
                            if v < top || v >= 1. - top {
                                continue;
                            }
                            if v < 0.5 - top {
                                (
                                    &cap,
                                    v * 2. + dx * 0.5,
                                    v * 2. - dx * 0.5,
                                    [1.19, 1.16, 1.11],
                                )
                            } else {
                                let light = if dx < 0. {
                                    [1.01, 0.99, 0.96]
                                } else {
                                    [0.74, 0.78, 0.86]
                                };
                                (&side, dx.rem_euclid(1.), (v - 0.5 + top) * 2., light)
                            }
                        };
                        let coord = |v: f32| ((v * TILE as f32) as usize).min(TILE as usize - 1);
                        let idx = (coord(a) + coord(b) * TILE as usize) * 4;
                        if face[idx + 3] == 0 {
                            continue;
                        }
                        for k in 0..3 {
                            total[k] += face[idx + k] as f32 * shade[k];
                        }
                        samples += 1;
                    }
                }
                if samples < if block.is_plant() { 3 } else { 6 } {
                    continue;
                }
                let [r, g, b] = total.map(|c| (c / samples as f32).round() as u8);
                pixels.push((x - size / 2, y - size / 2, Ink([r, g, b, 255])));
            }
        }
        Self { pixels }
    }
}

pub(super) fn symbol(s: &mut Surface, x: i32, y: i32, rows: &[&str], color: Ink) {
    for (v, row) in rows.iter().enumerate() {
        for (u, b) in row.bytes().enumerate() {
            let ink = match b {
                b'#' => color,
                b'+' => PAPER,
                b'~' => MINT,
                b'*' => GOLD,
                b':' => rgb(0xe87954),
                b'.' => rgb(0x3b7376),
                _ => continue,
            };
            s.dot(x + u as i32, y + v as i32, ink);
        }
    }
}

pub(super) const SUN: &[&str] = &[
    "      #      ",
    "  #   #   #  ",
    "   #     #   ",
    "     ###     ",
    "    #####    ",
    "   ##++###   ",
    "## ##+#### ##",
    "   #######   ",
    "    #####    ",
    "     ###     ",
    "   #     #   ",
    "  #   #   #  ",
    "      #      ",
];
pub(super) const MOON: &[&str] = &[
    "     ####    ",
    "   ####      ",
    "  ####    *  ",
    " ####    *** ",
    " ###      *  ",
    " ###         ",
    " ####       #",
    " #####     ##",
    "  ########## ",
    "   ########  ",
    "     ####    ",
];
pub(super) const WING: &[&str] = &[
    "     ########",
    "   ########  ",
    "  ##         ",
    " ## #######  ",
    " ## #####    ",
    " #           ",
    "## ###       ",
    "#  #         ",
];
pub(super) const BEACON: &[&str] = &[
    "            *            ",
    "           ***           ",
    "          :::::          ",
    "         :::::::         ",
    "        .........        ",
    "          +***+          ",
    "  *** **  +***+  ** ***  ",
    "          +***+          ",
    "        .........        ",
    "         .......         ",
    "          +++++          ",
    "          +++++          ",
    "          :::::          ",
    "         :::::::         ",
    "         :::::::         ",
    "         +++++++         ",
    "         +++..++         ",
    "        ++++..+++        ",
    "     .  :::::::::  .     ",
    "   .~~~.:::::::::.~~~.   ",
    " ~~~   ~~~.....~~~   ~~~ ",
    "          ~~~~~          ",
];
