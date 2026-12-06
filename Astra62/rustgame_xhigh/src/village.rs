use crate::{geometry::*, terrain::*};
use macroquad::prelude::*;

fn window(g: &mut Geometry, p: Vec3, w: f32, h: f32) {
    let oak = rgb(0x99704d);
    g.faced_block(p, vec3(w + 0.13, h + 0.14, 0.09), oak, Finish::Timber);
    g.block(p + Vec3::Z * 0.06, vec3(w, h, 0.045), rgb(0x456563));
    g.block(p + Vec3::Z * 0.09, vec3(0.055, h, 0.04), oak);
    g.block(p + Vec3::Z * 0.09, vec3(w, 0.055, 0.04), oak);
    g.block(
        p + vec3(0., -h * 0.53, 0.09),
        vec3(w + 0.24, 0.09, 0.22),
        rgb(0xa17a52),
    );
    for side in [-1., 1.] {
        let shutter = p + vec3(side * (w * 0.68 + 0.09), 0., 0.);
        g.faced_block(
            shutter,
            vec3(w * 0.31, h, 0.08),
            rgb(0x82907a),
            Finish::Timber,
        );
        for level in [-0.35, 0.35] {
            g.block(
                shutter + vec3(0., level * h, 0.06),
                vec3(w * 0.34, 0.05, 0.04),
                rgb(0x646f60),
            );
        }
    }
}
fn home(g: &mut Geometry, site: Vec2, shed: bool, rng: &mut Rng) {
    let (w, d, h, rise) = if shed {
        (2.25, 1.8, 1.66, 0.76)
    } else {
        (3.9, 3.0, 2.2, 1.16)
    };
    let y = height(site.x, site.y);
    let origin = vec3(site.x, y, site.y);
    let wall = if shed { rgb(0xb79165) } else { rgb(0xf1d4a1) };
    let wood = rgb(0xb68a57);
    let dark = rgb(0x806347);
    g.faced_block(
        origin + Vec3::Y * 0.02,
        vec3(w + 0.09, 0.48, d + 0.09),
        rgb(0x938977),
        Finish::Stone,
    );
    let facing = if shed {
        Finish::Timber
    } else {
        Finish::Limewash
    };
    g.faced_block(
        origin + Vec3::Y * (h * 0.5 + 0.15),
        vec3(w, h - 0.20, d),
        wall,
        facing,
    );
    for side in [-1., 1.] {
        let x = side * w * 0.5;
        g.surfaced(facing, |g| {
            g.face(
                origin + vec3(x, h, -d * 0.5),
                origin + vec3(x, h, d * 0.5),
                origin + vec3(x, h + rise, 0.),
                wall,
            )
        });
        for z in [-d * 0.5, d * 0.5] {
            g.faced_block(
                origin + vec3(x, h * 0.5, z),
                vec3(0.15, h, 0.16),
                wood,
                Finish::Timber,
            );
        }
        let eave = h - 0.09;
        let half = d * 0.5 + 0.24;
        let roof =
            |xx: f32, t: f32| origin + vec3(xx, eave + (rise + 0.13) * (1. - t), side * half * t);
        let left = -w * 0.5 - 0.25;
        let right = -left;
        g.quad(
            roof(left, 0.),
            roof(right, 0.),
            roof(right, 1.),
            roof(left, 1.),
            dark,
        );
        // Each course projects over the next, leaving a visible rounded tile lip.
        let rows = if shed { 4 } else { 6 };
        let columns = if shed { 9 } else { 14 };
        let pitch = (right - left) / columns as f32;
        for row in 0..rows {
            for col in -1..columns {
                let shift = (row % 2) as f32 * 0.5;
                let x0 = (left + (col as f32 + shift) * pitch).max(left);
                let x1 = (left + (col as f32 + 1. + shift) * pitch - 0.009).min(right);
                if x1 <= x0 {
                    continue;
                }
                let t0 = row as f32 / rows as f32;
                let t1 = (row + 1) as f32 / rows as f32;
                let base = if shed { rgb(0xb28558) } else { rgb(0xd98262) };
                let tile = tint(
                    base,
                    rng.range(0.88, 1.09) * if side < 0. { 0.86 } else { 1.0 },
                );
                let a = roof(x0, t0) + Vec3::Y * 0.032;
                let b = roof(x1, t0) + Vec3::Y * 0.032;
                let c = roof(x1, t1) + Vec3::Y * 0.042;
                let d = roof(x0, t1) + Vec3::Y * 0.042;
                let nose = (c + d) * 0.5 + vec3(0., 0.008, side * 0.045);
                let upper = |g: &mut Geometry| {
                    g.quad(a, b, c, d, tile);
                    g.face(c, nose, d, tile);
                };
                if shed {
                    g.wood((a + c) * 0.5, d - a, upper)
                } else {
                    g.surfaced(Finish::Tile, upper)
                }
                g.quad(
                    d,
                    nose,
                    nose - Vec3::Y * 0.04,
                    d - Vec3::Y * 0.04,
                    tint(tile, 0.75),
                );
                g.quad(
                    nose,
                    c,
                    c - Vec3::Y * 0.04,
                    nose - Vec3::Y * 0.04,
                    tint(tile, 0.78),
                );
            }
        }
    }
    g.block(
        origin + Vec3::Y * (h + rise + 0.06),
        vec3(w + 0.55, 0.12, 0.17),
        if shed { wood } else { rgb(0xc47556) },
    );
    let front = origin + Vec3::Z * (d * 0.5 + 0.03);
    crate::creepers::facade(g, front, shed);
    if !shed {
        // The largest loss of limewash sits below the window drip line.
        // The other faces retain much smaller, procedural chipped islands.
        let center = origin + vec3(0.83, 0.49, d * 0.5 + 0.004);
        let corner = |u: f32, v: f32| {
            let p = center + vec3((u - 0.5) * 1.15, (0.5 - v) * 0.43, 0.);
            let mut vertex = vert(p, lit(wall, Vec3::Z), 0.);
            vertex.uv = vec2(u, v);
            vertex.normal.x = -6.;
            vertex.normal.y = p.y - height(p.x, p.z);
            vertex
        };
        let [a, b, c, e] = [
            corner(0., 0.),
            corner(1., 0.),
            corner(1., 1.),
            corner(0., 1.),
        ];
        g.tri([a, b, c]);
        g.tri([a, c, e]);
    }
    let door = front + vec3(if shed { 0. } else { -0.82 }, 0.83, 0.);
    g.block(door, vec3(0.9, 1.66, 0.13), dark);
    for i in 0..5 {
        g.faced_block(
            door + vec3(-0.31 + i as f32 * 0.155, -0.02, 0.085),
            vec3(0.15, 1.50, 0.05),
            tint(wood, rng.range(0.9, 1.05)),
            Finish::Timber,
        );
    }
    g.block(
        door + vec3(0.24, -0.06, 0.14),
        Vec3::splat(0.065),
        rgb(0x4d5246),
    );
    g.faced_block(
        door + vec3(0., -0.78, 0.23),
        vec3(1.05, 0.17, 0.62),
        rgb(0xb0a18b),
        Finish::Stone,
    );
    if !shed {
        // Small lean-to on the gable end, with split logs stacked under its eaves.
        let rack = origin + vec3(w * 0.5 + 0.51, 0., 0.28);
        for row in 0..3 {
            for col in 0..(4 - row) {
                let p = rack
                    + vec3(
                        (col as f32 + row as f32 * 0.5 - 1.5) * 0.21,
                        0.14 + row as f32 * 0.18,
                        0.06,
                    );
                g.branch(
                    p - Vec3::Z * 0.38,
                    p + Vec3::Z * rng.range(0.38, 0.46),
                    0.109,
                    0.108,
                    rgb(0xae8152),
                );
            }
        }
        for z in [-0.75, 0.75] {
            g.block(rack + vec3(0.50, 0.72, z), vec3(0.10, 1.62, 0.10), dark);
        }
        for i in 0..10 {
            let z = -0.91 + 0.184 * i as f32;
            let a = rack + vec3(-0.54, 1.93, z);
            let b = rack + vec3(0.68, 1.46, z);
            g.timber(a, b, 0.18, 0.085, tint(wood, rng.range(0.88, 1.07)));
        }
        let barrel = front + vec3(-1.57, 0.02, 0.34);
        g.branch(barrel, barrel + Vec3::Y * 0.33, 0.22, 0.26, wood);
        g.branch(
            barrel + Vec3::Y * 0.33,
            barrel + Vec3::Y * 0.64,
            0.26,
            0.22,
            wood,
        );
        for h in [0.12, 0.48] {
            g.branch(
                barrel + Vec3::Y * h,
                barrel + Vec3::Y * (h + 0.045),
                0.249,
                0.249,
                rgb(0x646961),
            );
        }
        window(g, front + vec3(0.84, 1.15, 0.05), 0.76, 0.79);
        let chimney = origin + vec3(1.13, h + rise - 0.05, -0.35);
        for i in 0..5 {
            g.block(
                chimney + Vec3::Y * (i as f32 * 0.19),
                vec3(0.45, 0.185, 0.44),
                tint(rgb(0xc2ad95), rng.range(0.88, 1.05)),
            );
        }
        g.block(
            chimney + Vec3::Y * 0.91,
            vec3(0.53, 0.14, 0.51),
            rgb(0xa39483),
        );
        // Stone courses around the visible foot of the plaster wall.
        let mut moss_rng = Rng::new(93213);
        for i in 0..12 {
            let x = -w * 0.5 + (i as f32 + 0.5) * w / 12.;
            let stone_height = rng.range(0.23, 0.31);
            g.masonry(
                front + vec3(x, 0.15, 0.02),
                vec3(w / 12. - 0.015, stone_height, 0.13),
                tint(rgb(0xa89b89), rng.range(0.9, 1.04)),
                0.022,
            );
            if [0, 1, 7, 10, 11].contains(&i) {
                crate::creepers::moss_lip(
                    g,
                    front + vec3(x + 0.018, 0.15 + stone_height * 0.5, 0.085),
                    w / 12. * 0.71,
                    &mut moss_rng,
                );
            }
        }
    } else {
        for i in 0..13 {
            let x = (i as f32 - 6.) * 0.174;
            if x.abs() < 0.49 {
                continue;
            }
            g.faced_block(
                front + vec3(x, 0.96, 0.),
                vec3(0.164, 1.36, 0.05),
                tint(wood, rng.range(0.84, 1.04)),
                Finish::Timber,
            );
        }
    }
}
fn bridge(g: &mut Geometry, rng: &mut Rng) {
    let x = BRIDGE_X;
    let z = creek(x);
    let half = 2.62;
    let lo = height(x, z - half) + 0.07;
    let hi = height(x, z + half) + 0.07;
    let deck = |t: f32| lo + (hi - lo) * t + 0.25 * (t * std::f32::consts::PI).sin();
    let wood = rgb(0xc79a65);
    for i in 0..25 {
        let t = (i as f32 + 0.5) / 25.;
        g.block(
            vec3(x, deck(t), z - half + 2. * half * t),
            vec3(rng.range(1.19, 1.25), 0.13, half * 2. / 25. - 0.009),
            tint(wood, rng.range(0.90, 1.07)),
        );
    }
    for side in [-1., 1.] {
        let p = |i: usize| {
            let t = i as f32 / 4.;
            vec3(x + side * 0.54, deck(t), z - half + 2. * half * t)
        };
        for i in 0..5 {
            let a = p(i);
            g.timber(
                a - Vec3::Y * 0.23,
                a + Vec3::Y * 0.79,
                0.10,
                0.12,
                rgb(0x9e7952),
            );
            if i < 4 {
                for level in [-0.12, 0.38, 0.70] {
                    g.timber(
                        a + Vec3::Y * level,
                        p(i + 1) + Vec3::Y * level,
                        0.09,
                        0.085,
                        wood,
                    );
                }
            }
        }
        for i in [1, 3] {
            let a = p(i);
            g.timber(
                vec3(a.x, height(a.x, a.z) - 0.06, a.z),
                a,
                0.14,
                0.16,
                rgb(0x887453),
            );
        }
    }
}
pub fn build(g: &mut Geometry, rng: &mut Rng) {
    home(g, HOUSE, false, rng);
    home(g, SHED, true, rng);
    bridge(g, rng);
    for (start, dir, count) in [
        (vec2(-8., -5.8), vec2(1., 0.04), 3),
        (vec2(-2.2, -7.2), vec2(1., -0.08), 5),
    ] {
        for i in 0..count {
            let p = start + dir * i as f32 * 0.92;
            let base = vec3(p.x, height(p.x, p.y), p.y);
            g.block(base + Vec3::Y * 0.36, vec3(0.11, 0.76, 0.12), rgb(0xac865a));
            if i + 1 < count {
                let q = p + dir * 0.92;
                let next = vec3(q.x, height(q.x, q.y), q.y);
                for h in [0.27, 0.59] {
                    g.timber(
                        base + Vec3::Y * h,
                        next + Vec3::Y * h,
                        0.07,
                        0.08,
                        rgb(0xc59b6a),
                    );
                }
            }
        }
    }
}
