use crate::{geometry::*, terrain::*};
use macroquad::prelude::*;
use std::f32::consts::{PI, TAU};

fn shore(x: f32) -> f32 {
    creek(x) - bank_width(x, false)
}

// Low river stones have a flat seat, polished shoulder and a broad uneven crown.
// The light is interpolated over the shoulder while the broken faces stay visible.
pub fn riverstone(g: &mut Geometry, p: Vec3, size: Vec3, yaw: f32, seed: f32, c: Color) {
    let size = size.max(Vec3::splat(0.008));
    let axes = [
        vec3(yaw.cos(), 0., yaw.sin()),
        vec3(-yaw.sin(), 0., yaw.cos()),
    ];
    let sides = if size.x > 0.42 { 12 } else { 8 };
    let point = |k: usize, ring: usize| {
        let a = (k % sides) as f32 * TAU / sides as f32;
        let (height, radius, tilt) = [
            (-0.27, 0.71, -0.27),
            (0.02, 0.95, 0.08),
            (0.45, 0.99, 0.47),
            (0.78, 0.64, 0.85),
            (0.94, 0.19, 0.98),
        ][ring];
        let q = a + seed + 0.048 * (3. * a + seed * 1.7).sin() + ring as f32 * 0.016;
        let outline = 1. + 0.074 * (3. * a + seed).sin() + 0.047 * (5. * a + seed * 2.).cos();
        let silhouette = |k: f32| k.signum() * k.abs().powf(0.80);
        let dx = silhouette(q.cos());
        let dz = silhouette(q.sin());
        let loc = p
            + (axes[0] * size.x * dx + axes[1] * size.z * dz) * radius * outline
            + Vec3::Y * size.y * (height + 0.11 * dx + 0.048 * (a * 2. + seed).sin());
        let normal = (axes[0] * (dx / size.x) + axes[1] * (dz / size.z)).normalize_or_zero()
            * (1.0_f32 - tilt * tilt).sqrt()
            + Vec3::Y * tilt;
        (loc, normal)
    };
    let draw = |g: &mut Geometry, aa: (Vec3, Vec3), bb: (Vec3, Vec3), cc: (Vec3, Vec3)| {
        let mut plane = (bb.0 - aa.0).cross(cc.0 - aa.0).normalize_or_zero();
        if plane.dot(aa.1 + bb.1 + cc.1) < 0. {
            plane = -plane;
        }
        g.tri([aa, bb, cc].map(|(v, n)| {
            let mut out = vert(v, lit(c, n.lerp(plane, 0.25)), 0.);
            out.uv = vec2(v.x * 0.77 + v.z * 0.36, v.z + v.y * 0.81) + seed;
            out.normal.x = -7.;
            out
        }));
    };
    for k in 0..sides {
        for row in 0..4 {
            let a = point(k, row);
            let b = point(k + 1, row);
            let d = point(k, row + 1);
            let e = point(k + 1, row + 1);
            draw(g, a, b, d);
            draw(g, b, e, d);
        }
        draw(
            g,
            point(k, 4),
            point(k + 1, 4),
            (p + Vec3::Y * (size.y * 0.96), Vec3::Y),
        );
    }
}
fn stones(g: &mut Geometry, rng: &mut Rng) {
    let anchor = stream_rock();
    let bed = height(anchor.x, anchor.y);
    riverstone(
        g,
        vec3(anchor.x, bed + 0.02, anchor.y),
        vec3(0.50, 0.23 - bed, 0.37),
        -0.29,
        3.4,
        rgb(0xb8a48e),
    );
    // Three deposits graded outward from the boulder/slope. Large stones are
    // separated; silt reappears between gravel bars.
    for (cx, side, band, count) in [
        (-6.2, 0.87, 1.7, 72),
        (-1.0, 0.89, 2.65, 138),
        (3.32, 0.96, 2.9, 225),
        (7.9, 0.82, 1.6, 83),
        (-0.52, -0.99, 1.5, 59),
    ] {
        for _ in 0..count {
            let x = cx + (rng.unit() + rng.unit() - 1.) * band;
            let z = creek(x) + side * bank_width(x, side > 0.) + rng.range(-0.64, 0.72);
            let level = height(x, z);
            if slope(x, z) > 1.15 || level > 0.50 {
                continue;
            }
            let r = 0.031 + 0.17 * rng.unit().powi(3);
            let angle = rng.range(-0.48, 0.87);
            let size = vec3(
                r * rng.range(0.98, 1.44),
                r * rng.range(0.39, 0.77),
                r * rng.range(0.69, 1.0),
            );
            let rock = mix(rgb(0x958678), rgb(0xd8bd96), rng.unit());
            riverstone(
                g,
                vec3(x, level - size.y * 0.20, z),
                size,
                angle,
                rng.range(0., TAU),
                rock,
            );
        }
    }
    for (x, o, r) in [
        (-6.8, -0.06, 0.36),
        (-5.72, -0.04, 0.48),
        (-3.72, 0.10, 0.59),
        (-3.21, 0.34, 0.29),
        (-1.87, 0.09, 0.43),
        (-1.32, -0.11, 0.24),
        (2.23, 0.11, 0.29),
        (3.03, 0.02, 0.40),
        (4.92, -0.11, 0.37),
        (5.72, 0.20, 0.33),
        (7.37, -0.06, 0.44),
    ] {
        let z = shore(x) + o;
        let foot = height(x, z);
        riverstone(
            g,
            vec3(x, foot - 0.055, z),
            vec3(r * 1.13, r * 0.82, r * 0.73),
            rng.range(-1., 1.),
            rng.range(0., 6.),
            mix(rgb(0x91847b), rgb(0xb89d84), rng.unit()),
        );
    }
}
fn point_on_scarp(x: f32, y: f32) -> Vec3 {
    let toe = shore(x);
    let (mut lo, mut hi) = (0., 1.67);
    for _ in 0..12 {
        let m = (lo + hi) * 0.5;
        if height(x, toe - m) < y {
            lo = m
        } else {
            hi = m
        }
    }
    vec3(x, y, toe - (lo + hi) * 0.5)
}
fn cut(g: &mut Geometry, x0: f32, span: f32, phase: f32) {
    // The face turns inward beneath the root mat. Each shelf follows the same
    // height field used by the ground so both ends disappear into the scarp.
    let section = |k: usize| {
        let t = k as f32 / 32.;
        let x = x0 + (t - 0.5) * span;
        let taper =
            (PI * t).sin().max(0.).powf(1.32) * (0.56 + 0.44 * mottling(vec2(3.1 * x, phase)));
        let crest = 0.51 + 0.08 * (2.7 * x + phase).sin() + 0.12 * mottling(vec2(5. * x, phase));
        let mut outer = point_on_scarp(x, crest);
        outer.z += 0.16 * taper - 0.028;
        let lip = 0.045 + 0.06 * mottling(vec2(4.4 * x, phase + 1.));
        let low = point_on_scarp(x, crest - 0.24 * taper - 0.055);
        [
            point_on_scarp(x, crest + 0.055) - Vec3::Z * 0.075,
            outer,
            outer - Vec3::Y * lip,
            vec3(x, low.y, low.z + 0.027 * taper - 0.04),
            point_on_scarp(x, low.y - 0.08) - Vec3::Z * 0.06,
        ]
    };
    let row_color = [0xbe916b, 0xb08765, 0x8b6b54, 0xae8461];
    for k in 0..32 {
        let a = section(k);
        let b = section(k + 1);
        for j in 0..4 {
            let tone = tint(
                rgb(row_color[j]),
                0.95 + 0.10 * mottling(vec2(a[j].x * 5., phase)),
            );
            let v = |p: Vec3| {
                let mut v = vert(p, tone, 0.);
                v.uv = vec2(p.x, p.z + 0.55 * p.y);
                v.normal.x = 1.;
                v.normal.y = 0.85;
                v
            };
            g.tri([v(a[j]), v(b[j]), v(a[j + 1])]);
            g.tri([v(b[j]), v(b[j + 1]), v(a[j + 1])]);
        }
    }
}

fn root_path(a: Vec2, b: Vec2, c: Vec2, d: Vec2, t: f32) -> Vec2 {
    let s = 1. - t;
    a * (s * s * s) + b * (3. * s * s * t) + c * (3. * s * t * t) + d * (t * t * t)
}
fn root_strand(
    g: &mut Geometry,
    path: [Vec2; 4],
    start_y: f32,
    radius: f32,
    seed: f32,
) -> Vec<Vec3> {
    let segments = 22;
    let points: Vec<Vec3> = (0..=segments)
        .map(|i| {
            let t = i as f32 / segments as f32;
            let p = root_path(path[0], path[1], path[2], path[3], t);
            let local = height(p.x, p.y);
            let base = height(path[0].x, path[0].y);
            let bed_normal = vec3(
                height(p.x - 0.065, p.y) - height(p.x + 0.065, p.y),
                0.13,
                height(p.x, p.y - 0.065) - height(p.x, p.y + 0.065),
            )
            .normalize();
            let lift = 0.19 + 0.22 * (9. * t + seed).sin();
            let surface = local + radius * lift * (1. - t) / bed_normal.y.max(0.48) - 0.030 * t * t;
            vec3(
                p.x,
                surface
                    + (start_y - base - radius * (0.19 + 0.26 * seed.sin()))
                        * (1. - smooth(0., 0.32, t)),
                p.y,
            )
        })
        .collect();
    let mut last = None;
    let mut side = Vec3::X;
    for (i, &p) in points.iter().enumerate() {
        let t = i as f32 / segments as f32;
        let tangent = (points[(i + 1).min(segments)] - points[i.saturating_sub(1)]).normalize();
        if i == 0 {
            side = tangent
                .cross(if tangent.y.abs() < 0.9 {
                    Vec3::Y
                } else {
                    Vec3::Z
                })
                .normalize();
        }
        side = (side - tangent * tangent.dot(side)).normalize();
        let top = side.cross(tangent).normalize();
        let girth = radius * (1. - t).powf(0.67) + 0.004;
        let ring: [(Vec3, Color); 10] = std::array::from_fn(|k| {
            let a = k as f32 * TAU / 10.;
            let n = side * a.cos() + top * a.sin();
            let flute =
                1. + 0.12 * (a * 3. + 1.1 * t + seed).sin() + 0.075 * (a * 5. - 2.4 * t).cos();
            let loc = p
                + (side * a.cos() * 1.12
                    + top * a.sin() * (0.69 + 0.32 * (1. - smooth(0., 0.25, t))))
                    * girth
                    * flute;
            let c = mix(
                rgb(0x765640),
                rgb(0xb88c5e),
                0.43 + 0.26 * (a * 3. + seed + t).sin() + 0.12 * (a * 5. + t * 2.).cos(),
            );
            (loc, lit(c, n))
        });
        if let Some(prev) = last {
            let prev: [(Vec3, Color); 10] = prev;
            for k in 0..10 {
                let j = (k + 1) % 10;
                let bark = |pair: (Vec3, Color), u: f32, l: f32| {
                    let mut v = vert(pair.0, pair.1, 0.);
                    v.uv = vec2(u + seed, l);
                    v.normal.x = -8.;
                    v
                };
                let u = k as f32 / 10.;
                let u1 = (k + 1) as f32 / 10.;
                let old = (i - 1) as f32 / segments as f32;
                let (a, b, c, d) = (
                    bark(prev[k], u, old),
                    bark(prev[j], u1, old),
                    bark(ring[j], u1, t),
                    bark(ring[k], u, t),
                );
                g.tri([a, b, c]);
                g.tri([a, c, d]);
            }
        }
        last = Some(ring);
    }
    points
}
fn roots(g: &mut Geometry) {
    let tree = BANK_TREE;
    let base = height(tree.x, tree.y);
    for (dx, bow, radius, high, phase) in [
        (-3.02, -0.42, 0.225, 0.74, 0.1),
        (-1.52, 0.21, 0.197, 0.63, 2.5),
        (-0.35, -0.24, 0.158, 0.51, 4.7),
        (1.33, 0.38, 0.226, 0.77, 0.8),
        (2.26, 0.28, 0.125, 0.50, 3.2),
    ] {
        let x = tree.x + dx;
        let target = vec2(x, shore(x) + 0.29);
        let dir = (target - tree).normalize();
        let start = tree + dir * 0.045;
        let path = [
            start,
            tree + dir * 0.57 + dir.perp() * bow,
            vec2(x - bow, shore(x) - 0.60),
            target,
        ];
        let spine = root_strand(g, path, base + high * 0.58, radius, phase);
        for (idx, spread) in [(8, -0.65), (14, 0.39)] {
            let p = spine[idx];
            let q = vec2(p.x, p.z);
            let end_x = x + spread;
            let fingers = root_strand(
                g,
                [
                    q,
                    q + vec2(spread * 0.26, 0.06),
                    vec2(end_x + bow * 0.35, shore(end_x) - 0.13),
                    vec2(end_x, shore(end_x) + 0.14),
                ],
                p.y,
                radius * 0.29,
                phase + 2.4,
            );
            let joint = fingers[12];
            let a = vec2(joint.x, joint.z);
            let z = shore(end_x - 0.19);
            root_strand(
                g,
                [
                    a,
                    a + vec2(-0.09, 0.08),
                    vec2(end_x - 0.21, z - 0.08),
                    vec2(end_x - 0.26, z + 0.04),
                ],
                joint.y,
                radius * 0.10,
                phase + 0.9,
            );
        }
    }
}
pub fn build(g: &mut Geometry) {
    for (x, span, p) in [
        (-1.73, 1.96, 0.3),
        (0.71, 2.06, 1.9),
        (3.62, 1.60, 4.1),
        (5.5, 2.76, 0.9),
    ] {
        cut(g, x, span, p);
    }
    stones(g, &mut Rng::new(0xc0401));
    roots(g);
}
