use super::paint::*;
use crate::block::Block;

pub(super) fn tile(block: Block) -> Canvas {
    use Block::*;
    match block {
        Leaves | Pine | Blossom => canopy(block),
        Fern => fern(),
        Tuft => tuft(),
        Flower | Poppy => wildflowers(block == Poppy),
        Reed => reeds(),
        Kelp => kelp(),
        _ => unreachable!(),
    }
}

fn canopy(block: Block) -> Canvas {
    // Shingled leaves are small silhouettes, with separate sun and shade sides.
    let (deep, body, light, tip) = match block {
        Block::Blossom => (0xa04e4d, 0xe58379, 0xffb59b, 0xffdfbe),
        Block::Pine => (0x193d39, 0x2b5b46, 0x427659, 0x739252),
        _ => (0x285535, 0x478444, 0x67a148, 0x94bf59),
    };
    let mut c = Canvas::paint(|x, y| tint(deep, wash(x, y, 627)));
    for i in 0..64 {
        let r = hash(i, 6, 677);
        let x = (i % 8) * 4 + r % 4;
        let y = (i / 8) * 4 + (r / 97) % 3;
        let flip = if r % 2 == 1 { 1 } else { -1 };
        let grad = wash(x, y, 324);
        let mid = tint(mix(body, light, (r / 320) % 62), grad);
        let high = mix(mid, tip, if r % 7 == 0 { 77 } else { 41 });
        let shadow = mix(mid, deep, 42);
        if block == Block::Pine {
            for (v, spread) in [(-2, 0), (-1, 1), (0, 2), (1, 2), (2, 3)] {
                for u in -spread..=spread {
                    let val = if u == 0 {
                        high
                    } else if u < 0 {
                        shadow
                    } else {
                        mid
                    };
                    c.wrap(x + u, y + v + u.abs() / 2, val);
                }
            }
            c.wrap(x, y + 3, high);
            c.wrap(x + 2, y + 4, mid);
        } else {
            for (v, start, end) in [(-1, -2, 0), (0, -2, 1), (1, -2, 2), (2, -1, 2), (3, 1, 2)] {
                for u in start..=end {
                    let val = if v == -1 || u > v {
                        high
                    } else if u == start || v == 3 {
                        shadow
                    } else {
                        mid
                    };
                    c.wrap(x + u * flip, y + v, val);
                }
            }
        }
    }

    if block == Block::Blossom {
        for i in 0..16 {
            let x = hash(i, 4, 634) % N;
            let y = hash(i, 3, 626) % N;
            for (u, v) in [
                (-2, 0),
                (-1, 0),
                (0, -1),
                (0, -2),
                (1, 0),
                (2, 0),
                (0, 1),
                (1, 1),
            ] {
                c.wrap(x + u, y + v, if i % 3 == 0 { 0xffc7a8 } else { 0xffdfc4 });
            }
            c.wrap(x, y, 0xd56855);
        }
    }

    // Small contiguous skylights survive the close mip levels without turning
    // the distant canopy into a screen of isolated bright pinpricks.
    for i in 0..19 {
        let x = hash(i, 37, 5) % N;
        let y = hash(i, 46, 14) % N;
        for (dx, dy) in [(0, 0), (1, 0), (0, 1)] {
            c.wrap(x + dx, y + dy, 0);
        }
        if i % 3 == 0 {
            c.wrap(x - 1, y + 1, 0);
            c.wrap(x - 1, y + 2, 0);
        }
    }
    c
}

/// Curved blade from the roots upward. An asymmetric midrib keeps crossed
/// cards readable when seen from either side.
fn blade(c: &mut Canvas, root: (i32, i32), tip: (i32, i32), width: i32, base: Color, light: Color) {
    let (x, y) = root;
    let (tx, ty) = tip;
    let length = (y - ty).max(1);
    let mut previous = x;
    for i in 0..=length {
        let u = x + (tx - x) * i * (length + i) / (2 * length * length);
        let w = if i < length / 2 {
            width
        } else {
            width * (length - i) * 2 / length
        };
        let mid = mix(base, light, i * 100 / length);
        if (previous - u).abs() > 1 {
            c.line(previous, y - i + 1, u, y - i, mid);
        }
        previous = u;
        for j in -w..=w {
            c.put(u + j, y - i, if j > 0 { tint(mid, -17) } else { mid });
        }
    }
}

fn tuft() -> Canvas {
    let mut c = Canvas::blank();
    for (x, tx, ty) in [
        (8, 1, 16),
        (8, 6, 10),
        (11, 15, 14),
        (16, 13, 6),
        (18, 20, 10),
        (22, 26, 7),
        (23, 30, 17),
    ] {
        blade(&mut c, (x, 31), (tx, ty), 1, 0x396736, 0xa8c74e);
    }
    for (x, tx, ty) in [
        (5, 7, 20),
        (10, 5, 15),
        (14, 10, 11),
        (13, 18, 17),
        (21, 24, 15),
        (26, 30, 22),
    ] {
        blade(&mut c, (x, 31), (tx, ty), 1, 0x608a3a, 0xc6da61);
    }
    c
}

fn fern() -> Canvas {
    let mut c = Canvas::blank();
    for (tx, ty, bend, hue) in [
        (3, 14, -2, 0x609b45),
        (25, 8, -4, 0x51924f),
        (12, 5, -4, 0x559948),
        (30, 18, -3, 0x88b643),
        (3, 23, -7, 0x87b950),
        (18, 12, -1, 0x87bc47),
    ] {
        let mut prev = (16, 31);
        for step in 1..=16 {
            let u = 16 + (tx - 16) * step / 16;
            let v = 31 + (ty - 31) * step / 16 + bend * step * (16 - step) / 64;
            let color = mix(0x32613a, hue, 16 + step * 5);
            if step % 2 == 1 && step > 3 {
                let spread = if step > 11 { 2 } else { 4 };
                for side in [-1, 1] {
                    let end_x = u + side * spread + (tx - 16) / 8;
                    let end_y = v - 2 + side * (tx - 16) / 6;
                    c.line(u, v, end_x, end_y, color);
                    c.line(u, v + 1, end_x - side, end_y + 1, tint(color, -12));
                    c.put(end_x, end_y, tint(color, 15));
                }
            }
            c.line(prev.0, prev.1, u, v, tint(color, 18));
            prev = (u, v);
        }
    }
    c
}

fn wildflowers(poppy: bool) -> Canvas {
    let mut c = Canvas::blank();
    let blooms = if poppy {
        [(6, 13), (24, 9), (14, 5)]
    } else {
        [(6, 10), (21, 5), (25, 15)]
    };
    for (x, y) in blooms {
        let root = 10 + x / 3;
        c.line(root, 31, x, y, 0x508033);
        c.line(root + 1, 31, x + 1, y, 0x78aa43);
        blade(&mut c, (root, 31), (x - 5, y + 10), 1, 0x477435, 0x93b645);
        blade(&mut c, (root, 31), (x + 4, y + 6), 1, 0x426735, 0x6fa444);
    }
    for (x, y) in blooms {
        let (dark, body, tip, center) = if poppy {
            (0xb02d2c, 0xe9472c, 0xff7841, 0x542c26)
        } else {
            (0xf2b476, 0xffe6bd, 0xfffbe3, 0xf19d29)
        };
        for dy in -4i32..=4 {
            for dx in -4i32..=4 {
                let (u, v) = (dx.abs(), dy.abs());
                if u + v > 6 || (!poppy && u == v && u > 1) || (v == 4 && u == 2) {
                    continue;
                }
                let color = if u + v <= 2 {
                    center
                } else if dy >= 3 {
                    dark
                } else if dy < 0 || dx < -2 {
                    tip
                } else {
                    body
                };
                c.put(x + dx, y + dy, color);
            }
        }
        c.put(x - 1, y - 1, if poppy { 0xffb747 } else { 0xffdb55 });
    }
    c
}

fn reeds() -> Canvas {
    let mut c = Canvas::blank();
    for (x, y) in [(7, 9), (15, 1), (25, 6)] {
        c.line(x, 31, x, y, 0x738449);
        c.line(x + 1, 31, x + 1, y, 0x9aa94c);
        for v in 1..=7 {
            c.put(x - 1, y + v, 0xd39948);
            c.put(x, y + v, 0xaf6534);
            if (2..=6).contains(&v) {
                c.put(x + 1, y + v, 0x80472e);
            }
        }
        c.put(x, y, 0xf1dd7c);
    }
    for (x, tip, y) in [
        (7, 2, 14),
        (9, 11, 8),
        (14, 9, 16),
        (13, 20, 12),
        (21, 20, 5),
        (23, 29, 13),
    ] {
        blade(&mut c, (x, 31), (tip, y), 1, 0x436f40, 0xc0c65a);
    }
    c
}

fn kelp() -> Canvas {
    let mut c = Canvas::blank();
    for (root, phase, color) in [(8, 1, 0x5d9d59), (23, 3, 0x579949), (15, 5, 0x85b54c)] {
        for y in 0..N {
            let wave = [0, 1, 2, 1, 0, -1, -2, -1][((y / 4 + phase) % 8) as usize];
            let x = root + wave;
            let base = mix(0x135b4b, color, 95 - y * 2);
            if (y + phase) % 5 == 0 {
                let dx = if (y + phase) % 10 == 0 { 4 } else { -4 };
                blade(&mut c, (x, y), (x + dx, y - 7), 1, base, tint(color, 12));
            }
            c.put(x, y, base);
            c.put(x + 1, y, tint(base, -18));
        }
    }
    c
}
