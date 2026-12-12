use super::paint::*;
use crate::block::Block;

pub(super) fn tile(block: Block, face: usize) -> Canvas {
    use Block::*;
    match block {
        Grass => match face {
            2 => meadow(false),
            3 => earth(),
            _ => sod(),
        },
        Dirt => earth(),
        Moss => meadow(true),
        Sand => sand(false),
        Snow => sand(true),
        Gravel => stones(4, [0x96897b, 0x9c9386, 0xb9ada0, 0x847e77], 25),
        Stone => stones(8, [0x989894, 0x92918d, 0x8d8e8c, 0x9a968f], 7),
        Basalt => stones(8, [0x454958, 0x3f4451, 0x434654, 0x4c505c], 11),
        Slate | Sandstone | Clay => {
            let (base, strata, seed) = match block {
                Slate => (0x5c6974, 15, 657),
                Sandstone => (0xdcb781, 11, 352),
                _ => (0xc98964, 4, 95),
            };
            Canvas::paint(|x, y| {
                let v = y + field(x, y, 8, 8, seed) / 7;
                let layer = field(x, v, 16, 2, seed + 3) * strata / 16;
                let edge = match v.rem_euclid(16) {
                    2 | 9 => -strata,
                    3 | 10 => strata / 2,
                    _ => 0,
                };
                tint(base, layer + edge + wash(x, y, seed + 4) / 2)
            })
        }
        _ => unreachable!(),
    }
}

fn meadow(moss: bool) -> Canvas {
    let (shadow, base, light) = if moss {
        (0x526c36, 0x71933f, 0x99b34d)
    } else {
        (0x64923d, 0x85b34b, 0xafcf61)
    };
    let mut c = Canvas::paint(|x, y| {
        let d = wash(x, y, 63);
        let p = mix(base, if d < 0 { shadow } else { light }, d.abs() * 4);
        tint(p, field(x, y, 2, 2, 58) / 3)
    });
    // Paired tips, occasional three-pixel clover leaves.
    for i in 0..if moss { 47 } else { 23 } {
        let x = hash(i, 21, 42) % N;
        let y = hash(i, 52, 46) % N;
        let sprig = mix(c.at(x, y), light, 55);
        let foot = mix(c.at(x, y), shadow, 46);
        c.wrap(x, y, foot);
        c.wrap(x + 1, y, foot);
        c.wrap(x - 1, y - 1, sprig);
        c.wrap(x, y - 1, sprig);
        if i % 3 != 0 {
            c.wrap(x + 2, y - 1, sprig);
            c.wrap(x + 2, y - 2, sprig);
        }
        if moss {
            c.wrap(x, y - 2, sprig);
            c.wrap(x + 1, y - 1, mix(foot, sprig, 65));
        }
    }
    c
}

fn earth() -> Canvas {
    let mut c = Canvas::paint(|x, y| tint(0x996442, wash(x, y, 188) + field(x, y, 4, 4, 827) / 2));
    for i in 0..31 {
        let x = hash(i, 11, 1) % N;
        let y = hash(i, 11, 2) % N;
        let w = 1 + hash(i, 23, 2) % 4;
        let face = mix(c.at(x, y), 0xc8a381, if i % 4 == 0 { 36 } else { 19 });
        for u in 0..w {
            c.wrap(x + u, y + 1, tint(c.at(x, y), -16));
            c.wrap(x + u, y, face);
        }
        if w >= 3 {
            c.wrap(x + 1, y - 1, tint(face, 7));
            c.wrap(x + 2, y - 1, tint(face, 7));
        }
    }
    c
}

fn sod() -> Canvas {
    let grass = meadow(false);
    let mut soil = earth();
    for x in 0..N {
        let edge = 8 + field(x, 4, 4, 4, 721) / 3 + field(x, 0, 1, 1, 159) / 8;
        for y in 0..edge {
            let shade = (y - 1).max(0) * 2 + if y == edge - 1 { 16 } else { 0 };
            soil.put(x, y, tint(grass.at(x, y), -shade));
        }
        soil.put(x, edge, tint(soil.at(x, edge), -27));
        soil.put(x, edge + 1, tint(soil.at(x, edge + 1), -13));
    }
    soil
}

fn sand(snow: bool) -> Canvas {
    let base = if snow { 0xe5eff3 } else { 0xeacc94 };
    let mut c = Canvas::paint(|x, y| {
        let v = y + field(x, y, 8, 8, 634) / 4;
        let d = field(x, v, 8, 2, 158) / 5 * 3 + wash(x, y, 726) / 2;
        tint(base, d)
    });
    // Short arcs rather than single-pixel sand grains, so ripples read at a distance.
    for i in 0..11 {
        let x = hash(i, 23, 43) % N;
        let y = hash(i, 23, 45) % N;
        for u in 0..2 + i % 3 {
            let p = c.at(x + u, y);
            c.wrap(x + u, y, tint(p, -11));
            c.wrap(x + u, y + 1, tint(p, 10));
        }
    }
    if !snow {
        for (x, y) in [(4, 11), (17, 19), (23, 4), (29, 25), (13, 28)] {
            c.wrap(x, y, 0xd7ae79);
            c.wrap(x + 1, y, 0xdeb77d);
            c.wrap(x, y - 1, 0xffe6b1);
        }
    }
    c
}

/// A wrapped crack network. Distance to the second-closest cell gives the
/// hairline joints, while broad color patches continue across them.
fn stones(pitch: i32, colors: [Color; 4], joint: i32) -> Canvas {
    Canvas::paint(|x, y| {
        let (mut closest, mut next) = (i32::MAX, i32::MAX);
        let (mut color, mut normal) = (0, 0);
        let yy = y + field(x, y, 4, 4, 666) / 12;
        for row in yy.div_euclid(pitch) - 1..=yy.div_euclid(pitch) + 1 {
            for col in x / pitch - 1..=x / pitch + 1 {
                let r = hash(col.rem_euclid(N / pitch), row.rem_euclid(N / pitch), 23);
                let dx = x - col * pitch - (r % (pitch - 1)) - 1;
                let dy = yy - row * pitch - (r / 97 % (pitch - 1)) - 1;
                let score = dx * dx * 3 + dy * dy * 5;
                if score < closest {
                    next = closest;
                    closest = score;
                    color = colors[(r as usize >> 14) % 4];
                    normal = -(dx + dy * 2);
                } else {
                    next = next.min(score);
                }
            }
        }
        let gap = next - closest;
        let edge = if gap < pitch * 2 {
            -joint
        } else if gap < pitch * 5 && normal > 0 {
            joint / 2
        } else {
            0
        };
        tint(color, edge + normal * 4 / pitch + wash(x, y, 596))
    })
}

/// A small stylized water swatch for the palette. The world surface is shaded
/// dynamically in the water pass.
pub(super) fn water() -> Canvas {
    Canvas::paint(|x, y| {
        let ys = y + field(x, y, 8, 8, 445) / 5;
        let ripple = field(x, ys, 8, 2, 584);
        let color = mix(0x167698, 0x46dbca, 50 + wash(x, y, 346) * 2 + ripple * 2);
        if ripple > 10 {
            mix(color, 0xc3fff1, 70)
        } else {
            color
        }
    })
}
