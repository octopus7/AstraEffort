use crate::{geometry::*, terrain::*};
use macroquad::prelude::*;
use std::f32::consts::{PI, TAU};
mod headwater;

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
            (0.76, 0.72, 0.85),
            (0.92, 0.32, 0.98),
        ][ring];
        let q = a + seed + 0.048 * (3. * a + seed * 1.7).sin() + ring as f32 * 0.016;
        let outline = 1. + 0.074 * (3. * a + seed).sin() + 0.047 * (5. * a + seed * 2.).cos();
        let silhouette = |k: f32| k.signum() * k.abs().powf(0.80);
        let dx = silhouette(q.cos());
        let dz = silhouette(q.sin());
        let loc = p
            + (axes[0] * size.x * dx + axes[1] * size.z * dz) * radius * outline
            + Vec3::Y * size.y * (height + radius * (0.093 * dx + 0.042 * (a * 2. + seed).sin()));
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
            out.normal.y = n.y.max(0.);
            out.normal.z = water_level(v.x, v.z);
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
        vec3(0.46, 0.145 - bed, 0.34),
        -0.29,
        3.4,
        rgb(0xc4b3a6),
    );
    // Cobbles settle in diagonal lenses through the bar. Test each stone's
    // bed against its neighbours so larger stones do not stack or form a rim.
    let mut placed: Vec<(Vec2, f32)> = vec![(anchor, 0.45)];
    let palette = [
        0xd3b998, 0xbcaba4, 0xc9aa89, 0xd5bd97, 0xb0a59b, 0xa99da0, 0xcba087,
    ];
    for (cx, side, span, cross_span, count) in [
        (-6.2, 0.84, 1.67, 0.62, 112),
        (-1.55, 0.92, 2.2, 0.97, 184),
        (1.36, 0.98, 2.65, 1.43, 281),
        (3.68, 0.78, 2.12, 1.19, 236),
        (5.67, 1.05, 2.47, 1.18, 213),
        (8.0, 0.85, 1.57, 0.56, 96),
        (-0.45, -0.99, 1.56, 0.38, 78),
    ] {
        for _ in 0..count {
            let along = rng.unit() + rng.unit() - 1.;
            let x = cx + along * span;
            let transverse =
                (rng.unit() + rng.unit() - 1.) * cross_span + along * cross_span * 0.59;
            let z = creek(x) + side * bank_width(x, side > 0.) + transverse;
            let center = vec2(x, z);
            let level = height(x, z);
            if slope(x, z) > 1.12 || level > 0.44 || grass_cover(x, z) > 0.38 {
                continue;
            }
            let r = 0.040 + 0.20 * rng.unit().powf(2.4);
            let size = vec3(
                r * rng.range(1.09, 1.56),
                r * rng.range(0.36, 0.70),
                r * rng.range(0.70, 1.01),
            );
            let spacing = (size.x * size.z).sqrt() * 0.88;
            if placed
                .iter()
                .any(|(p, s)| p.distance_squared(center) < (spacing + s).powi(2))
            {
                continue;
            }
            placed.push((center, spacing));
            let tone = palette[(rng.unit() * palette.len() as f32) as usize];
            let c = tint(rgb(tone), rng.range(0.92, 1.08));
            riverstone(
                g,
                vec3(x, level - size.y * 0.13, z),
                size,
                rng.range(-0.50, 0.81),
                rng.range(0., TAU),
                c,
            );
        }
    }
    // Palm-sized slabs left on the dry sand; their buried edge is turned
    // into the current. Small pebbles feather out into uninterrupted sand.
    for (x, offset, r, seed) in [
        (-2.52, 0.75, 0.23, 1.2),
        (0.14, 1.18, 0.32, 4.4),
        (1.17, 1.08, 0.22, 2.0),
        (2.83, 1.64, 0.29, 2.8),
        (5.27, 0.95, 0.26, 0.3),
    ] {
        let z = creek(x) + bank_width(x, true) + offset;
        riverstone(
            g,
            vec3(x, height(x, z) - 0.023, z),
            vec3(r * 1.22, r * 0.58, r * 0.84),
            0.47,
            seed,
            rgb(0xc6ad99),
        );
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
        if x0 > 3. && (k * 11) % 19 < 3 && root_hollow(a[2].x, a[2].z) > 0.013 {
            // Fine torn feeders hang from the underside of the exposed sod.
            for j in 0..2 {
                let seed = (k * 7 + j * 13) as f32 + phase;
                let root = a[2].lerp(b[2], 0.23 + 0.48 * j as f32);
                let bend = root + vec3(0.023 * seed.cos(), -0.046, 0.017);
                let tip = bend
                    + vec3(
                        0.047 * (seed * 1.31).sin(),
                        -0.053 - 0.058 * seed.sin().abs(),
                        0.018,
                    );
                let color = mix(rgb(0x74513c), rgb(0xb08b62), 0.52 + 0.35 * seed.sin());
                g.branch(root, bend, 0.007, 0.0047, color);
                g.branch(bend, tip, 0.0048, 0.0015, color);
            }
        }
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

fn clod(g: &mut Geometry, ground: Vec3, r: Vec3, yaw: f32, sod: bool, rng: &mut Rng) {
    let across = vec3(yaw.cos(), 0., yaw.sin());
    let along = vec3(-yaw.sin(), 0., yaw.cos());
    let tone = mix(rgb(0x9a7051), rgb(0xc19a72), rng.unit());
    let rings: [(Vec3, Vec3); 7] = std::array::from_fn(|i| {
        let a = i as f32 * TAU / 7. + rng.range(-0.085, 0.085);
        let radius = rng.range(0.82, 1.08);
        let offset = (across * r.x * a.cos() + along * r.z * a.sin()) * radius;
        let y = (0.66 + 0.19 * a.cos() + rng.range(-0.12, 0.12)) * r.y;
        (
            ground + offset * rng.range(0.75, 0.94) - Vec3::Y * 0.027,
            ground + offset + across * (0.065 * r.x) + Vec3::Y * y,
        )
    });
    let center = ground + Vec3::Y * (r.y * 0.97) - across * r.x * 0.18;
    let v = |p: Vec3, tone: Color, grass: f32| {
        let mut out = vert(p, tone, 0.);
        out.uv = vec2(p.x + 0.17 * p.z, p.z + 0.58 * p.y);
        out.normal.x = 1.;
        out.normal.y = 0.55;
        out.normal.z = grass;
        out
    };
    for i in 0..7 {
        let (a, b) = rings[i];
        let (c, d) = rings[(i + 1) % 7];
        let normal = (b - a).cross(c - a).normalize_or_zero();
        let n = if normal.dot(b - ground) > 0. {
            normal
        } else {
            -normal
        };
        let face = lit(tone, n);
        let lo = tint(face, 0.83);
        g.tri([v(a, lo, 0.), v(c, lo, 0.), v(b, face, 0.)]);
        g.tri([v(b, face, 0.), v(c, lo, 0.), v(d, face, 0.)]);
        let cover = if sod {
            0.55 + 0.27 * (i as f32 * 2.41 + yaw).cos()
        } else {
            0.
        };
        let top = mix(tint(tone, 1.09), rgb(0x91a350), cover);
        g.tri([
            v(center, top, cover),
            v(b, mix(top, tone, 0.23), cover),
            v(d, mix(top, tone, 0.41), cover),
        ]);
    }
}
fn slumps(g: &mut Geometry) {
    let mut rng = Rng::new(0x52b773);
    // A few cohesive slabs carry scraps of sod down the face. Angular crumbs
    // collect immediately below their scar and grade out into the wet gravel.
    for (scar, turn, width) in [
        (-2.13, -0.44, 0.72),
        (-0.33, 0.33, 0.46),
        (1.55, 0.62, 0.55),
        (3.34, -0.26, 0.60),
        (5.71, -0.55, 0.54),
        (7.92, 0.19, 0.42),
    ] {
        for j in 0..15 {
            let t = j as f32 / 14.;
            let x = scar + (rng.unit() - 0.5) * (0.32 + 0.65 * t) * width;
            let z = shore(x) - 0.24 + 0.48 * t + rng.range(-0.055, 0.06);
            let r = if j == 0 {
                width * 0.48
            } else {
                rng.range(0.027, 0.13) * (1. - 0.43 * t)
            };
            let y = height(x, z) - r * (0.18 + 0.15 * slope(x, z).min(1.2));
            clod(
                g,
                vec3(x, y, z),
                vec3(r * 1.23, r * rng.range(0.65, 1.08), r * 0.82),
                turn + rng.range(-0.53, 0.53),
                j == 0 && scar > 0.,
                &mut rng,
            );
        }
    }
}
fn scarp_gravel(g: &mut Geometry) {
    let mut rng = Rng::new(0x194264);
    // Flattened pebbles crop out of two discontinuous gravel lenses below
    // the root mat. Recess their backs into the surveyed bank face.
    for (center, span, base_y) in [
        (3.48, 0.89, 0.24),
        (5.32, 0.98, 0.33),
        (6.46, 0.77, 0.46),
        (7.69, 0.58, 0.27),
        (-1.4, 0.76, 0.36),
    ] {
        for _ in 0..29 {
            let along = (rng.unit() + rng.unit() - 1.) * span;
            let x = center + along;
            let y = base_y + 0.062 * (along * 4.3 + center).sin() + rng.range(-0.065, 0.066);
            let r = rng.range(0.021, 0.073) * (1. - 0.32 * along.abs() / span);
            let mut seat = point_on_scarp(x, y);
            seat.z -= r * 0.35;
            let tone = mix(rgb(0x9c785b), rgb(0xd2b697), rng.unit());
            riverstone(
                g,
                seat,
                vec3(r * 1.26, r * 0.66, r * 0.71),
                rng.range(-0.75, 0.75),
                rng.range(0., 6.2),
                tone,
            );
        }
    }
}
fn path_stones(g: &mut Geometry) {
    let mut rng = Rng::new(0x09da4);
    for (x, z, size) in [
        (-3.52, -5.47, 0.17),
        (-3.65, -5.78, 0.12),
        (-3.86, -6.02, 0.14),
        (-2.85, -4.91, 0.10),
        (-1.86, -3.85, 0.15),
        (-1.27, -3.55, 0.13),
        (-0.41, -3.20, 0.16),
        (0.35, -3.34, 0.12),
    ] {
        for i in 0..4 {
            let p = if i == 0 {
                vec2(x, z)
            } else {
                vec2(x + rng.range(-0.27, 0.27), z + rng.range(-0.22, 0.22))
            };
            let r = if i == 0 {
                size
            } else {
                rng.range(0.025, 0.063)
            };
            riverstone(
                g,
                vec3(p.x, height(p.x, p.y) - 0.094 * r, p.y),
                vec3(r * 1.26, r * 0.26, r * 0.76),
                rng.range(-1., 1.),
                rng.range(0., 5.),
                mix(rgb(0xb1a088), rgb(0xd0bda0), rng.unit()),
            );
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
            // Thick buttresses bridge narrow scours. Their fine lateral roots
            // still touch the eroded surface exposed beneath them.
            let span = root_hollow(p.x, p.y) * smooth(0.04, 0.185, radius) * 0.85;
            let surface =
                local + span + radius * lift * (1. - t) / bed_normal.y.max(0.48) - 0.030 * t * t;
            vec3(
                p.x,
                surface - radius * 0.60 * smooth(0.78, 1., t)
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
        let buttress = smooth(0.09, 0.19, radius) * (1. - smooth(0.02, 0.43, t));
        let ring: [(Vec3, Color); 10] = std::array::from_fn(|k| {
            let a = k as f32 * TAU / 10.;
            let n = side * a.cos() + top * a.sin();
            let flute =
                1. + 0.12 * (a * 3. + 1.1 * t + seed).sin() + 0.075 * (a * 5. - 2.4 * t).cos();
            let loc = p
                + (side * a.cos() * (1.12 + buttress * (0.25 - 0.26 * a.sin()))
                    + top
                        * a.sin()
                        * (0.69
                            + 0.32 * (1. - smooth(0., 0.25, t))
                            + 0.61 * buttress * a.sin().max(0.)))
                    * girth
                    * flute;
            let c = mix(
                rgb(0x77543d),
                rgb(0xd2a06d),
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
                    v.uv = vec2(u + seed, l * (1.60 + radius * 7.3));
                    v.normal.x = -11.;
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
        (-3.02, -0.42, 0.225, 0.74, 0.1_f32),
        (-1.52, 0.21, 0.197, 0.63, 2.5),
        (-0.35, -0.24, 0.158, 0.51, 4.7),
        (1.33, 0.38, 0.226, 0.77, 0.8),
        (2.26, 0.28, 0.125, 0.50, 3.2),
    ] {
        let x = tree.x + dx;
        let target = vec2(x, shore(x) + 0.24 + 0.19 * phase.cos());
        let dir = (target - tree).normalize();
        // Start inside the bole and turn outward gradually below the collar.
        let start = tree + dir * 0.025;
        let path = [
            start,
            tree + dir * 0.39 + dir.perp() * (bow * 0.70),
            vec2(x - bow + 0.17 * (2.2 * phase).cos(), shore(x) - 0.60),
            target,
        ];
        let spine = root_strand(g, path, base + high * 0.63, radius, phase);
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
        (7.31, 1.51, 3.67),
    ] {
        cut(g, x, span, p);
    }
    stones(g, &mut Rng::new(0xc0401));
    headwater::build(g);
    slumps(g);
    scarp_gravel(g);
    path_stones(g);
    roots(g);
}
