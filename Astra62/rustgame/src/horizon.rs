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
fn ground_level(p: Vec2) -> f32 {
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
    h + (summit - h) * smooth(30., 60., r)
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
    vert(
        vec3(p.x, ridge(p), p.y),
        mix(c, rgb(0x687e60), shelter * 0.52),
        0.,
    )
}
fn grove(g: &mut Geometry, q: Vec2, size: f32, rng: &mut Rng) {
    let ground = vec3(q.x, ground_level(q) - 0.095, q.y);
    let far = 0.16 + 0.84 * smooth(11.5, 39., q.abs().max_element());
    let low = mix(rgb(0x4b704e), rgb(0x97b6a4), far);
    let high = mix(rgb(0x9cab59), rgb(0xbbc69e), far);
    let spread = size * rng.range(0.62, 0.94);
    let crown = ground + vec3(size * 0.15, size * 1.28, 0.);
    {
        g.branch(
            ground,
            crown,
            size * 0.092,
            size * 0.048,
            mix(rgb(0x736449), rgb(0x9b9e81), far),
        );
    }
    // Distant leaf masses share a shadow colour but have uneven, stepped crowns.
    for j in 0..6 {
        let turn = j as f32 * 2.399 + q.x;
        let root = crown
            + vec3(
                turn.cos() * spread * 0.62,
                if j == 5 {
                    spread * 0.52
                } else {
                    spread * (0.15 * turn.sin() - 0.11)
                },
                turn.sin() * spread * 0.61,
            );
        let radius = spread * rng.range(0.52, 0.91);
        let tint = mix(low, high, 0.36 + 0.23 * turn.sin() + rng.unit() * 0.21);
        g.ellipsoid(
            root,
            vec3(radius * 1.16, radius * 0.91, radius),
            tint,
            rng.range(0., 6.),
            0.,
            8,
        );
    }
}

pub fn build() -> Geometry {
    let mut g = Geometry::default();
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
