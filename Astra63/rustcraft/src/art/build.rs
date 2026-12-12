use super::paint::*;
use crate::block::Block;

pub(super) fn tile(block: Block, face: usize) -> Canvas {
    use Block::*;
    let cap = face == 2 || face == 3;
    match block {
        Log if cap => end_grain(),
        Log => bark(),
        Planks => planks(false),
        DarkWood => planks(true),
        Brick => masonry(),
        Limestone | Coral => {
            let (base, seed) = if block == Coral {
                (0xd45b43, 31)
            } else {
                (0xeee0bf, 418)
            };
            Canvas::paint(|x, y| {
                let d = wash(x, y, seed) * 2 / 3;
                let fleck = field(x, y, 2, 2, seed + 12);
                // Broken limewash, with the merest suggestion of tool marks.
                let nick = if fleck < -12 {
                    -9
                } else if fleck > 12 {
                    7
                } else {
                    0
                };
                tint(base, d + nick)
            })
        }
        Roof => shingles(),
        Copper | Brass => sheet(block == Copper),
        Lantern => lantern(cap),
        Crystal => crystal(),
        _ => unreachable!(),
    }
}

fn bark() -> Canvas {
    Canvas::paint(|x, y| {
        let u = x + field(x, y, 8, 8, 366) / 6;
        let fiber = field(u, y, 2, 8, 90);
        let d = match fiber {
            ..=-11 => -25,
            -10..=-5 => -12,
            -4..=3 => 0,
            4..=10 => 8,
            _ => 16,
        };
        let crack = if u.rem_euclid(8) == 1 && field(x, y, 4, 8, 102) < 7 {
            -22
        } else {
            0
        };
        tint(0x895432, wash(x, y, 22) + d + crack)
    })
}

fn end_grain() -> Canvas {
    Canvas::paint(|x, y| {
        let (u, v) = ((x - 16).abs(), (y - 15).abs());
        let edge = x.min(31 - x).min(y).min(31 - y);
        let wobble = field(x, y, 4, 4, 602) / 10;
        if edge - wobble < 2 {
            return tint(0x71422c, wash(x, y, 141) + if edge == 0 { -6 } else { 9 });
        }
        let ring = (3 * u.max(v) + u.min(v) + 2 * wobble) / 3;
        let d = match ring % 4 {
            0 => -20,
            1 => 9,
            _ => 0,
        };
        tint(0xd49d62, d + wash(x, y, 225))
    })
}

fn planks(dark: bool) -> Canvas {
    let base = if dark { 0x6b3f2c } else { 0xc38650 };
    let mut c = Canvas::paint(|x, y| {
        let (x, y) = if dark { (y, x) } else { (x, y) };
        let row = y / 8;
        let u = (x + [3, 19, 8, 22][row as usize]) % N;
        let v = y % 8;
        let offset = [-2, 10, 3, -7][row as usize];
        let fiber = field(u, v + row * 8, 8, 1, 45) / 3 * 2;
        let edge = match (u, v) {
            (0, _) | (_, 7) => -33,
            (_, 0) => 16,
            (1, _) => 7,
            (_, 6) => -7,
            _ => 0,
        };
        tint(base, fiber + offset + wash(x, y, 6) / 2 + edge)
    });
    for (x, y) in [(12, 4), (25, 19)] {
        for (dy, radius) in [(-1, 2), (0, 4), (1, 2)] {
            for dx in -radius..=radius {
                let (u, v) = if dark {
                    (y + dy, x + dx)
                } else {
                    (x + dx, y + dy)
                };
                let d = if dy == 0 && (-1..=1).contains(&dx) {
                    -20
                } else if dy == 1 {
                    10
                } else {
                    -8
                };
                c.wrap(u, v, tint(c.at(u, v), d));
            }
        }
    }
    c
}

fn masonry() -> Canvas {
    Canvas::paint(|x, y| {
        let row = y / 8;
        let (u, v) = ((x + 8 * (row % 2)) % 32, y % 8);
        let r = hash(u / 16, row, 617);
        let u = u % 16;
        let base = [0xa6533b, 0xb96548, 0x99543f, 0xb25c3e, 0xb56e50][r as usize % 5];
        let d = wash(x, y, 798) + field(x, y, 2, 2, 547) / 3;
        let chip = (v == 0 || v == 6) && (u == 1 || u == 15) && hash(x, y, 33) % 3 != 0;
        if u == 0 || v == 7 || chip {
            return tint(0x805749, d);
        }
        let bevel = if v == 0 {
            19
        } else if v == 6 || u == 15 {
            -14
        } else if u == 1 {
            10
        } else {
            0
        };
        tint(base, bevel + d)
    })
}

fn shingles() -> Canvas {
    Canvas::paint(|x, y| {
        let row = y / 8;
        let (u, v) = ((x + 4 * (row % 2)) % N, y % 8);
        let seed = hash(u / 8, row, 617);
        let u = u % 8;
        let base = [0x296368, 0x285456, 0x35686b, 0x2e5b60, 0x30696a][seed as usize % 5];
        let d = match (u, v) {
            (0, _) | (_, 7) | (1 | 7, 6) => -20,
            (7, _) | (_, 0) => -11,
            (_, 6) | (1, _) => 14,
            (_, 1) => -5,
            _ => 0,
        };
        tint(base, d + wash(x, y, 320) / 2)
    })
}

fn sheet(copper: bool) -> Canvas {
    let mut c = Canvas::paint(|x, y| {
        let dx = x.min(31 - x);
        let dy = y.min(31 - y);
        let edge = dx.min(dy);
        let base = if copper {
            // Vertical weathering, with most exposed copper near the seams.
            let worn = field(x, y, 4, 8, 717) * 2 + field(x, y, 2, 4, 721);
            let exposed = worn + (7 - edge).max(0) * 3;
            mix(0x568e80, 0xab7a51, (exposed - 8) * 4)
        } else {
            0xd89b42
        };
        let d = match edge {
            0 => -23,
            1 => 24,
            2 => 4,
            _ => match (x + y) % N {
                5..=7 => 11,
                8..=10 => 6,
                24..=29 => -5,
                _ => 0,
            },
        };
        tint(base, d + wash(x, y, 274))
    });
    for x in [4, 26] {
        for y in [4, 26] {
            let base = c.at(x, y);
            for dx in 0..2 {
                c.put(x + dx, y, tint(base, 30));
                c.put(x + dx, y + 1, tint(base, -6));
                c.put(x + dx, y + 2, tint(base, -32));
            }
        }
    }
    c
}

fn lantern(cap: bool) -> Canvas {
    // Octagonal glass, tide-sun brass insignia and burnished frame. Luminance
    // doubles as the emission mask, so the metal still reads after dark.
    Canvas::paint(|x, y| {
        let (u, v) = (x.min(31 - x), y.min(31 - y));
        let edge = u.min(v);
        let d = wash(x, y, 119) / 2;
        let metal = if edge == 0 {
            0x382b28
        } else if edge == 1 {
            0xb47734
        } else {
            0x65432b
        };
        if cap {
            let rim = edge.min((u + v - 5) * 2 / 3);
            let base = match rim {
                ..=2 => metal,
                3 => 0xe9b553,
                4..=7 => 0x4a3529,
                8 => 0xad732d,
                9..=11 => 0xffd068,
                _ => 0xfff6b0,
            };
            return tint(base, d);
        }
        if edge <= 2 || u + v < 11 || v <= 3 {
            let bolt = (3..=4).contains(&u) && (4..=5).contains(&v);
            return tint(
                if bolt {
                    0xffd870
                } else if v == 3 {
                    0x342526
                } else {
                    metal
                },
                d,
            );
        }
        let ray = (15 - u) + (15 - v);
        let c = if u + v == 11 || v == 4 || u == 3 {
            0xce8130
        } else if ray == 7 || (u == 15 && ray > 7) {
            0xe59e38
        } else {
            mix(0xffae38, 0xfffac4, (edge - 3) * 10 + 12)
        };
        tint(c, d)
    })
}

fn crystal() -> Canvas {
    Canvas::paint(|x, y| {
        let u = (x + y / 2) % 16;
        let v = (y - x).rem_euclid(16);
        let base = match (u, v) {
            (0, _) | (_, 0) => 0xa3ffef,
            (1..=4, 1..=7) => 0x82f9e9,
            (1..=4, _) => 0x51dcd8,
            (5..=9, 1..=4) => 0x3ec5cf,
            (5..=9, _) => 0x2a9fbc,
            (_, 1..=8) => 0x45dbd1,
            _ => 0x33b5c7,
        };
        tint(base, wash(x, y, 819))
    })
}
