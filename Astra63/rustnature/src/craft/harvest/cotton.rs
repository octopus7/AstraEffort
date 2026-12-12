//! Split dry capsules, cloudy lobes and a halo of fine curled fibres.
use super::*;
const SHELL: Finish = Finish(0x8a4e2b, Mat::Bark);
const LINT: Finish = Finish(0xeee9dd, Mat::Cotton);
fn puff(b: &mut Bench, id: usize, detail: bool) {
    let mut rng = Rng::new(45781 + id as u32 * 33);
    let seed = id as f32 * 1.553;
    let pos = |v: Vec3| {
        let a = (5.3 * v.x + 3.3 * v.y + seed).sin() * (6.3 * v.z - 2.7 * v.y).cos();
        let w = (8.7 * v.z + 3.83 * v.x + seed).sin() * (11.19 * v.x + 8.14 * v.y).cos();
        vec3(0.0141, 0.0181, 0.0147) * v * (1. + 0.052 * a + 0.029 * w)
    };
    let start = b.m.vertices.len();
    b.surface(
        if detail { [44, 29] } else { [8, 5] },
        Vec2::ONE,
        O,
        |u, t| {
            let (s, c) = ((t - 0.5) * PI).sin_cos();
            pos(dir(-TAU * u) * c.max(0.) + Y * s)
        },
        |_, t| LINT.tint(0.786 + 0.245 * smooth(0., 0.591, t)),
    );
    if detail {
        // Thin double-sided arcs project just above the irregular surface.
        for _ in 0..487 {
            let vertical = rng.range(-0.94, 1.);
            let n = dir(TAU * rng.unit()) * (1. - vertical * vertical).sqrt() + Y * vertical;
            let along = around(n, rng.unit() * TAU);
            let across = n.cross(along);
            let lift = rng.range(0.00045, 0.0017);
            let width = rng.range(0.000048, 0.000124);
            let span = rng.range(0.079, 0.24);
            let tint = LINT.tint(rng.range(0.892, 1.116));
            let at = |i: usize, sign: f32| {
                let t = i as f32 / 6.;
                let h = (t * PI).sin();
                let q = (n + span * (t - 0.5) * along + across * span * 0.238 * h).normalize();
                let p = pos(q) + q * (h * lift - 0.00021);
                tint.vertex(p + sign * width * across, q, vec2(sign, t))
            };
            for k in 0..6 {
                b.m.panel([at(k, -1.), at(k, 1.), at(k + 1, 1.), at(k + 1, -1.)]);
            }
        }
    }
    for v in &mut b.m.vertices[start..] {
        v.data = (Vec3::from(v.p) * 71. + Vec3::splat(seed))
            .extend(0.)
            .to_array();
    }
}
fn boll(b: &mut Bench, id: usize, detail: bool) {
    let count = 4 + id % 2;
    for i in 0..count {
        let a = i as f32 * TAU / count as f32;
        let q = ry(-a);
        b.at(
            dir(a) * 0.014 + Y * (0.021 - 0.0015 * (a * 2.1).sin()),
            q * rz(-0.412),
            |b| puff(b, i + id, detail),
        );
        let azimuth = a + PI / count as f32;
        let d = dir(azimuth);
        let transverse = d.cross(Y);
        let shape = |u: f32, t: f32| {
            let x = u * 2. - 1.;
            let width = 0.0011 + 0.0097 * (t * PI).sin().max(0.).powf(0.637);
            let r = 0.0019 + t * 0.032 + 0.005 * (PI * t).sin();
            let cup = 0.00241 * x * x + 0.0014 * (1. - x.abs());
            let h = 0.026 * t + 0.0147 * t * t - 0.032 * t.powi(4);
            d * r + Y * (cup + h) + transverse * (x * width + 0.002 * t * t)
        };
        b.surface(
            if detail { [17, 27] } else { [4, 5] },
            Vec2::ONE,
            -Y,
            shape,
            |u, t| {
                SHELL
                    .mix(0xcf8d4e, 0.581 * t + 0.146 * (u * 32.).sin())
                    .tint(0.741 + 0.343 * t)
            },
        );
        if detail {
            for u in [0.019, 0.5, 0.981] {
                let edge: Vec<_> = (0..=21)
                    .map(|j| shape(u, j as f32 / 21.) - Y * 0.0003)
                    .collect();
                b.tube(&edge, 0.00048, SHELL.tint(1.23), 5);
            }
        }
    }
    b.ball(O, vec3(0.007, 0.003, 0.007), SHELL, 9);
}
fn bush(b: &mut Bench, id: usize) {
    let mut rng = Rng::new(4592 + id as u32 * 307);
    let trunk = bend(O, vec3(0.053, 0.32, 0.066), vec3(-0.024, 0.717, 0.012));
    b.tube(&trunk, 0.0093, SHELL, 6);
    for j in 0..13 {
        let d = dir(j as f32 * 2.391);
        let p = trunk[2 + j];
        let q = p + d * rng.range(0.106, 0.261) + Y * rng.range(0.084, 0.226);
        b.rod(p, q, 0.00419, SHELL, 5);
        for k in 0..5 {
            let f = dir(k as f32 * 2.41 + id as f32 * 0.7);
            let o = p.lerp(q, 0.17 + k as f32 * 0.198);
            if k == 3 && j > 1 {
                let tip = o + f * 0.058 + Y * 0.099;
                b.rod(o, tip, 0.00373, SHELL, 5);
                b.at(tip, Quat::from_rotation_arc(Y, (f + Y).normalize()), |b| {
                    boll(b, j + id, false)
                });
            } else {
                let color = rgb([0x50752c, 0x789633, 0x628b2b, 0x929f3b][(k + id) % 4]);
                Leaf {
                    base: o,
                    span: f * rng.range(0.082, 0.147) - Y * rng.range(0.017, 0.111),
                    width: rng.range(0.04, 0.079),
                    arch: 0.041,
                    color,
                }
                .form(&mut b.m, 10, 0.278, 0.281, Mat::Leaf);
            }
        }
        b.at(q, Quat::from_rotation_arc(Y, (d + Y).normalize()), |b| {
            boll(b, id, false)
        });
    }
}
fn twig(b: &mut Bench) {
    let stalk = bend(
        vec3(-0.022, -0.051, 0.),
        vec3(-0.013, 0.01, -0.003),
        vec3(0.011, 0.083, -0.005),
    );
    b.tube(&stalk, 0.00263, SHELL, 11);
    b.disc(stalk[0], stalk[1] - stalk[0], 0.00258, 0.00047, OAK);
    for (j, sign) in [(6, -1.), (9, 1.)] {
        let from = stalk[j];
        let to = from + vec3(0.046 * sign, 0.015, 0.013);
        b.tube(&bend(from, from + X * 0.025 * sign, to), 0.00197, SHELL, 9);
        b.at(to, rz(-sign * 1.001) * rx(0.551), |b| boll(b, j, true));
    }
    b.at(stalk[14], rz(-0.146) * rx(0.382), |b| boll(b, 1, true));
}
pub(super) fn models() -> (Model, Model) {
    let plot = Plot::bed(3.21, 2.477, 4, 0.139, 0.262, 0.212);
    let mut rng = Rng::new(38236);
    let base = Bench {
        m: plot.soil(&mut rng),
    };
    let mut plants: Vec<_> = (0..4)
        .map(|id| seedling(0.906, 0.102, |b| bush(b, id)))
        .collect();
    for j in 0..4 {
        for k in 0..5 {
            let p = plot.site(
                (k as f32 - 2. + rng.range(-0.079, 0.054)) * 0.19,
                (j as f32 - 1.5) * 0.25,
            );
            plant(
                &mut plants[(j + 3 * k) % 4],
                p - Y * 0.032,
                ry(TAU * rng.unit()),
                rng.range(0.842, 1.141),
                &mut rng,
            );
        }
    }
    (
        bed("Cotton plot", base, plants, 0.521, 0.423),
        Bench::exhibit("Cotton bolls", -0.391, 0.283, twig),
    )
}
