use super::riverstone;
use crate::{geometry::*, terrain::*};
use macroquad::prelude::*;
use std::f32::consts::TAU;

/// Bedded rock splits along an almost horizontal seam. Its downstream face
/// stands out of the lower pool while the back disappears into the upper bed.
fn ledge(g: &mut Geometry, x: f32, lateral: f32, size: Vec2, crest: f32, seed: f32) {
    const N: usize = 10;
    let z = creek(x) + lateral;
    let center = vec3(x, crest, z);
    let yaw = 0.19 * (seed * 1.9).sin() - 0.15;
    let axes = Mat2::from_angle(yaw);
    let stone = mix(rgb(0x918575), rgb(0xa9a296), 0.5 + 0.48 * seed.sin());
    let outline = |i: usize, ring: usize| {
        let t = (i % N) as f32 * TAU / N as f32 + seed * 0.12;
        let co = vec2(t.cos(), t.sin());
        let squared = co.signum() * co.abs().powf(0.74);
        let split = 1. + 0.069 * (3. * t + seed).sin() + 0.068 * (5. * t + 1.5 * seed).cos();
        let (scale, y) = [
            (0.87, -0.50),
            (1.05, -0.22),
            (0.97, -0.17),
            (1.02, -0.12),
            (0.84, -0.025),
            (0.50, 0.018),
        ][ring];
        let off = axes * (squared * size * split * scale);
        center
            + vec3(
                off.x,
                y - off.x * 0.115 + 0.049 * (2. * t + seed).sin(),
                off.y,
            )
    };
    let face = |g: &mut Geometry, a: Vec3, b: Vec3, c: Vec3, color: Color| {
        let mut n = (b - a).cross(c - a).normalize_or_zero();
        if n.dot((a + b + c) / 3. - (center - Vec3::Y * 0.22)) < 0. {
            n = -n;
        }
        g.tri([a, b, c].map(|p| {
            let mut v = vert(p, lit(color, n), 0.);
            v.uv = vec2(p.x + p.z * 0.19, p.y + p.z * 0.69) + seed;
            v.normal.x = -10.;
            v.normal.y = n.y.max(0.);
            v
        }));
    };
    for i in 0..N {
        for ring in 0..5 {
            let a = outline(i, ring);
            let b = outline(i + 1, ring);
            let d = outline(i, ring + 1);
            let c = outline(i + 1, ring + 1);
            let moisture = smooth(-0.18, 0.03, a.y - water_level(a.x, a.z));
            let color = if ring >= 4 {
                tint(stone, 1.04)
            } else if ring == 1 {
                tint(stone, 0.72)
            } else {
                tint(stone, 0.78 + 0.22 * moisture)
            };
            face(g, a, d, b, color);
            face(g, b, d, c, color);
        }
        let top = center + vec3(-0.11 * size.x, 0.038, 0.14 * size.y);
        face(g, outline(i, 5), top, outline(i + 1, 5), tint(stone, 1.04));
    }
    if lateral.abs() > 0.61 && (x * 1.8 + lateral).cos() > -0.65 {
        // Seat these rosettes on actual upper-face triangles.
        let top = center + vec3(-0.11 * size.x, 0.038, 0.14 * size.y);
        let k = if lateral > 0. { 2 } else { 7 };
        let root = top * 0.25 + outline(k, 5) * 0.45 + outline(k + 1, 5) * 0.30;
        rushes(g, root - Vec3::Y * 0.008, size.y * 0.90, seed);
    }
}

fn rushes(g: &mut Geometry, base: Vec3, height: f32, seed: f32) {
    let mut rng = Rng::new(seed.to_bits() ^ 0x58c612);
    for i in 0..13 {
        let a = seed + i as f32 * 2.40 + rng.range(-0.24, 0.24);
        let dir = vec3(a.cos(), 0., a.sin());
        let cross = vec3(-a.sin(), 0., a.cos());
        let h = height * rng.range(0.44, 1.15);
        let len = h * rng.range(0.29, 0.90);
        let w = h * rng.range(0.025, 0.069);
        let plant = mix(rgb(0x537846), rgb(0xa2b85b), rng.unit());
        let root = base + dir * rng.range(0., h * 0.10);
        let section = |t: f32| {
            let mid = root + Vec3::Y * (h * (1.67 * t - 0.79 * t * t)) + dir * (len * t * t);
            let wide = w * (0.10 + 0.95 * (std::f32::consts::PI * t).sin()) * (1. - t);
            let v = |p, s| vert(p, tint(plant, s * (0.69 + 0.34 * t)), 0.076 * t * t);
            [
                v(mid - cross * wide, 0.86),
                v(mid + Vec3::Y * wide * 0.48, 1.07),
                v(mid + cross * wide, 0.99),
            ]
        };
        let mut prev = section(0.);
        for t in [0.24, 0.57, 0.82, 1.] {
            let next = section(t);
            for j in 0..2 {
                g.tri([prev[j], next[j], prev[j + 1]]);
                g.tri([prev[j + 1], next[j], next[j + 1]]);
            }
            prev = next;
        }
    }
}
pub(super) fn build(g: &mut Geometry) {
    // Alternating noses constrict the three lips and leave the plunge pools open.
    for (x, z, sx, sz, above) in [
        (-11.91, -0.26, 0.74, 0.54, 0.38),
        (-11.83, 0.55, 0.76, 0.64, 0.28),
        (-11.53, -0.87, 0.74, 0.62, 0.58),
        (-11.22, 0.97, 0.83, 0.56, 0.46),
        (-10.86, -1.15, 0.86, 0.64, 0.40),
        (-10.54, 0.86, 0.70, 0.57, 0.24),
        (-10.36, -0.85, 0.84, 0.56, 0.33),
        (-9.94, -0.72, 0.74, 0.62, 0.26),
        (-9.88, 0.88, 0.64, 0.53, 0.18),
        (-9.70, -0.52, 0.52, 0.33, 0.085),
        (-9.50, 0.65, 0.47, 0.38, 0.16),
        (-9.15, -0.98, 0.67, 0.60, 0.25),
        (-8.84, -0.62, 0.50, 0.43, 0.14),
        (-8.80, 0.95, 0.76, 0.46, 0.12),
        (-8.56, 0.57, 0.43, 0.32, 0.09),
        (-8.10, -0.89, 0.58, 0.42, 0.17),
        (-7.85, 0.77, 0.43, 0.37, 0.08),
        (-7.63, -0.69, 0.46, 0.30, 0.10),
        (-7.39, 0.90, 0.47, 0.36, 0.09),
    ] {
        let crest = water_level(x - 0.18, creek(x) + z) + above;
        ledge(g, x, z, vec2(sx, sz), crest, x * 2.7 + z);
    }
    let mut rng = Rng::new(0x149eca);
    for i in 0..68 {
        let x = rng.range(-12.3, -7.32);
        let side = if i % 2 == 0 { 1. } else { -1. };
        let z = creek(x) + side * rng.range(1.06, 2.20);
        let floor = if x < -EDGE {
            crate::horizon::ground_level(vec2(x, z))
        } else {
            height(x, z)
        };
        rushes(
            g,
            vec3(x, floor - 0.014, z),
            rng.range(0.17, 0.47),
            rng.range(0., 9.),
        );
    }
    for i in 0..60 {
        let x = rng.range(-9.94, -6.85);
        let sign = if i % 2 == 0 { 1. } else { -1. };
        let z = creek(x) + sign * rng.range(0.56, 1.38);
        let r = rng.range(0.076, 0.27);
        let base = height(x, z);
        riverstone(
            g,
            vec3(x, base + 0.013, z),
            vec3(r * 1.25, r * 0.80, r),
            rng.range(-0.6, 0.45),
            rng.range(0., 6.),
            mix(rgb(0x9a928a), rgb(0xc2b694), rng.unit()),
        );
    }
}
