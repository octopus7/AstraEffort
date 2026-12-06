use crate::{geometry::*, terrain::*};
use macroquad::prelude::*;
use std::f32::consts::TAU;

fn tree(g: &mut Geometry, x: f32, z: f32, s: f32, rng: &mut Rng) {
    let foot = vec3(x, height(x, z) - 0.06, z);
    let trunk = rgb(0x9a7857);
    let fork = foot + vec3(-0.12, 2.1, 0.08) * s;
    let joint = foot + vec3(0.07, 0.95, -0.04) * s;
    g.branch(foot, joint, 0.34 * s, 0.23 * s, trunk);
    g.branch(joint - Vec3::Y * 0.04 * s, fork, 0.23 * s, 0.15 * s, trunk);
    for i in 0..5 {
        let a = TAU * i as f32 / 5. + rng.range(-0.25, 0.25);
        let radial = vec3(a.cos(), 0., a.sin());
        let mut end = foot + radial * rng.range(0.53, 0.91) * s;
        end.y = height(end.x, end.z);
        g.branch(
            end - Vec3::Y * 0.04,
            foot + Vec3::Y * 0.29 * s,
            0.025 * s,
            0.20 * s,
            trunk,
        );
        let tip = fork + (radial * rng.range(0.74, 1.36) + Vec3::Y * rng.range(0.68, 1.42)) * s;
        g.branch(fork - Vec3::Y * 0.33 * s, tip, 0.19 * s, 0.075 * s, trunk);
        let col = mix(rgb(0x78934c), rgb(0xacca65), rng.unit());
        for j in 0..4 {
            let t = a + j as f32 * 1.54;
            let offset = vec3(t.cos() * 1.1, 0.61 + 0.32 * (t * 2.).sin(), t.sin() * 1.04);
            g.ellipsoid(
                tip + offset * s,
                vec3(0.47, 0.36, 0.45) * s,
                tint(col, 1.06),
                t,
                0.16 * s,
                7,
            );
        }
        g.ellipsoid(
            tip + Vec3::Y * 0.42 * s,
            vec3(1.33, 1.07, 1.23) * s,
            col,
            a,
            0.14 * s,
            9,
        );
        g.ellipsoid(
            tip + radial * 0.69 * s,
            vec3(0.82, 0.66, 0.77) * s,
            tint(col, 0.95),
            a + 0.4,
            0.17 * s,
            8,
        );
    }
    g.ellipsoid(
        fork + vec3(-0.18, 2.02, 0.05) * s,
        vec3(1.42, 1.13, 1.35) * s,
        rgb(0xadbf61),
        1.7,
        0.16 * s,
        10,
    );
}
fn tuft(g: &mut Geometry, p: Vec3, h: f32, rng: &mut Rng) {
    let base = mix(rgb(0x74904a), rgb(0x97a74e), rng.unit());
    let tips = mix(rgb(0xaecc66), rgb(0xd4d178), rng.unit());
    for _ in 0..6 {
        let theta = rng.range(0., TAU);
        let dir = vec3(theta.cos(), 0., theta.sin());
        let root = p + dir * rng.range(0., 0.08);
        let high = h * rng.range(0.62, 1.22);
        let side = vec3(-dir.z, 0., dir.x) * high * rng.range(0.07, 0.14);
        let mid = root + Vec3::Y * high * 0.65 + dir * high * 0.23;
        let tip = root + Vec3::Y * high + dir * high * rng.range(0.38, 0.82);
        let a = vert(root - side, base, 0.);
        let b = vert(root + side, base, 0.);
        let c = vert(mid + side * 0.61, mix(base, tips, 0.64), high * 0.16);
        let d = vert(mid - side * 0.61, mix(base, tips, 0.42), high * 0.16);
        g.tri([a, b, c]);
        g.tri([a, c, d]);
        g.tri([d, c, vert(tip, tips, high * 0.48)]);
    }
}
fn flower(g: &mut Geometry, p: Vec3, rng: &mut Rng) {
    let h = rng.range(0.16, 0.31);
    let center = p + Vec3::Y * h;
    let stem = rgb(0x7f9955);
    g.tri([
        vert(p - Vec3::X * 0.009, stem, 0.),
        vert(p + Vec3::X * 0.009, stem, 0.),
        vert(center, stem, 0.08),
    ]);
    for j in 0..5 {
        let a = TAU * j as f32 / 5.;
        let d = vec3(a.cos(), 0.2, a.sin());
        let side = vec3(-d.z, 0., d.x) * 0.017;
        let middle = center + d * 0.029;
        let ivory = rgb(0xfff0c9);
        let v = |pos| vert(pos, ivory, 0.08);
        g.tri([v(center), v(middle - side), v(middle + side)]);
        g.tri([v(middle - side), v(middle + d * 0.024), v(middle + side)]);
    }
}
// A sedge fan has a shaded central fold and an arch that reaches over the soil.
fn sedge(g: &mut Geometry, root: Vec3, size: f32, lean: f32, rng: &mut Rng) {
    let phase = rng.range(0., TAU);
    let base = mix(rgb(0x485e35), rgb(0x748739), rng.unit());
    let tip = mix(rgb(0xa5c64c), rgb(0xdadd67), rng.unit());
    for i in 0..10 {
        let a = phase + i as f32 * 2.4 + rng.range(-0.3, 0.3);
        let dir = vec3(a.cos(), 0., a.sin() + lean).normalize();
        let across = vec3(-dir.z, 0., dir.x);
        let scale = size * rng.range(0.62, 1.22);
        let width = scale * rng.range(0.058, 0.103);
        let start = root + dir * rng.range(0.01, 0.09) * size;
        let fan = dir * scale * rng.range(0.51, 1.08);
        let drop = rng.range(0.43, 0.98);
        let row = |t: f32| {
            let pos = start + fan * t * t + Vec3::Y * scale * (1.87 * t - drop * t * t);
            let radius = width * (1. - t) * (0.60 + 2.9 * t);
            let ridge = pos - dir * radius * 0.46;
            let c = mix(base, tip, t.powf(0.7));
            let wind = scale * 0.30 * t * t;
            [
                vert(pos - across * radius, tint(c, 0.92), wind),
                vert(ridge, c, wind),
                vert(pos + across * radius, tint(c, 1.06), wind),
            ]
        };
        let mut lower = row(0.);
        for t in [0.42, 0.76, 1.] {
            let upper = row(t);
            for k in 0..2 {
                g.tri([lower[k], lower[k + 1], upper[k]]);
                if t < 1. {
                    g.tri([lower[k + 1], upper[k + 1], upper[k]]);
                }
            }
            lower = upper;
        }
    }
}
fn shoreline_grasses(g: &mut Geometry) {
    let mut rng = Rng::new(76321);
    let mut covered = Geometry::default();
    for near in [true, false] {
        let sign = if near { 1. } else { -1. };
        for _ in 0..94 {
            let x = rng.range(-9.4, 9.4);
            let reach = if near {
                rng.range(0.20, 2.05)
            } else {
                rng.range(0.43, 1.00)
            };
            let z = creek(x) + sign * (bank_width(x, near) + reach);
            let pocket = (x * 1.39 + sign * 0.8).sin() * 0.55 + (x * 0.68 - z * 0.77).cos() * 0.45;
            if pocket < -0.32 && reach < 1.20 {
                continue;
            }
            let size = rng.range(0.22, 0.46) * (0.88 + 0.19 * pocket);
            for _ in 0..4 {
                let px = x + rng.range(-0.39, 0.39);
                let pz = z + rng.range(-0.18, 0.18);
                if under_building(px, pz) || path_dist(px, pz) < 0.54 || height(px, pz) < 0.025 {
                    continue;
                }
                let root = vec3(px, height(px, pz) - 0.034, pz);
                let meadow = if crate::ruin::inside(vec2(px, pz), 0.23) {
                    &mut covered
                } else {
                    &mut *g
                };
                sedge(
                    meadow,
                    root,
                    size * rng.range(0.62, 1.12),
                    -sign * 0.61,
                    &mut rng,
                );
            }
        }
    }
}
pub fn build(g: &mut Geometry, rng: &mut Rng) {
    shoreline_grasses(g);
    for (x, z, size) in TREES {
        tree(g, x, z, size, rng);
    }
    // Bedrock and scrub frame the small spring at the upstream edge.
    for i in 0..17 {
        let z = creek(-9.6) + (i as f32 - 8.) * 0.31;
        let x = rng.range(-9.79, -9.32);
        let r = rng.range(0.36, 0.75);
        let y = height(x, z);
        g.ellipsoid(
            vec3(x, y + 0.19, z),
            vec3(0.42, r, r * 1.12),
            rgb(0xafab92),
            i as f32,
            0.,
            8,
        );
    }
    for (x, z, r) in [
        (-8.9, -4.9, 0.81),
        (-7.9, -6.0, 0.68),
        (-7.0, -8.0, 0.79),
        (5.4, -3.7, 0.58),
        (7.6, -2.5, 0.60),
        (6.9, -1.7, 0.47),
        (-6.6, 1.7, 0.52),
        (-7.4, 2.1, 0.63),
        (-1.5, -8.2, 0.68),
        (8.2, 4.9, 0.56),
    ] {
        for i in 0..6 {
            let a = i as f32 * 1.3;
            let p = vec2(x + a.cos() * r * 0.6, z + a.sin() * r * 0.5);
            let c = mix(rgb(0x6b9153), rgb(0xa4b968), rng.unit());
            if crate::ruin::inside(vec2(x, z), r) {
                continue;
            }
            g.ellipsoid(
                vec3(p.x, height(p.x, p.y) + r * 0.27, p.y),
                vec3(0.66, 0.62, 0.67) * r,
                c,
                a,
                0.07,
                7,
            );
        }
    }
    for (cx, cz) in [(-3.0, 2.4), (3.0, 4.6), (-5.1, -4.4), (1.7, -2.9)] {
        for _ in 0..19 {
            let x = cx + rng.range(-0.47, 0.47);
            let z = cz + rng.range(-0.34, 0.34);
            let root = vec3(x, height(x, z), z);
            let h = rng.range(0.27, 0.47);
            if (x - (HOUSE.x - 0.82)).abs() < 0.59 && (z - (HOUSE.y + 1.76)).abs() < 0.40 {
                continue;
            }
            let tip = root + vec3(0.03, h, 0.);
            let stem = rgb(0x789453);
            g.tri([
                vert(root - Vec3::X * 0.011, stem, 0.),
                vert(root + Vec3::X * 0.011, stem, 0.),
                vert(tip, stem, 0.09),
            ]);
            for j in 0..4 {
                let c = mix(rgb(0xa182ae), rgb(0xe0bfd4), j as f32 / 4.);
                g.ellipsoid(
                    tip - Vec3::Y * j as f32 * 0.027,
                    vec3(0.025, 0.034, 0.024),
                    c,
                    j as f32,
                    0.09,
                    5,
                );
            }
        }
    }
    // Keep the established seeded meadow layout when covering a few tufts
    // with the new floor: consume their normal random choices off-scene.
    let mut covered_tufts = Geometry::default();
    for _ in 0..4600 {
        let x = rng.range(-9.92, 9.92);
        let z = rng.range(-9.92, 9.92);
        if under_building(x, z) || rng.unit() > grass_cover(x, z) {
            continue;
        }
        let patch = (1.6 * x + 0.8 * z).sin() * (1.5 * z).cos();
        if patch < 0.1 && rng.unit() < 0.63 {
            continue;
        }
        let y = height(x, z);
        let h = rng.range(0.12, 0.31) * (1. + 0.22 * patch);
        let p = vec3(x, y - 0.027, z);
        let meadow = if crate::ruin::inside(vec2(x, z), 0.14) {
            &mut covered_tufts
        } else {
            &mut *g
        };
        tuft(meadow, p, h, rng);
        if patch > 0.35 && rng.unit() < 0.3 {
            flower(meadow, p, rng);
        }
    }
    for _ in 0..950 {
        let x = rng.range(-9.92, 9.92);
        let near = rng.unit() < 0.70;
        let sign = if near { 1. } else { -1. };
        let z = creek(x) + sign * (bank_width(x, near) + rng.range(-1.25, 0.77));
        if grass_cover(x, z) > 0.55 {
            continue;
        }
        let y = height(x, z);
        let gradient = slope(x, z);
        if gradient > 0.85 {
            continue;
        }
        let scale = if rng.unit() < 0.055 {
            rng.range(0.19, 0.4)
        } else {
            rng.range(0.033, 0.124)
        };
        let c = mix(rgb(0xb59889), rgb(0xf1d2aa), rng.unit());
        g.ellipsoid(
            vec3(x, y - gradient * scale * 0.57, z),
            vec3(scale * 1.38, scale * 0.40, scale),
            c,
            rng.range(0., TAU),
            0.,
            7,
        );
    }
    let stone = stream_rock();
    g.ellipsoid(
        vec3(stone.x, -0.11, stone.y),
        vec3(0.43, 0.32, 0.30),
        rgb(0xd5b69c),
        2.6,
        0.,
        10,
    );
}
