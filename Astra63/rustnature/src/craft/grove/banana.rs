//! Broad, split laminae and a hanging inflorescence. The hands curve
//! upward above the pointed purple bracts at the end of the same peduncle.
use super::*;

const STALK: Finish = Finish(0x91ab36, Mat::Bark);
const BUD: Finish = Finish(0x92294a, Mat::Petal);

fn leaf(seed: u32, angle: f32) -> Batch {
    spray(|b| {
        let mut rng = Rng::new(seed);
        let color = GREEN.mix(0x0b8343, rng.range(0.31, 0.98));
        let reach = 2.073 - angle * 0.381;
        let bend = rng.range(-0.206, 0.338);
        let point = |v: f32| {
            vec3(
                reach * v,
                v * (1.184 + angle * 0.743) - v * v * (1.592 - angle * 0.434),
                bend * v * v,
            )
        };
        let path = (0..=26)
            .map(|k| {
                let t = k as f32 / 26.;
                (point(t), 0.039 * (1. - t) + 0.004)
            })
            .collect::<Vec<_>>();
        limb(b, &path, STALK.mix(0xede263, 0.46), 8);
        for side in [-1., 1.] {
            let mut flap = 0.;
            let mut cut = 0.;
            for j in 0..31 {
                let torn = j > 1 && j < 28 && rng.unit() < 0.13;
                if torn {
                    flap = rng.range(-0.22, 0.188);
                    cut = rng.range(0.167, 0.531);
                }
                let shade = color.tint(rng.range(0.916, 1.083));
                let a = 0.126 + 0.865 * j as f32 / 31.;
                let offset = if torn { 0.011 } else { 0. };
                let profile = |u: f32, v: f32| {
                    let t = (a + 0.865 * v / 31.).min(1.);
                    let f = ((t - 0.126) / 0.865).clamp(0., 1.);
                    let w = (PI * f).sin().max(0.).powf(0.461) * (0.411 + 0.079 * f);
                    let slope = 0.322 * (t * 5.87 + side).cos();
                    let k = smooth(cut, 1., u);
                    let out = u * w;
                    let tip = v * (1. - v) * 0.012;
                    let height = (slope + 0.46 - 0.85 * u) * out + (flap * k + tip) * w;
                    point(t)
                        + Z * (side * out)
                        + X * (0.281 * out + offset * k * (1. - v))
                        + Y * height
                };
                let first = b.m.vertices.len();
                b.surface([7, 3], Vec2::ONE, Y, profile, |u, v| {
                    let lit = shade
                        .mix(0xa9c437, 0.112 + 0.161 * u)
                        .tint(0.921 + 0.127 * (v * PI).sin());
                    lit.mix(
                        0xdce45b,
                        smooth(0.93, 1., u) * 0.36 + 0.267 * (1. - u).powi(8),
                    )
                });
                // Wind runs out from the midrib across all connected strips.
                for v in &mut b.m.vertices[first..] {
                    v.uv.swap(0, 1);
                }
            }
        }
    })
}

fn fruit(b: &mut Bench, p: Vec3, axis: Vec3, s: f32, green: f32) {
    let places = [
        (0., 0., 0.012),
        (0.051, -0.02, 0.021),
        (0.097, -0.011, 0.038),
        (0.163, 0.019, 0.053),
        (0.219, 0.072, 0.052),
        (0.253, 0.141, 0.046),
        (0.275, 0.194, 0.036),
        (0.281, 0.229, 0.018),
        (0.283, 0.241, 0.009),
    ];
    let first = b.m.vertices.len();
    let path = places.map(|(x, y, r)| (p + (axis * x + Y * y) * s, r * s));
    let gold = Finish(0xffcf26, Mat::Fruit).mix(0xa3c537, green);
    limb(b, &path, gold, 9);
    let alt = rgb(0x72ae34).lerp(rgb(0x8bc732), green);
    for v in &mut b.m.vertices[first..] {
        let value = f32::from(v.pigment[0]) / (gold.color().x * 255.);
        v.uv[0] /= TAU * 0.053 * s;
        v.uv[1] /= 0.411 * s;
        v.data = (alt * value).extend(1.).to_array();
    }
    b.ball(path[8].0, vec3(0.014, 0.016, 0.015) * s, TWIG, 6);
}

fn bunch(b: &mut Bench, d: Vec3) {
    let stalk = [
        (Y * 2.079, 0.077),
        (Y * 2.29 + d * 0.243, 0.071),
        (Y * 2.319 + d * 0.573, 0.062),
        (Y * 2.17 + d * 0.767, 0.054),
        (Y * 1.941 + d * 0.819, 0.052),
        (Y * 1.169 + d * 0.879, 0.039),
        (Y * 0.99 + d * 0.863, 0.031),
    ];
    limb(b, &stalk, STALK, 11);
    let mut rng = Rng::new(3690);
    for i in 0..6 {
        let t = i as f32 / 6.;
        let base = stalk[4].0.lerp(stalk[5].0, t);
        let n = 12 - i / 2;
        for j in 0..n {
            let a = j as f32 * TAU / n as f32 + i as f32 * 2.366;
            let axis = dir(a);
            fruit(
                b,
                base,
                axis,
                (1. - t * 0.261) * rng.range(0.923, 1.024),
                0.087 + 0.76 * t * t,
            );
        }
        b.ball(base, vec3(0.083, 0.048, 0.083), STALK.tint(0.76), 8);
    }
    let tip = stalk[6].0;
    for i in 0..6 {
        let y = 1.092 + 0.033 * i as f32;
        b.turn(
            d * 0.869 + Y * y,
            Y,
            &[(0.037, -0.014), (0.052, 0.), (0.045, 0.011), (0.036, 0.016)],
            BUD.tint(0.981),
            12,
        );
    }
    b.turn(
        tip,
        -Y,
        &[
            (0.027, -0.058),
            (0.073, 0.),
            (0.123, 0.127),
            (0.114, 0.186),
            (0.089, 0.269),
            (0.023, 0.397),
            (0., 0.419),
        ],
        BUD,
        15,
    );
    for i in 0..9 {
        let q = dir(i as f32 * 2.399);
        let out = if i < 3 { 0.238 } else { 0.029 };
        let paint = BUD.mix(0xde3c5f, (9 - i) as f32 * 0.063);
        b.surface(
            [6, 11],
            vec2(0.17, 0.43),
            q,
            |u, t| {
                let h = t * 0.383;
                let w = 0.105 * (t * PI).sin().max(0.).powf(0.62);
                let r = 0.072 + 0.068 * (t * PI).sin() - t * t * 0.058 + out * t * t;
                tip + q * r + q.cross(Y) * w * (u * 2. - 1.) - Y * (h - out * t.powi(3) * 1.86)
            },
            |u, t| paint.mix(0xff9c93, 0.48 * ((u - 0.5) * 2.).abs().powi(6) + 0.188 * t),
        );
    }
}

pub(super) fn plantain() -> Model {
    let mut leaves = vec![
        leaf(87421, -0.649),
        leaf(51207, -0.036),
        leaf(9475, 0.51),
        leaf(16625, 1.039),
    ];
    let model = Bench::exhibit("Banana plant", 0.193, 0.148, |b| {
        let mut rng = Rng::new(45176);
        let stem = [
            (O, 0.197),
            (Y * 0.461, 0.164),
            (Y * 1.419, 0.118),
            (Y * 2.402, 0.083),
        ];
        limb(b, &stem, STALK, 15);
        for i in 0..22 {
            let d = dir(i as f32 * 2.399);
            let p = d * 0.198;
            let len = 0.181 + 0.086 * (i as f32 * 6.721).cos();
            Leaf {
                base: p,
                span: d * len + Y * 0.053,
                width: 0.049,
                arch: len * 0.484,
                color: rgb(0x849628),
            }
            .broad(&mut b.m, 7, 0.417);
        }
        for i in 0..17 {
            let d = dir(i as f32 * 2.399);
            let c = if i < 4 {
                TIMBER
            } else {
                STALK.mix(0xbdc843, rng.range(0.17, 0.73))
            };
            let h = 0.441 + i as f32 * 0.112;
            b.surface(
                [7, 17],
                vec2(0.19, h),
                d,
                |u, t| {
                    let a = (u - 0.5) * 1.57;
                    let r = 0.219 - 0.053 * h * t
                        + 0.077 * t.powi(6)
                        + 0.008 * (t * 13. + i as f32).cos();
                    (d * a.cos() + d.cross(Y) * a.sin()) * r
                        + Y * (h * t - 0.089 * t.powi(4) * a.abs())
                },
                |u, t| {
                    c.mix(0xc78936, (1. - t) * 0.42)
                        .tint(0.96 + 0.098 * (u * PI).sin())
                },
            );
        }
        for i in 0..14 {
            let k = i / 4;
            let a = i as f32 * 2.4;
            let front = a.sin() > 0.72;
            let k = if front { k.max(2) } else { k };
            let axis = ry(-a) * rz(rng.range(-0.031, 0.119));
            let p = Y * (1.811 + 0.197 * k as f32);
            let gain = rng.range(0.819, 1.18);
            plant(
                &mut leaves[k],
                p,
                axis,
                rng.range(0.812, 1.159),
                Vec3::splat(gain),
            );
        }
        bunch(b, dir(0.794));
        let base = vec3(-0.513, 0., -0.107);
        limb(b, &[(base, 0.109), (base + Y * 0.674, 0.064)], STALK, 9);
        for i in 0..7 {
            let q = ry(i as f32 * 2.399) * rz(0.38);
            plant(
                &mut leaves[1 + i % 3],
                base + Y * 0.597,
                q,
                rng.range(0.241, 0.489),
                vec3(1.112, 1.151, 1.),
            );
        }
    });
    crown(model, leaves, 4.3, 0.027).interactive(["Green fruit", "Ripe fruit"])
}
