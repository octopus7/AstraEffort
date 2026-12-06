mod craft;
mod crossing;
mod outbuildings;
mod props;
mod roof;

use crate::geometry::{Finish, Geometry, Rng, lit, mix, rgb};
use crate::terrain::{HOUSE, HOUSE_YAW, SHED};
use craft::{Site, glass, hewn, iron, oval_ring, vertical};
use macroquad::prelude::*;
use roof::Roof;

pub fn build(g: &mut Geometry, rng: &mut Rng) {
    let house = Site::seated(HOUSE, 1.90, 1.32, HOUSE_YAW);
    let mut cottage_model = Geometry::default();
    cottage(&mut cottage_model, house, rng);
    house.place(&cottage_model, g);
    let shed = Site::seated(SHED, 1.15, 0.91, 0.);
    outbuildings::shed(g, shed, rng);
    crossing::bridge(g, rng);
    crossing::fences(g, rng);
}

fn foundation(g: &mut Geometry, site: Site, w: f32, d: f32, small: bool, rng: &mut Rng) {
    let courses = if small { 1 } else { 2 };
    let joint = if small { 0.26 } else { 0.19 };
    let top = if small { 0.185 } else { 0.267 };
    let jambs = if small {
        (-0.662, 0.689)
    } else {
        (-1.239, -0.228)
    };
    let mut lowest = site.0.y;
    for x in [-w, 0., w] {
        for z in [-d, 0., d] {
            let p = site.p(x, 0., z);
            lowest = lowest.min(site.ground(p));
        }
    }
    let bottom = (lowest - site.0.y - 0.22).min(top - courses as f32 * joint);
    g.faced_block(
        site.p(0., (top + bottom) * 0.5, -0.11),
        vec3(2. * w - 0.02, top - bottom, 2. * d - 0.24),
        rgb(0x9e9079),
        Finish::Stone,
    );
    for (a, b) in [(-w, jambs.0), (jambs.1, w)] {
        g.faced_block(
            site.p((a + b) * 0.5, (top + bottom) * 0.5, d - 0.12),
            vec3(b - a, top - bottom, 0.22),
            rgb(0xa59a89),
            Finish::Stone,
        );
    }
    for front in [false, true] {
        let (extent, perp) = if front { (w, d) } else { (d, w) };
        for side in [-1., 1.] {
            let mut course = 0;
            loop {
                let high = top - course as f32 * joint;
                if high <= bottom + 0.015 {
                    break;
                }
                let low = (high - joint + 0.004).min(high - 0.03).max(bottom);
                let mut a = -extent - if front { 0.052 } else { 0. };
                let end = -a;
                while a < end - 0.012 {
                    let len = if a < -extent + 0.01 && course % 2 == 1 {
                        rng.range(0.23, 0.35)
                    } else {
                        rng.range(0.38, 0.64)
                    };
                    let mut b = if end - a - len < 0.16 { end } else { a + len };
                    if front && side > 0. && high > 0.051 {
                        if a >= jambs.0 - 0.008 && a < jambs.1 {
                            a = jambs.1;
                            continue;
                        }
                        if a < jambs.0 && b > jambs.0 - 0.06 {
                            b = jambs.0;
                        }
                    }
                    let u = (a + b) * 0.5;
                    let offset = side * (perp + 0.002 + rng.range(-0.01, 0.011));
                    let thick = rng.range(0.09, 0.14);
                    let c = mix(rgb(0xa79c93), rgb(0xd0bdab), rng.unit());
                    let c = mix(c, rgb(0xb7b5aa), rng.range(0., 0.37));
                    let (x, z, sx, sz) = if front {
                        (u, offset, b - a - 0.005, thick)
                    } else {
                        (offset, u, thick, b - a - 0.005)
                    };
                    g.masonry(
                        site.p(x, (low + high) * 0.5, z),
                        vec3(sx, high - low, sz),
                        c,
                        rng.range(0.033, 0.063),
                    );
                    if front && side > 0. && course == 0 && rng.unit() < 0.21 {
                        crate::creepers::moss_lip(
                            g,
                            site.p(x, high + 0.003, z + thick * 0.50),
                            sx * 0.55,
                            rng,
                        );
                    }
                    a = b;
                }
                course += 1;
            }
        }
    }
}

fn cottage_roof(s: Site) -> Roof {
    Roof {
        base: s.p(-0.039, 2.12, 0.),
        along: Vec3::X,
        across: Vec3::Z,
        half_length: 2.139,
        run: 1.69,
        rise: 1.31,
    }
}

fn cottage(g: &mut Geometry, s: Site, rng: &mut Rng) {
    let (w, d) = (1.91, 1.34);
    let wall_top = 2.31;
    let wash = rgb(0xf4dfb2);
    let panel = |g: &mut Geometry, x0: f32, x1: f32, y0: f32, y1: f32| {
        g.faced_block(
            s.p((x0 + x1) * 0.5, (y0 + y1) * 0.5, d - 0.09),
            vec3(x1 - x0, y1 - y0, 0.18),
            wash,
            Finish::Limewash,
        );
    };
    foundation(g, s, w, d, false, rng);
    let (door_left, door_right, window_left, window_right) = (-1.17, -0.29, 0.38, 1.37);
    panel(g, -w, door_left, 0.099, wall_top);
    panel(g, door_left, door_right, 1.80, wall_top);
    panel(g, door_right, window_left, 0.099, wall_top);
    panel(g, window_left, window_right, 0.099, 0.80);
    panel(g, window_left, window_right, 1.66, wall_top);
    panel(g, window_right, w, 0.099, wall_top);
    for side in [-1., 1.] {
        g.faced_block(
            s.p(side * (w - 0.080), (wall_top + 0.088) * 0.5, 0.),
            vec3(0.16, wall_top - 0.088, 2. * d - 0.03),
            wash,
            Finish::Limewash,
        );
        let end = s.p(w * side, wall_top, 0.);
        g.surfaced(Finish::Limewash, |g| {
            g.face(
                end - Vec3::Z * d,
                end + Vec3::Y * 1.07,
                end + Vec3::Z * d,
                lit(wash, Vec3::X * side),
            )
        });
        hewn(
            g,
            s.p(side * (w + 0.012), wall_top - 0.10, -d),
            s.p(side * (w + 0.012), wall_top - 0.10, d),
            0.15,
            0.17,
            rgb(0xa67c54),
        );
        for z in [-d + 0.018, d - 0.018] {
            vertical(
                g,
                s.p(side * (w - 0.048), 0.10, z),
                wall_top - 0.10,
                0.16,
                0.16,
                0xb88656,
            );
        }
        hewn(
            g,
            s.p(side * (w + 0.014), wall_top - 0.04, -d + 0.06),
            s.p(side * (w + 0.014), wall_top + 0.98, 0.),
            0.116,
            0.12,
            rgb(0xb2875f),
        );
        hewn(
            g,
            s.p(side * (w + 0.014), wall_top + 0.98, 0.),
            s.p(side * (w + 0.014), wall_top - 0.04, d - 0.06),
            0.116,
            0.12,
            rgb(0xb2875f),
        );
    }
    g.faced_block(
        s.p(0., (wall_top + 0.10) * 0.5, -d + 0.07),
        vec3(w * 2., wall_top - 0.1, 0.14),
        wash,
        Finish::Limewash,
    );
    let roof = cottage_roof(s);
    roof::lay(g, roof, false, rng);
    for x in [-1.77, -1.11, -0.45, 0.22, 0.89, 1.58] {
        hewn(
            g,
            roof.point(x, 1.22) - Vec3::Y * 0.12,
            roof.point(x, 1.66) - Vec3::Y * 0.12,
            0.075,
            0.095,
            rgb(0xa87b54),
        );
    }
    door(g, s, d);
    window(g, s, d);
    for (x, y, sx, sy, seed) in [
        (-1.46, 0.52, 0.22, 0.26, 1.),
        (0.85, 0.43, 0.33, 0.12, 3.),
        (1.55, 1.87, 0.12, 0.08, 6.),
        (0.04, 1.65, 0.13, 0.07, 2.),
    ] {
        flaking_plaster(g, s.p(x, y, d + 0.005), sx, sy, seed);
    }
    let front = s.p(0., 0., d + 0.024);
    crate::creepers::facade(g, front, false, |p| s.ground(p));
    props::chimney(g, s, rng);
    props::barrel(g, s, s.p(-1.48, 0., d + 0.39), rng);
    props::wood_store(g, s, rng);
}

fn door(g: &mut Geometry, s: Site, z: f32) {
    let x = -0.73;
    let oak = rgb(0xa27249);
    let backing = s.p(x, 0.91, z - 0.125);
    g.faced_block(
        backing,
        vec3(0.91, 1.82, 0.07),
        rgb(0x715239),
        Finish::Timber,
    );
    for i in 0..5 {
        let xx = x - 0.423 + 0.171 * (i as f32 + 0.5);
        let c = mix(
            rgb(0xad7b4b),
            rgb(0xc7975c),
            0.40 + 0.35 * (i as f32 * 2.06).sin(),
        );
        hewn(
            g,
            s.p(xx, 0.02, z - 0.066),
            s.p(xx + 0.004 * (i as f32).sin(), 1.765, z - 0.066),
            0.163,
            0.057,
            c,
        );
    }
    for xx in [x - 0.496, x + 0.496] {
        vertical(g, s.p(xx, 0.032, z + 0.002), 1.775, 0.11, 0.16, 0xab7c50);
        let toward = (x - xx).signum();
        let a = s.p(xx + toward * 0.056, 0.038, z + 0.066);
        let b = a + Vec3::Y * 1.700;
        let reveal = vec3(toward * 0.020, 0., -0.089);
        g.wood((a + b) * 0.5, Vec3::Y, |g| {
            g.quad(
                a,
                b,
                b + reveal,
                a + reveal,
                lit(rgb(0xc69866), vec3(toward, 0., 0.33)),
            )
        });
        hewn(
            g,
            a + vec3(0., 0.002, -0.012),
            b - Vec3::Z * 0.012,
            0.019,
            0.024,
            rgb(0xcda375),
        );
    }
    let inner_head = s.p(x, 1.729, z + 0.029);
    hewn(
        g,
        inner_head - Vec3::X * 0.435,
        inner_head + Vec3::X * 0.435,
        0.063,
        0.041,
        rgb(0xa88259),
    );
    hewn(
        g,
        s.p(x - 0.577, 1.81, z + 0.022),
        s.p(x + 0.579, 1.821, z + 0.022),
        0.204,
        0.15,
        oak,
    );
    hewn(
        g,
        s.p(x - 0.605, 1.897, z + 0.050),
        s.p(x + 0.611, 1.904, z + 0.050),
        0.154,
        0.042,
        rgb(0xc39968),
    );
    for xx in [x - 0.489, x + 0.489] {
        iron(
            g,
            s.p(xx, 1.826, z + 0.12),
            s.p(xx, 1.826, z + 0.132),
            0.021,
            0x907451,
        );
    }
    hewn(
        g,
        s.p(x - 0.426, 1.07, z - 0.012),
        s.p(x + 0.424, 1.07, z - 0.012),
        0.036,
        0.10,
        rgb(0xa97645),
    );
    hewn(
        g,
        s.p(x - 0.426, 0.29, z - 0.012),
        s.p(x + 0.424, 0.287, z - 0.012),
        0.036,
        0.092,
        rgb(0x9d7049),
    );
    for y in [0.30, 1.08] {
        let peg = s.p(x - 0.406, y, z + 0.020);
        g.branch(
            peg - Vec3::Y * 0.047,
            peg + Vec3::Y * 0.047,
            0.017,
            0.017,
            rgb(0x75664c),
        );
        let tip = peg + vec3(0.133, 0., 0.002);
        g.quad(
            peg - Vec3::Y * 0.023,
            tip - Vec3::Y * 0.010,
            tip + Vec3::Y * 0.010,
            peg + Vec3::Y * 0.023,
            rgb(0x806c50),
        );
        for xx in [x - 0.35, x + 0.33] {
            iron(
                g,
                s.p(xx, y, z + 0.007),
                s.p(xx, y, z + 0.022),
                0.015,
                0x665744,
            );
        }
    }
    let latch = s.p(x + 0.24, 0.89, z + 0.002);
    let plate = rgb(0x71634c);
    g.block(latch, vec3(0.066, 0.099, 0.034), plate);
    for flip in [-1., 1.] {
        let end = latch + vec3(0., flip * 0.049, 0.018);
        g.face(
            end - Vec3::X * 0.032,
            end + Vec3::X * 0.032,
            end + Vec3::Y * flip * 0.037,
            plate,
        );
        iron(
            g,
            end + Vec3::Y * flip * 0.01,
            end + vec3(0., flip * 0.01, 0.009),
            0.008,
            0x9a8969,
        );
    }
    oval_ring(
        g,
        latch + vec3(0., -0.043, 0.046),
        0.041,
        0.061,
        0.010,
        0x514c3e,
    );
    let ground = s.ground(s.p(x, 0., z + 0.51));
    let drop = s.0.y - ground;
    let ht = (drop + 0.13).max(0.13);
    g.masonry(
        s.p(x, -0.5 * ht + 0.012, z + 0.204),
        vec3(1.15, ht, 0.54),
        rgb(0xbbad99),
        0.062,
    );
    let floor = (ground - s.0.y + 0.04).min(-0.05);
    g.masonry(
        s.p(x + 0.039, floor - 0.07, z + 0.51),
        vec3(1.02, 0.15, 0.32),
        rgb(0xc4b6a0),
        0.06,
    );
}

fn window(g: &mut Geometry, s: Site, z: f32) {
    let x = 0.875;
    let w = 0.99;
    let low = 0.80;
    let high = 1.66;
    let wood = rgb(0xbd905e);
    g.faced_block(
        s.p(x, (low + high) * 0.5, z - 0.134),
        vec3(w, high - low, 0.049),
        rgb(0x605f47),
        Finish::Timber,
    );
    glass(
        g,
        s.p(x - w * 0.5 + 0.037, low + 0.025, z - 0.099),
        w - 0.074,
        high - low - 0.05,
    );
    for xx in [x - w * 0.5 + 0.024, x + w * 0.5 - 0.024] {
        vertical(
            g,
            s.p(xx, low + 0.013, z - 0.077),
            high - low - 0.022,
            0.058,
            0.070,
            0xb99058,
        );
    }
    for y in [low + 0.035, high - 0.035] {
        hewn(
            g,
            s.p(x - w * 0.5, y, z - 0.074),
            s.p(x + w * 0.5, y, z - 0.074),
            0.073,
            0.06,
            wood,
        );
    }
    vertical(
        g,
        s.p(x + 0.013, low + 0.045, z - 0.043),
        high - low - 0.09,
        0.051,
        0.050,
        0xbd935b,
    );
    hewn(
        g,
        s.p(x - w * 0.5 + 0.052, 1.275, z - 0.049),
        s.p(x + w * 0.5 - 0.052, 1.275, z - 0.049),
        0.048,
        0.048,
        wood,
    );
    for xx in [x - w * 0.5 - 0.026, x + w * 0.5 + 0.026] {
        vertical(
            g,
            s.p(xx, low - 0.016, z + 0.013),
            high - low + 0.075,
            0.081,
            0.135,
            0xac8153,
        );
    }
    hewn(
        g,
        s.p(x - 0.61, high + 0.057, z + 0.022),
        s.p(x + 0.606, high + 0.065, z + 0.022),
        0.167,
        0.112,
        rgb(0xb98d58),
    );
    hewn(
        g,
        s.p(x - 0.61, low - 0.018, z + 0.055),
        s.p(x + 0.61, low - 0.018, z + 0.055),
        0.228,
        0.097,
        rgb(0xc69b68),
    );
    for side in [-1., 1.] {
        let core = s.p(x + side * 0.373, low - 0.067, z + 0.028);
        hewn(
            g,
            core + vec3(0., -0.090, -0.031),
            core + vec3(0., 0.026, 0.072),
            0.071,
            0.063,
            rgb(0xb78e5d),
        );
        let edge = x + side * (w * 0.5 - 0.004);
        let a = s.p(edge, low + 0.023, z - 0.080);
        let b = s.p(edge, high - 0.012, z - 0.080);
        let outward = vec3(side * 0.038, 0., 0.117);
        g.wood((a + b) * 0.5, Vec3::Y, |g| {
            g.quad(
                a,
                b,
                b + outward,
                a + outward,
                lit(rgb(0xc2a072), vec3(-side, 0., 0.5)),
            )
        });
        let hinge = s.p(x + side * (w * 0.5 + 0.082), low + 0.032, z + 0.089);
        shutter(g, hinge, side, high - low - 0.045);
    }
}

fn shutter(g: &mut Geometry, hinge: Vec3, side: f32, h: f32) {
    let angle: f32 = if side < 0. { 0.12 } else { 0.35 };
    let along = vec3(side * angle.cos(), 0., angle.sin());
    let normal = vec3(-side * angle.sin(), 0., angle.cos());
    let p = |x: f32, y: f32, z: f32| hinge + along * x + Vec3::Y * y + normal * z;
    for i in 0..3 {
        let a = 0.007 + i as f32 * 0.101;
        let b = a + 0.097;
        let top = h + 0.009 * (i as f32 * 2.7 + side).sin();
        let c = mix(rgb(0xb29a69), rgb(0xd1b980), 0.28 + 0.19 * i as f32);
        g.wood(p((a + b) * 0.5, top * 0.5, 0.), Vec3::Y, |g| {
            g.quad(
                p(a, 0., 0.),
                p(b, 0., 0.),
                p(b, top, 0.),
                p(a, top, 0.),
                lit(c, normal),
            );
            g.quad(
                p(a, 0., 0.),
                p(a, top, 0.),
                p(a, top, -0.040),
                p(a, 0., -0.040),
                lit(c, -along),
            );
            g.quad(
                p(b, 0., 0.),
                p(b, 0., -0.040),
                p(b, top, -0.040),
                p(b, top, 0.),
                lit(c, along),
            );
            g.quad(
                p(a, top, 0.),
                p(b, top, 0.),
                p(b, top, -0.040),
                p(a, top, -0.040),
                lit(c, Vec3::Y),
            );
            g.quad(
                p(a, 0., -0.040),
                p(b, 0., -0.040),
                p(b, top, -0.040),
                p(a, top, -0.040),
                lit(c, -normal),
            );
        });
    }
    for y in [0.136, h - 0.133] {
        hewn(
            g,
            p(-0.004, y, 0.018),
            p(0.317, y + 0.005 * side, 0.018),
            0.045,
            0.068,
            rgb(0xa48c60),
        );
        for u in [0.049, 0.254] {
            iron(g, p(u, y, 0.040), p(u, y, 0.050), 0.011, 0x837457);
        }
        g.branch(
            p(-0.01, y - 0.043, 0.018),
            p(-0.01, y + 0.043, 0.018),
            0.014,
            0.014,
            rgb(0x8a7959),
        );
    }
}
// Exposed render sits inside an irregular lip of limewash. A few sections of
// the remaining skin have curled far enough to reveal a warmer underside.
fn flaking_plaster(g: &mut Geometry, center: Vec3, rx: f32, ry: f32, seed: f32) {
    let outline = [
        (-1., 0.),
        (-0.78, -0.24),
        (-0.81, -0.55),
        (-0.40, -0.66),
        (-0.05, -0.93),
        (0.26, -0.69),
        (0.55, -0.76),
        (0.59, -0.37),
        (0.83, -0.22),
        (0.93, 0.09),
        (0.66, 0.22),
        (0.79, 0.54),
        (0.42, 0.50),
        (0.31, 0.87),
        (-0.07, 0.66),
        (-0.35, 0.83),
        (-0.44, 0.49),
        (-0.82, 0.44),
    ];
    let vertex = |i: usize, scale: f32| {
        let i = i % outline.len();
        let (xx, yy) = outline[i];
        let j = 1. + 0.15 * (i as f32 * 4.61 + seed * 2.31).sin();
        center + vec3((xx + yy * 0.16) * rx * scale * j, yy * ry * scale * j, 0.)
    };
    g.surfaced(Finish::Stone, |g| {
        for i in 0..outline.len() {
            let a = vertex(i, 1.);
            let b = vertex(i + 1, 1.);
            let base = mix(
                rgb(0xc5ae88),
                rgb(0xd2bc93),
                0.41 + 0.16 * (seed + i as f32).sin(),
            );
            g.face(center, a, b, base);
            let nw = (a + b) * 0.5 - center;
            if nw.y > 0. || nw.x < -rx * 0.34 {
                let outer1 = vertex(i, 1.077) + Vec3::Z * 0.003;
                let outer2 = vertex(i + 1, 1.077) + Vec3::Z * 0.003;
                let curl = |k: usize| {
                    let phase = (k % outline.len()) as f32 * 1.31 + seed;
                    Vec3::Z * (0.011 + 0.006 * phase.sin())
                };
                let folded_a = a + curl(i);
                let folded_b = b + curl(i + 1);
                g.quad(folded_a, folded_b, outer2, outer1, rgb(0xe9d7b1));
                g.quad(a, b, folded_b, folded_a, rgb(0xab997c));
            }
        }
    });
    if rx > 0.20 {
        let at = |x: f32, y: f32, z: f32| center + vec3(x * rx, y * ry, z);
        let a = at(-0.38, 0.68, 0.005);
        let b = at(-0.08, 0.65, 0.005);
        let edge = at(-0.19, 0.41, 0.025);
        let tip = at(-0.07, 0.32, 0.036);
        g.face(a, b, edge, rgb(0xe3d1ae));
        g.face(b, tip, edge, rgb(0xeeddb7));
        g.face(edge, tip, tip - Vec3::Z * 0.011, rgb(0xbca583));
    }
}
