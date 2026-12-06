use crate::{
    geometry::*,
    terrain::{EDGE, height, mottling, smooth},
};
use macroquad::prelude::*;
use std::f32::consts::TAU;
const RINGS: [f32; 16] = [
    10., 10.55, 11.3, 12.2, 13.4, 15., 17.1, 19.7, 23., 27., 32., 38., 45., 54., 65., 77.,
];
const SECTIONS: usize = 80;

fn ring_point(side: usize, r: f32, u: f32) -> Vec2 {
    match side {
        0 => vec2(r, u * r),
        1 => vec2(-u * r, r),
        2 => vec2(-r, -u * r),
        _ => vec2(u * r, -r),
    }
}
pub(crate) fn ground_level(p: Vec2) -> f32 {
    let r = p.abs().max_element();
    let (side, u) = if r == p.x {
        (0, p.y / r)
    } else if r == p.y {
        (1, -p.x / r)
    } else if r == -p.x {
        (2, -p.y / r)
    } else {
        (3, p.x / r)
    };
    let end = RINGS.partition_point(|v| *v < r).clamp(1, RINGS.len() - 1);
    let lo = (0.5 * (u + 1.) * SECTIONS as f32)
        .floor()
        .clamp(0., (SECTIONS - 1) as f32);
    let point = |i, j| ring_point(side, RINGS[i], (lo + j) * 2. / SECTIONS as f32 - 1.);
    let a = point(end - 1, 0.);
    let b = point(end, 0.);
    let c = point(end, 1.);
    let d = point(end - 1, 1.);
    for (v0, v1, v2) in [(a, b, d), (b, c, d)] {
        let e = v1 - v0;
        let f = v2 - v0;
        let inv = 1. / e.perp_dot(f);
        let w1 = (p - v0).perp_dot(f) * inv;
        let w2 = e.perp_dot(p - v0) * inv;
        if w1 >= -0.0001 && w2 >= -0.0001 && w1 + w2 < 1.0001 {
            return ridge(v0) * (1. - w1 - w2) + ridge(v1) * w1 + ridge(v2) * w2;
        }
    }
    ridge(p)
}

fn ridge(p: Vec2) -> f32 {
    let r = p.abs().max_element();
    let foot = p.clamp(Vec2::splat(-EDGE), Vec2::splat(EDGE));
    let edge = height(foot.x, foot.y) - 0.024;
    let valley = 0.58 + 2.75 * mottling(p * 0.091) + 0.62 * (p.x * 0.20 + p.y * 0.066).sin();
    let shoulder = 2.7 + 5.2 * mottling(p * 0.063 + 1.4) + 1.45 * (p.x * 0.14 - p.y * 0.07).cos();
    let summit = 7.5 + 11.9 * mottling(p * 0.037) + 2.7 * (p.x * 0.077).sin();
    let h = edge + (valley - edge) * smooth(EDGE, 16., r);
    let h = h + (shoulder - h) * smooth(14., 30., r);
    let upland = h + (summit - h) * smooth(30., 60., r);
    // Keep the spring below its banks where the upstream reach crosses
    // the join between the village tile and the surrounding hills.
    let cross = (p.y - crate::terrain::creek(-EDGE)).abs();
    let ravine = smooth(10.0, 10.65, -p.x)
        * (1. - smooth(11.8, 13.1, -p.x))
        * (1. - smooth(0.58, 1.77, cross));
    let bed = crate::terrain::water_level(p.x, p.y) - 0.17 + 0.32 * smooth(0.21, 1.20, cross);
    upland + (bed - upland) * ravine
}
fn hillside(p: Vec2) -> Color {
    let r = p.abs().max_element();
    let variation = mottling(p * 0.27) * 0.40 + mottling(p * 0.071) * 0.60;
    let meadow = mix(rgb(0x829c55), rgb(0xc0bf74), variation);
    let pasture = mix(
        meadow,
        mix(rgb(0x738d6e), rgb(0xb2be87), variation),
        smooth(13., 29., r),
    );
    mix(pasture, rgb(0xa2c4c1), smooth(25., 71., r) * 0.91)
}
fn hill_vertex(p: Vec2, stands: &[(Vec2, f32)]) -> Vertex {
    let dx = ridge(p + Vec2::X * 0.25) - ridge(p - Vec2::X * 0.25);
    let dz = ridge(p + Vec2::Y * 0.25) - ridge(p - Vec2::Y * 0.25);
    let c = lit(hillside(p), vec3(-dx, 0.50, -dz));
    let shelter = stands.iter().fold(0.0_f32, |amount, &(center, size)| {
        let q = (p - center - vec2(0.50, -0.30) * size) / vec2(1.08 * size, 0.91 * size);
        amount.max(1. - smooth(0.06, 1.35, q.length_squared()))
    });
    let mut vertex = vert(
        vec3(p.x, ridge(p), p.y),
        mix(c, rgb(0x687e60), shelter * 0.52),
        0.,
    );
    vertex.uv = p;
    vertex.normal.x = 0.32;
    vertex.normal.y = smooth(12., 60., p.abs().max_element());
    vertex
}
/// A tier of foliage has a lit shoulder and an irregular skirt of hanging sprays.
fn crown(g: &mut Geometry, center: Vec3, radii: Vec3, tint: Color, seed: f32, far: f32) {
    const SIDES: usize = 11;
    let point = |i: usize, ring: usize| {
        let a = TAU * (i % SIDES) as f32 / SIDES as f32 + seed + ring as f32 * 0.10;
        let (size, y) = [
            (0.34, -0.67),
            (0.81, -0.45),
            (1.0, -0.075),
            (0.76, 0.39),
            (0.31, 0.68),
        ][ring];
        let lobe = 1.0 + 0.14 * (a * 3. + seed).cos() + 0.099 * (a * 5. - seed).sin();
        let scallop = 0.12 * (a * 4. + seed * 2.9).cos();
        let unit = vec3(a.cos() * size * lobe, y + scallop, a.sin() * size * lobe);
        let n = vec3(a.cos() * size, y * 2.0 + 0.13, a.sin() * size).normalize_or_zero();
        let light = 0.83 + 0.23 * (y + 0.48) + 0.033 * (a * 3. - seed).sin();
        let color = lit(crate::geometry::tint(tint, light), n);
        vert(center + radii * unit, color, 0.012 + 0.040 * (y + 0.8))
    };
    let top = vert(
        center + Vec3::Y * (radii.y * 0.78),
        lit(tint, Vec3::Y),
        0.068,
    );
    let belly = vert(
        center - Vec3::Y * (radii.y * 0.75),
        crate::geometry::tint(tint, 0.76),
        0.012,
    );
    for i in 0..SIDES {
        for j in 0..4 {
            let a = point(i, j);
            let b = point(i + 1, j);
            let c = point(i + 1, j + 1);
            let d = point(i, j + 1);
            g.tri([a, d, b]);
            g.tri([b, d, c]);
        }
        g.tri([point(i, 4), top, point(i + 1, 4)]);
        g.tri([point(i, 0), point(i + 1, 0), belly]);
        if far > 0.66 {
            continue;
        }
        // Groups of pointed terminal leaves interrupt the larger painted silhouette.
        for t in 0..3 {
            let a = (i as f32 + 0.29 * t as f32) * TAU / SIDES as f32 + seed;
            let outward = vec3(a.cos(), 0., a.sin());
            let tangent = vec3(-a.sin(), 0., a.cos());
            let base = center
                + radii
                    * (outward * (0.71 + 0.11 * (a * 3.).cos())
                        + Vec3::Y * (0.16 * (a * 4. + seed).cos() - 0.02));
            let r = radii.x.min(radii.z);
            let length = (0.23 + 0.12 * (a * 5. + seed).sin()) * r;
            let mid = base + outward * (length * 0.61) - Vec3::Y * (0.14 * radii.y);
            let tip = mid + outward * (length * 0.60) - Vec3::Y * (0.17 * radii.y);
            let width = r * (0.069 + 0.03 * (a * 4.).cos());
            let color = crate::geometry::tint(tint, 0.91 + 0.17 * (a + 1.).cos());
            let ridge = vert(mid + Vec3::Y * (0.05 * r), color, 0.07);
            let b = vert(base, color, 0.032);
            let e = vert(tip, color, 0.077);
            let left = vert(
                mid + tangent * width,
                crate::geometry::tint(color, 0.91),
                0.052,
            );
            let right = vert(
                mid - tangent * width,
                crate::geometry::tint(color, 1.045),
                0.052,
            );
            g.tri([b, left, ridge]);
            g.tri([b, ridge, right]);
            g.tri([left, e, ridge]);
            g.tri([ridge, e, right]);
        }
    }
}
fn grove(g: &mut Geometry, q: Vec2, size: f32, rng: &mut Rng) {
    let base = vec3(q.x, ground_level(q) - 0.06, q.y);
    let far = 0.15 + 0.85 * smooth(12., 44., q.abs().max_element());
    let bark = mix(rgb(0x796047), rgb(0x99a38a), far);
    let low = mix(rgb(0x486344), rgb(0x8bac9b), far);
    let high = mix(rgb(0x9fb156), rgb(0xb7c297), far);
    let phase = rng.range(0., TAU);
    let lean = vec3(phase.cos(), 0., phase.sin()) * size * rng.range(0.09, 0.27);
    let crotch = base + Vec3::Y * (size * 0.57) + lean * 0.28;
    let shoulder = base + Vec3::Y * (size * 1.12) + lean;
    let limb = |g: &mut Geometry, a: Vec3, b: Vec3, r0, r1| {
        let uv = vec2(phase, (a.y - base.y) / 1.25 + q.x * 0.37);
        g.branch_surface(a, b, r0, r1, bark, Some(uv));
    };
    limb(g, base, crotch, size * 0.09, size * 0.064);
    limb(g, crotch, shoulder, size * 0.066, size * 0.036);
    let flat = rng.range(0.78, 1.35);
    for j in 0..7 {
        let a = phase + j as f32 * 2.40 + rng.range(-0.32, 0.32);
        let leader = j == 6;
        let span = if leader { 0.13 } else { rng.range(0.37, 0.91) } * size;
        let lateral = vec3(a.cos() * flat, 0., a.sin() / flat) * span;
        let fork = if j % 2 == 0 { crotch } else { shoulder };
        let tip = shoulder
            + lateral
            + Vec3::Y * size * (if leader { 0.86 } else { rng.range(0.03, 0.68) });
        let joint = fork.lerp(tip, 0.57) + lateral * 0.13 - Vec3::Y * (size * 0.14);
        limb(g, fork, joint, size * 0.052, size * 0.030);
        limb(g, joint, tip, size * 0.032, size * 0.012);
        let r = size * rng.range(0.42, 0.70);
        let color = mix(
            low,
            high,
            0.38 + 0.25 * (a + 0.72).cos() + if leader { 0.19 } else { rng.range(0., 0.16) },
        );
        crown(
            g,
            tip,
            vec3(r * flat, r * rng.range(0.73, 1.10), r / flat),
            color,
            phase + j as f32 * 0.7,
            far,
        );
    }
}
fn sky(g: &mut Geometry) {
    const SLICES: usize = 48;
    const ALTITUDE: [f32; 10] = [
        -0.24, -0.075, 0.035, 0.13, 0.27, 0.45, 0.67, 0.90, 1.14, 1.39,
    ];
    let vertex = |direction: Vec3| {
        let mut v = vert(direction * 82., WHITE, 0.);
        v.normal.x = -12.;
        v.normal.y = direction.y;
        v.uv = vec2(direction.x, direction.z);
        v
    };
    let at = |i: usize, a: f32| {
        let turn = (i % SLICES) as f32 * TAU / SLICES as f32;
        vertex(vec3(turn.cos() * a.cos(), a.sin(), turn.sin() * a.cos()))
    };
    for i in 0..SLICES {
        for a in ALTITUDE.windows(2) {
            let [lo, hi] = [a[0], a[1]];
            let [a, b, c, d] = [at(i, lo), at(i + 1, lo), at(i + 1, hi), at(i, hi)];
            g.tri([a, b, d]);
            g.tri([b, c, d]);
        }
        g.tri([at(i, ALTITUDE[9]), at(i + 1, ALTITUDE[9]), vertex(Vec3::Y)]);
    }
}
pub fn build() -> Geometry {
    let mut g = Geometry::default();
    sky(&mut g);
    let mut rng = Rng::new(0x47a260);
    let mut stands = Vec::new();
    for i in 0..149 {
        let angle = rng.range(0., TAU);
        let radius = rng.range(14., 46.);
        let q = vec2(angle.cos(), angle.sin()) * radius;
        let density = mottling(q * 0.12);
        if q.abs().max_element() < 12.4 || density < 0.37 {
            continue;
        }
        let scale = rng.range(0.84, 2.32) * (0.9 + 0.25 * density);
        stands.push((q, scale));
        if i % 4 == 0 {
            stands.push((
                q + vec2(rng.range(-1.6, 1.6), rng.range(-1.3, 1.3)),
                scale * 0.67,
            ));
        }
    }
    // Low coppices frame the spring and leave its central stream slot open.
    stands.extend([
        (vec2(-12.54, -4.04), 1.74),
        (vec2(-12.98, -2.75), 1.26),
        (vec2(-12.20, -1.17), 1.85),
        (vec2(-11.85, -0.08), 0.93),
        (vec2(-13.75, -4.76), 2.03),
        (vec2(-14.2, -1.82), 1.46),
    ]);
    // A square annulus fits all four edges of the playable tile exactly.
    // Do not close over the playable surface or its reflected underside.
    for side in 0..4 {
        let point = |r, u| ring_point(side, r, u);
        for pair in RINGS.windows(2) {
            let steps = SECTIONS;
            let mut lo = hill_vertex(point(pair[0], -1.), &stands);
            let mut hi = hill_vertex(point(pair[1], -1.), &stands);
            for j in 1..=steps {
                let u = 2. * j as f32 / steps as f32 - 1.;
                let a = hill_vertex(point(pair[0], u), &stands);
                let b = hill_vertex(point(pair[1], u), &stands);
                g.tri([lo, hi, a]);
                g.tri([hi, b, a]);
                lo = a;
                hi = b;
            }
        }
    }
    for (q, size) in stands {
        grove(&mut g, q, size, &mut rng);
    }
    g
}
