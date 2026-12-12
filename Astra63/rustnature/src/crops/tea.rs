//! Contour-planted tea. A continuous curved hedge supports separate flushes
//! whose buds follow a gentler wind than the long stalks in the cereal plots.
use super::*;

pub(super) fn hedge(plot: &Plot, m: &mut Mesh, shoots: &mut [Batch], rng: &mut Rng) {
    let n = 56;
    let k = 21;
    for row in 0..plot.rows {
        let v0 = (row as f32 + 0.5) / plot.rows as f32 - 0.5;
        let radius = plot.d / plot.rows as f32 * 0.393;
        let at = |u: f32, a: f32| {
            let end = smooth(0.393, 0.485, u.abs());
            let width = radius * (1. - 0.43 * end);
            let v = v0 + width * 0.81 * a.sin() / plot.d;
            let p = plot.site(u, v);
            let b = 0.039 * (p.x * 3.7 + v0 * 7.9).sin() + 0.016 * (p.x * 7.6 + row as f32).sin();
            let y = 0.40 + radius * 0.63 * a.cos() - 0.163 * end + b;
            let n = vec3(end * u.signum() * 0.82 - 0.06, a.cos(), a.sin() + 0.16).normalize();
            (p + Y * y, n)
        };
        for ix in 0..n {
            let u = (ix as f32 + 0.5) / n as f32 * 0.92 - 0.46;
            let root = plot.site(u, v0);
            if ix % 2 == 0 {
                stem(
                    m,
                    &[root - 0.02 * Y, root + 0.27 * Y + 0.03 * X, root + 0.53 * Y],
                    0.049,
                    rgb(0x695134),
                    5,
                );
                for side in [-1., 1.] {
                    stem(
                        m,
                        &[
                            root + Y * 0.13,
                            root + Z * 0.23 * side + Y * 0.27,
                            root + Z * 0.34 * side + Y * 0.39,
                        ],
                        0.023,
                        rgb(0x5b4f25),
                        4,
                    );
                }
            }
        }
        let ring = |i: usize, rng: &mut Rng| {
            let u = i as f32 / n as f32 * 0.924 - 0.462;
            (0..=k)
                .map(|j| {
                    let a = (j as f32 / k as f32 - 0.5) * 4.38;
                    let (p, normal) = at(u, a);
                    let col = rgb(0x103923).lerp(rgb(0x518026), smooth(0.15, 0.96, a.cos()));
                    V::new(
                        p + normal * rng.range(-0.017, 0.018),
                        normal,
                        vec2(p.x, a),
                        col * rng.range(0.86, 1.09),
                        Mat::Moss,
                    )
                })
                .collect::<Vec<_>>()
        };
        let mut prev = ring(0, rng);
        for i in 1..=n {
            let next = ring(i, rng);
            for j in 0..k {
                m.panel([prev[j], prev[j + 1], next[j + 1], next[j]]);
            }
            m.panel([prev[k], prev[0], next[0], next[k]]);
            if i == 1 || i == n {
                let end = if i == 1 { &prev } else { &next };
                let normal = if i == 1 { -X } else { X };
                let center = (end[0].p + end[k].p + end[k / 2].p) / 3.;
                for j in 0..=k {
                    let a = end[j].p;
                    let b = end[(j + 1) % (k + 1)].p;
                    let point = |p: Vec3| V::new(p, normal, p.yz(), rgb(0x416b29), Mat::Moss);
                    m.tri(point(a), point(b), point(center + normal * 0.063));
                }
            }
            prev = next;
        }
        // Dappled broad colour below individual leaves, no crossed billboards.
        const LONG: usize = 82;
        const ARC: usize = 26;
        for ix in 0..LONG {
            for j in 0..ARC {
                let u = 0.922 * ((ix as f32 + rng.range(0.13, 0.87)) / LONG as f32 - 0.5);
                let a = 4.1 * ((j as f32 + rng.range(0.03, 0.97)) / ARC as f32 - 0.5);
                let (p, n) = at(u, a);
                let offset = n * rng.range(0.005, 0.024);
                let axis = (Y * 0.60 + n * 0.78 + X * rng.range(-0.26, 0.26)).normalize();
                let spin =
                    Quat::from_rotation_arc(Y, axis) * Quat::from_rotation_y(rng.unit() * TAU);
                let color =
                    vec3(0.64, 0.83, 0.78).lerp(vec3(1.19, 1.11, 0.95), smooth(0.23, 1., n.y));
                let index = (ix * 5 + j + row) % shoots.len();
                place(
                    &mut shoots[index],
                    p - offset,
                    spin,
                    rng.range(0.73, 1.18),
                    color * rng.range(0.79, 1.06),
                    rng,
                );
            }
        }
        for side in [-1., 1.] {
            let u = side * 0.462;
            for _ in 0..54 {
                let (p, _) = at(u, rng.range(-1.73, 1.73));
                let root = plot.site(u, v0) + 0.374 * Y;
                let position = root.lerp(p, rng.unit().sqrt()) + X * side * 0.032;
                let axis = (Y * 0.79 + X * side * 0.87).normalize();
                let spin =
                    Quat::from_rotation_arc(Y, axis) * Quat::from_rotation_y(rng.unit() * TAU);
                place(
                    &mut shoots[0],
                    position,
                    spin,
                    rng.range(0.7, 1.02),
                    vec3(0.68, 0.89, 0.86),
                    rng,
                );
            }
        }
    }
}

pub(super) fn plant(m: &mut Mesh, rng: &mut Rng, detail: Detail, variant: usize) -> Bend {
    let h = match detail {
        Detail::Field => 0.113,
        Detail::Stand => 0.39,
        Detail::Study => 0.32,
    };
    let d = direction(rng.unit() * TAU);
    let axis = (Y + d * 0.28).normalize();
    let trunk = |t: f32| axis * (t * h) + d * (0.058 * h * (4.62 * t).sin());
    stem(
        m,
        &[trunk(0.), trunk(0.35), trunk(0.65), trunk(1.)],
        h * 0.023,
        rgb(0x87a44b),
        detail.pick(3, 5, 8),
    );
    let n = detail.pick(6, 10, 12);
    let phase = TAU * rng.unit();
    for j in 0..n {
        let t = j as f32 / n as f32;
        let p = trunk(0.19 + 0.81 * t);
        let outward = direction(phase + 2.79 * j as f32);
        let len = match detail {
            Detail::Field => rng.range(0.102, 0.147),
            _ => rng.range(0.124, 0.183),
        } * (1. - 0.4 * t * t);
        let delta = outward * (1. - 0.63 * t * t) + Y * (t * t * 0.96 - 0.27);
        let span = delta * len;
        let hue = rgb(0x1c612e)
            .lerp(rgb(0x76a52e), smooth(0., 0.67, t))
            .lerp(rgb(0xbddc3d), smooth(0.68, 1., t));
        let tint = hue * rng.range(0.87, 1.12);
        let arch = len * 0.182;
        let roll = rng.range(-0.61, 0.52);
        Leaf {
            base: p,
            span,
            width: len * 0.236,
            arch,
            color: tint,
        }
        .form(m, detail.pick(4, 6, 21), roll, 0.082, Mat::Leaf);
        if detail == Detail::Study {
            let mid = |f: f32| p + span * f + Y * (4. * f * (1. - f) * arch + 0.00038);
            let vein = (0..=10).map(|i| mid(i as f32 / 10.)).collect::<Vec<_>>();
            stem(m, &vein, 0.00098, tint * 1.29, 4);
        }
    }
    if detail == Detail::Study || (detail == Detail::Stand && variant.is_multiple_of(4)) {
        let a = (Z + Y * 0.58 - X * 0.23).normalize();
        let base = trunk(0.54);
        let center = base + a * 0.081;
        stem(m, &[base, center], 0.0024, rgb(0x739c36), 6);
        for j in 0..7 {
            let outward = disk(a, TAU * j as f32 / 7.);
            Petal {
                origin: center,
                axis: a,
                outward,
                length: 0.030,
                width: 0.016,
                lift: rng.range(0.001, 0.014),
                curl: 0.57,
                paint: [rgb(0xd9c578), rgb(0xfff9de), rgb(0xffffff)],
            }
            .draw(m, 4, 5);
        }
        for j in 0..38 {
            let d = disk(a, 2.4 * j as f32);
            let p = center + d * rng.range(0.002, 0.013) + a * rng.range(0.009, 0.018);
            stem(m, &[center, p], 0.00056, rgb(0xe9a834), 4);
            bud(m, p, a, 0.0013, 0.00154, rgb(0xffb217), 5);
        }
        bud(m, base + Z * 0.055, Y, 0.009, 0.012, rgb(0xece7ab), 9);
        stem(m, &[base, base + Z * 0.055], 0.002, rgb(0x739c36), 4);
    }
    Bend {
        height: h,
        amount: 0.046,
    }
}
