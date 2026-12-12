//! North-up nautical survey. One logical pixel is one world column. The
//! colored relief is cached, while symbols and field notes follow the cursor.
use super::*;
use crate::world::{HALF, Landmark, SEA};

pub(super) const FRAME: Rect = Rect::centered(536, 348);
const SIDE: i32 = HALF * 2;
const MAP: Rect = Rect::new(FRAME.x + 18, FRAME.y + 56, SIDE, SIDE);
const LIST: i32 = FRAME.x + 291;
const COLUMN: i32 = FRAME.w - 309;
const OCEAN: Ink = rgb(0x175164);
const KEY: Ink = rgb(0xff9457);

/// Keep the subsurface survey separate from the hill directly above it.
/// The beacon can be visited from its foot or upper gallery.
pub fn discoveries(feet: Vec3) -> u32 {
    let mut mask = 0;
    for (i, site) in LANDMARKS.iter().enumerate() {
        let (dx, dz) = delta(feet, site);
        let dy = feet.y - site.y as f32;
        let height = if site.y < SEA {
            7.
        } else if i == 1 {
            26.
        } else {
            12.
        };
        if dx * dx + dz * dz <= 8.5 * 8.5 && (-7.0..=height).contains(&dy) {
            mask |= 1u32 << i;
        }
    }
    mask
}

fn delta(feet: Vec3, site: &Landmark) -> (f32, f32) {
    (site.x as f32 + 0.5 - feet.x, site.z as f32 + 0.5 - feet.z)
}

fn bearing(yaw: f32) -> &'static str {
    let step = (yaw / std::f32::consts::FRAC_PI_4).round() as i32;
    ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][step.rem_euclid(8) as usize]
}

fn project(x: i32, z: i32) -> (i32, i32) {
    (MAP.x + HALF + x, MAP.y + HALF + z)
}

fn row(i: usize) -> Rect {
    Rect::new(LIST, MAP.y + 15 + 22 * i as i32, COLUMN, 20)
}

pub(super) struct Chart {
    image: Vec<[u8; 4]>,
    feet: Vec3,
    yaw: f32,
    visited: u32,
}

impl Chart {
    pub fn survey(world: &World, feet: Vec3, yaw: f32, visited: u32) -> Self {
        let columns = columns(world);
        let image = (0..SIDE * SIDE).map(|i| relief(&columns, i).0).collect();
        Self {
            image,
            feet,
            yaw,
            visited,
        }
    }

    fn found(&self, i: usize) -> bool {
        self.visited & (1 << i) != 0
    }

    fn player(&self) -> (i32, i32) {
        let p = self.feet.floor().as_ivec3();
        let (x, y) = project(p.x, p.z);
        (
            x.clamp(MAP.x + 8, MAP.x + SIDE - 9),
            y.clamp(MAP.y + 8, MAP.y + SIDE - 9),
        )
    }

    fn pin(&self, site: &Landmark) -> (i32, i32) {
        // Offset a label beside the player if they are standing at a site.
        let (px, py) = self.player();
        let (x, y) = project(site.x, site.z);
        if (px - x).abs().max((py - y).abs()) >= 15 {
            return (x, y);
        }
        for (dx, dy) in [(0, -18), (18, 0), (0, 18), (-18, 0)] {
            let (cx, cy) = (x + dx, y + dy);
            let clear = (px - cx).abs().max((py - cy).abs()) >= 15
                && MAP.inset(8).contains([cx as f32, cy as f32])
                && LANDMARKS.iter().all(|other| {
                    let (ox, oy) = project(other.x, other.z);
                    (ox - cx).abs().max((oy - cy).abs()) >= 15
                });
            if clear {
                return (cx, cy);
            }
        }
        (x, y)
    }

    fn active(&self, state: &HudState<'_>) -> usize {
        if let Some(cursor) = state.cursor {
            for (i, site) in LANDMARKS.iter().enumerate() {
                let (x, y) = self.pin(site);
                if row(i).contains(cursor) || Rect::new(x - 8, y - 8, 17, 17).contains(cursor) {
                    return i;
                }
            }
        }
        if let Some(i) = state.focus.filter(|&i| i < LANDMARKS.len()) {
            return i;
        }
        // Pick the closest unvisited destination when the map opens.
        (0..LANDMARKS.len())
            .min_by_key(|&i| {
                let (x, z) = delta(self.feet, &LANDMARKS[i]);
                (self.found(i), (x * x + z * z) as u32)
            })
            .unwrap_or(0)
    }
}

#[derive(Clone, Copy)]
struct Column {
    top: Block,
    height: i32,
    depth: i32,
}

fn columns(world: &World) -> Vec<Column> {
    let area = (SIDE * SIDE) as usize;
    let mut out = vec![
        Column {
            top: Block::Air,
            height: 0,
            depth: 0
        };
        area
    ];
    // Read each horizontal slice in storage order. No meshing flags are used
    // or cleared by opening a map.
    for (y, layer) in world.blocks().chunks_exact(area).enumerate().rev() {
        for (&block, col) in layer.iter().zip(out.iter_mut()) {
            if block == Block::Air || col.top.is_solid() {
                continue;
            }
            if block.is_water() || block == Block::Kelp {
                col.depth += 1;
            } else if block.is_solid() {
                col.top = block;
                col.height = y as i32;
            }
        }
    }
    out
}

fn relief(cols: &[Column], i: i32) -> Ink {
    use Block::*;
    let (x, y) = (i % SIDE, i / SIDE);
    let point = |dx: i32, dy: i32| {
        cols[((x + dx).clamp(0, SIDE - 1) + (y + dy).clamp(0, SIDE - 1) * SIDE) as usize]
    };
    let c = cols[i as usize];
    let neighbors = [point(-1, 0), point(0, -1), point(1, 0), point(0, 1)];
    if c.depth > 0 {
        // The first surf line is measured from dry land. Further contours are
        // bathymetric bands from the water surface to the solid seabed.
        if neighbors.iter().any(|n| n.depth == 0) {
            return rgb(0xb4ecce);
        }
        let color = match c.depth {
            1..=2 => rgb(0x50b8ab),
            3..=4 => rgb(0x389e9d),
            5..=7 => rgb(0x2d888f),
            8..=10 => rgb(0x246f7c),
            11..=13 => rgb(0x205e70),
            _ => OCEAN,
        };
        if c.depth > 6 && (x % 32 == 0 || y % 32 == 0) {
            return shade(color, 8);
        }
        return color;
    }
    let base = match c.top {
        Sand | Sandstone => 0xeac884,
        Gravel | Clay | Dirt => 0xb88b5b,
        Slate | Stone | Basalt => 0x898b7b,
        Pine => 0x276447,
        Leaves => 0x498857,
        Blossom => 0xd38a79,
        Snow => 0xe5efde,
        Lantern | Brass => 0xffbb50,
        Crystal => 0x87ffff,
        Brick | Coral => 0xbd6042,
        Planks | Log | DarkWood => 0xb57749,
        Copper | Roof => 0x32615d,
        Limestone => 0xffeca6,
        Grass | Moss => {
            if c.height > SEA + 16 {
                0x85995b
            } else {
                0x9cb763
            }
        }
        _ => 0x142e3c,
    };
    let slope =
        (neighbors[2].height - neighbors[0].height) + (neighbors[3].height - neighbors[1].height);
    let relief = (slope * 4).clamp(-24, 24);
    shade(rgb(base), relief)
}

fn shade(ink: Ink, delta: i32) -> Ink {
    let mut c = ink.0;
    for v in &mut c[..3] {
        *v = (i32::from(*v) + delta).clamp(0, 255) as u8;
    }
    Ink(c)
}

pub(super) fn draw(s: &mut Surface, state: &HudState<'_>, chart: Option<&Chart>) {
    menus::header(s, state, FRAME, "Sea chart");
    let Some(chart) = chart else {
        s.text_center(CX, CY, s.tr("Survey unavailable"), MUTED);
        return;
    };
    let selected = chart.active(state);
    s.fill(MAP.inset(-2), rgb(0x57716d));
    s.fill(MAP.inset(-1), SHADE);
    s.copy_opaque(MAP, &chart.image);
    compass(s, MAP.x + 17, MAP.y + 21);
    let p = chart.feet.floor().as_ivec3();
    let (px, py) = chart.player();
    let visited = (0..LANDMARKS.len()).filter(|&i| chart.found(i)).count();
    let progress = format!("{} {visited} / {}", s.tr("Visited"), LANDMARKS.len());
    s.text(LIST, FRAME.y + 16, &progress, GOLD);
    for i in 0..LANDMARKS.len() {
        s.fill(
            Rect::new(LIST + i as i32 * 12, FRAME.y + 30, 10, 3),
            if i < visited { GOLD } else { rgb(0x466168) },
        );
    }
    s.text(LIST + 6, MAP.y, s.tr("LANDMARKS"), MINT);
    s.text(
        LIST + COLUMN - measure(s.tr("RANGE")) - 7,
        MAP.y,
        s.tr("RANGE"),
        MUTED,
    );
    for (i, site) in LANDMARKS.iter().enumerate() {
        let (x, y) = chart.pin(site);
        let (dx, dz) = delta(chart.feet, site);
        let distance = dx.hypot(dz);
        let r = row(i);
        let active = selected == i;
        let tone = if active {
            MINT
        } else if chart.found(i) {
            GOLD
        } else {
            MUTED
        };
        if active {
            s.panel(r, 2, rgb(0x285058));
        }
        let letter = ((b'A' + i as u8) as char).to_string();
        let (site_x, site_y) = project(site.x, site.z);
        if (x, y) != (site_x, site_y) {
            for n in 0..12 {
                let dx = (x - site_x).signum() * n;
                let dy = (y - site_y).signum() * n;
                s.dot(
                    site_x + dx,
                    site_y + dy,
                    if n % 4 < 2 { PAPER } else { SHADE },
                );
            }
        }
        s.panel(Rect::new(x - 7, y - 7, 15, 15), 4, SHADE);
        marker(s, x, y, &letter, tone, active || chart.found(i));
        marker(
            s,
            r.x + 11,
            r.y + 9,
            &letter,
            tone,
            active || chart.found(i),
        );
        s.text(
            r.x + 25,
            r.y + 6,
            site_name(i, s.korean),
            if active { MINT } else { PAPER },
        );
        let dir = if distance < 1. {
            "-"
        } else {
            bearing(dx.atan2(-dz))
        };
        let range = format!("{:.0} m", distance);
        s.text(r.x + r.w - 30 - measure(&range), r.y + 6, &range, MUTED);
        s.text_center(r.x + r.w - 13, r.y + 6, dir, tone);
    }
    pointer(s, px, py, chart.yaw);
    let footer = MAP.y + SIDE + 13;
    s.text(MAP.x, footer, s.tr("You"), KEY);
    let coord = format!("X {}    Y {}    Z {}", p.x, p.y, p.z);
    s.text(MAP.x + 34, footer, &coord, PAPER);
    let heading = format!("{} {}", s.tr("Facing"), bearing(chart.yaw));
    s.text(MAP.x + SIDE - measure(&heading), footer, &heading, PAPER);
    notes(s, LANDMARKS[selected], chart.found(selected));
}

fn marker(s: &mut Surface, x: i32, y: i32, name: &str, ink: Ink, filled: bool) {
    s.panel(Rect::new(x - 6, y - 6, 13, 13), 3, ink);
    if !filled {
        s.panel(Rect::new(x - 5, y - 5, 11, 11), 2, DECK);
    }
    s.text_center(x, y - 3, name, if filled { DECK } else { ink });
}

fn notes(s: &mut Surface, site: Landmark, found: bool) {
    let y = MAP.y + 201;
    s.fill(Rect::new(LIST, y, COLUMN, 1), rgb(0x35505a));
    let (flag, ink) = if found {
        ("Visited", GOLD)
    } else {
        ("Unvisited", MINT)
    };
    s.text(LIST + 5, y + 12, s.tr(flag), ink);
    let coord = format!("X {}  Y {}  Z {}", site.x, site.y, site.z);
    s.text(LIST + COLUMN - measure(&coord) - 6, y + 12, &coord, MUTED);
    let (first, second) = note_lines(s.tr(site.hint));
    s.text(LIST + 5, y + 32, first, PAPER);
    s.text(LIST + 5, y + if s.korean { 48 } else { 44 }, second, PAPER);
}

fn note_lines(text: &str) -> (&str, &str) {
    font::balanced_lines(text, COLUMN - 10)
}

fn compass(s: &mut Surface, x: i32, y: i32) {
    s.text_center(x, y - 17, "N", PAPER);
    for v in -8i32..=8 {
        for u in -8i32..=8 {
            if u.abs().max(v.abs()) + 3 * u.abs().min(v.abs()) <= 8 {
                let ink = if v < -u.abs() {
                    GOLD
                } else if u * v > 0 {
                    MUTED
                } else {
                    PAPER
                };
                s.dot(x + u, y + v, ink);
            }
        }
    }
}

fn pointer(s: &mut Surface, x: i32, y: i32, yaw: f32) {
    let (sin, cos) = yaw.sin_cos();
    for v in -8i32..=8 {
        for u in -8i32..=8 {
            let ahead = u as f32 * sin - v as f32 * cos;
            let side = (u as f32 * cos + v as f32 * sin).abs();
            let inset = (7. - ahead - 2.1 * side).min(ahead + 3. + 0.5 * side);
            if inset >= -2. {
                s.dot(
                    x + u,
                    y + v,
                    if inset < 0. {
                        SHADE
                    } else if inset < 1.3 {
                        PAPER
                    } else {
                        KEY
                    },
                );
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::world::HEIGHT as WORLD_HEIGHT;
    use glam::IVec3;

    #[test]
    fn journal_copy_fits_in_both_languages() {
        let mut s = Surface::new();
        for (i, site) in LANDMARKS.iter().enumerate() {
            assert_ne!(site_name(i, true), site.name);
            for korean in [false, true] {
                s.korean = korean;
                let hint = s.tr(site.hint);
                if korean {
                    assert_ne!(hint, site.hint);
                }
                let (a, b) = note_lines(hint);
                assert!(measure(a).max(measure(b)) <= COLUMN - 10, "{hint}");
                assert!(b.is_empty() || b.contains(' '), "{hint}");
                assert!(measure(site_name(i, korean)) < COLUMN - 90);
            }
        }
    }

    #[test]
    fn survey_follows_edits_and_preserves_mesh_updates() {
        let map = vec![Block::Air; (SIDE * SIDE * WORLD_HEIGHT) as usize];
        let mut world = World::from_blocks(618, map).unwrap();
        world.take_dirty();
        let p = IVec3::new(7, SEA, -9);
        let sample = ((p.z + HALF) * SIDE + p.x + HALF) as usize;
        world.set(p, Block::Stone);
        world.set(p + IVec3::Y, Block::Kelp);
        let wet = Chart::survey(&world, Vec3::ZERO, 0., 0);
        assert_eq!(wet.image[sample], rgb(0xb4ecce).0);
        world.set(p + IVec3::Y, Block::Planks);
        let dry = Chart::survey(&world, Vec3::ZERO, 0., 0);
        assert_eq!(dry.image[sample], rgb(0xb57749).0);
        assert!(!world.take_dirty().is_empty());
    }
}
