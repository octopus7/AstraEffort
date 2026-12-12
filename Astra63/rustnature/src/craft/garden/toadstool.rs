//! A mossy nurse log with a colony of red caps and pleated gills.
use super::*;
const SNOW: Finish = Finish(0xffe8ba, Mat::Canvas);
fn mushroom(b: &mut Bench, height: f32, cap: f32, seed: u32) {
    let mut rng = Rng::new(seed);
    let stem = [
        (0., 0.),
        (0.131, 0.),
        (0.167, 0.113),
        (0.118, 0.274),
        (0.089, 0.561),
        (0.088, 0.694),
        (0.152, 0.598),
        (0.141, 0.672),
        (0.089, 0.752),
        (0.103, 0.941),
        (0., 0.97),
    ];
    b.turn(O, Y, &stem.map(|(x, y)| (height * x, height * y)), SNOW, 18);
    let root = height * Y;
    let point = |a: f32, t: f32| {
        let r = t * FRAC_PI_2;
        let wobble = 1. + 0.038 * (3. * a).sin() + 0.029 * (5. * a + 1.281).sin();
        let (sn, cs) = r.sin_cos();
        root + (dir(a) * sn * wobble + Y * (0.666 * cs + 0.054 * (a * 3.).cos() * sn)) * cap
    };
    b.surface(
        [42, 13],
        Vec2::ONE,
        O,
        |u, v| point(u * TAU, v),
        |_, t| {
            Finish(0xab1723, Mat::Fruit)
                .mix(0xff5930, 0.877 * t)
                .mix(0xffd795, smooth(0.864, 1., t) * 0.639)
        },
    );
    b.surface(
        [60, 4],
        vec2(TAU * cap, cap),
        -Y,
        |u, v| {
            let p = point(u * TAU, 1.);
            root.lerp(p, v) - Y * cap * (0.079 + 0.053 * (u * TAU * 30.).cos()) * (1. - v * v)
        },
        |_, _| SNOW,
    );
    for i in 0..30 {
        let t = (i as f32 / 30.).sqrt() * 0.883;
        let a = i as f32 * 2.4 + rng.range(-0.058, 0.058);
        let p = point(a, t);
        let n = ((p - root) * vec3(1., 2.24, 1.)).normalize();
        let r = cap * rng.range(0.044, 0.109);
        b.at(p, Quat::from_rotation_arc(Y, n), |b| {
            b.ball(O, vec3(r, 0.287 * r, r * 0.904), SNOW, 8)
        });
    }
}

fn fern(b: &mut Bench, base: Vec3, d: Vec3, scale: f32) {
    let path = curve(
        base,
        base + Y * scale,
        base + (d * 1.23 + Y * 0.712) * scale,
    );
    b.tube(&path, scale * 0.013, STEM, 5);
    for (i, &p) in path.iter().enumerate().take(14).skip(2) {
        let t = i as f32 / 14.;
        let size = (1. - t * t) * scale;
        for s in [-1., 1.] {
            let end = (d * 0.226 + d.cross(Y) * 0.285 * s + Y * 0.154) * size;
            leaf(
                b,
                p,
                end,
                0.046 * size,
                0.088 * size,
                if i % 2 == 0 { 0x619424 } else { 0x477935 },
                s * 0.38,
            );
        }
    }
}
pub(super) fn make(b: &mut Bench) {
    let mut rng = Rng::new(87129);
    let a = vec3(-0.33, 0.112, -0.006);
    let axis = vec3(1., 0.017, 0.113).normalize();
    let end = a + axis * 0.669;
    b.rod(a, end, 0.109, BARK, 28);
    for (p, n) in [(a, -axis), (end, axis)] {
        b.disc(p, n, 0.095, 0.004, Finish(0xd8a064, Mat::EndGrain));
        b.disc(
            p + n * 0.002,
            n,
            0.061,
            0.001,
            Finish(0xb87943, Mat::EndGrain),
        );
        for _ in 0..4 {
            let d = around(n, rng.unit() * TAU);
            let q = p + n * 0.0029;
            b.m.face(
                q + d * 0.089 + (n.cross(d)) * 0.003,
                q + d * 0.089 - (n.cross(d)) * 0.002,
                q + d * rng.range(0.01, 0.067),
                EDGE.color(),
                Mat::Bark,
            );
        }
    }
    for i in 0..22 {
        let t = i as f32 * TAU / 22.;
        let d = around(axis, t);
        let p = a + d * 0.101 + axis * rng.range(0., 0.019);
        let q = end + d * 0.101 + axis * rng.range(-0.02, 0.);
        b.tube(
            &[p, p.lerp(q, 0.44) + d * 0.006, q],
            rng.range(0.011, 0.018),
            BARK.tint(rng.range(0.664, 1.04)),
            7,
        );
    }
    for _ in 0..66 {
        let t = rng.range(-1.47, 1.22);
        let p = a.lerp(end, rng.range(0.068, 0.929)) + (Y * t.cos() + Z * t.sin()) * 0.109;
        b.ball(
            p,
            vec3(0.064, 0.031, 0.038) * rng.range(0.502, 1.23),
            MOSS.tint(rng.range(0.739, 1.141)),
            10,
        );
    }
    for (i, (t, s, lean, side)) in [
        (0.163, 0.087, 0.399, 0.57),
        (0.356, 0.183, 0.282, 0.244),
        (0.652, 0.127, -0.227, 0.169),
        (0.796, 0.078, -0.69, 0.38),
        (0.489, 0.095, -0.273, 1.02),
        (0.308, 0.063, 0.525, 1.24),
        (0.571, 0.153, -0.207, -0.778),
    ]
    .into_iter()
    .enumerate()
    {
        let sgn = rx(side);
        let p = a.lerp(end, t) + sgn * Y * 0.112;
        b.at(p, rx(side * 0.479) * rz(lean), |b| {
            mushroom(b, s, 0.753 * s, 37177 + i as u32 * 59)
        });
    }
    let first = b.m.vertices.len();
    for (i, t) in [0.183, 0.486, 0.728, 0.567, 0.232].into_iter().enumerate() {
        let side = if i < 3 { -1. } else { 1. };
        let base = a.lerp(end, t) + Z * side * 0.096 + Y * 0.066;
        for j in 0..5 {
            let d = dir(side * (0.591 + j as f32 * 0.546));
            fern(
                b,
                base,
                d,
                if side < 0. {
                    rng.range(0.102, 0.239)
                } else {
                    rng.range(0.051, 0.099)
                },
            );
        }
    }
    windy(b, first, 0.263, 0.051, 1.621);
}
