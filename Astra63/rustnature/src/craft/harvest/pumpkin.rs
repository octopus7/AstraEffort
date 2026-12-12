//! Ribbed winter squash. The longitudinal furrows continue to both the
//! stalk depression and the small blossom scar on the underside.
use super::*;
const STEM_COAT: Finish = Finish(0x69722c, Mat::Bark);
fn pumpkin(b: &mut Bench, r: f32, colour: u32, id: usize, detail: bool) {
    let segments = 10 + id % 4;
    let rib = |a: f32, t: f32| {
        let theta = a * segments as f32 + 0.637 * t + 0.069 * (3. * a).cos();
        (0.5 + 0.5 * theta.cos()).powf(2.3)
    };
    let shape = |a: f32, t: f32| {
        let (s, c) = ((t - 0.5) * PI).sin_cos();
        let groove = rib(a, t);
        let width = c.max(0.).powf(0.731) * (1. - 0.081 * groove + 0.019 * (3. * a).sin());
        let y = (0.821 * s - 0.183 * s.powi(13)) * (1. - 0.071 * groove);
        vec2(width, y) * r
    };
    let paint = |a: f32, t: f32| {
        let shade = 1. - 0.216 * rib(a, t) + 0.08 * (a * 6. + 0.2).cos();
        Finish(colour, Mat::Fruit).tint(shade)
    };
    fruit(b, O, if detail { 160 } else { segments * 4 }, shape, paint);
    b.ball(
        -Y * 0.639 * r,
        vec3(0.094, 0.038, 0.089) * r,
        Finish(0x7a4b1e, Mat::Bark),
        14,
    );
    let p = Y * 0.612 * r;
    let stalk = |t: f32| {
        let d = 0.494 * t;
        p + vec3(0.117 * t * t, d, 0.099 * (PI * t).sin()) * r
    };
    let width = |t: f32| r * (0.116 + 0.134 * (1. - t).powi(5) + 0.004 * (t * 7.).sin());
    b.surface(
        [if detail { 36 } else { 12 }, 12],
        vec2(r * 0.91, r * 0.604),
        O,
        |u, t| {
            let a = -TAU * u;
            stalk(t) + dir(a) * width(t) * (1. + 0.139 * (a * 6. + 3. * t).cos())
        },
        |u, t| STEM_COAT.tint(1.12 + 0.23 * (TAU * 6. * u - 3. * t).cos()),
    );
    b.disc(
        stalk(1.),
        Y,
        r * 0.113,
        r * 0.018,
        Finish(0xb99a52, Mat::EndGrain),
    );
    if detail {
        for j in 0..6 {
            let path: Vec<_> = (0..=28)
                .map(|k| {
                    let t = k as f32 / 28.;
                    let a = TAU * j as f32 / 6. - 0.5 * t;
                    stalk(t) + dir(a) * width(t) * 1.127
                })
                .collect();
            b.tube(&path, r * 0.012, STEM.tint(1.29), 6);
        }
        let tip = stalk(0.613);
        let q = tip + vec3(-0.092, 0.039, 0.023);
        b.tube(&bend(tip, q + Y * 0.033 + X * 0.052, q), 0.0048, STEM, 9);
        b.at(q, rx(0.816), |b| {
            Leaf {
                base: O,
                span: vec3(-0.12, -0.039, -0.037),
                width: 0.069,
                arch: 0.034,
                color: rgb(0x61972f),
            }
            .form(&mut b.m, 30, 0.168, 0.292, Mat::Leaf);
        });
        let curl: Vec<_> = (0..=69)
            .map(|i| {
                let t = i as f32 / 69.;
                let a = t * TAU * 2.16;
                let r = 0.037 * (1. - 0.858 * t);
                tip + vec3(0.078 - r * a.cos(), 0.027 + r * a.sin(), 0.048 * t)
                    * smooth(0., 0.179, t)
            })
            .collect();
        b.tube(&curl, 0.0024, STEM.tint(1.07), 7);
    }
}

fn runner(b: &mut Bench, id: usize) {
    let mut rng = Rng::new(6210 + id as u32 * 157);
    let path: Vec<_> = (0..=15)
        .map(|i| {
            let u = i as f32 / 15.;
            vec3(
                (u - 0.5) * 0.825,
                0.033 + 0.014 * (u * 6.).sin(),
                0.072 * (u * 5.4 + id as f32).sin(),
            )
        })
        .collect();
    b.tube(&path, 0.008, STEM, 7);
    for k in 0..11 {
        let start = path[k + 2];
        let side = if k % 2 == 0 { 1. } else { -1. };
        let p = start
            + vec3(
                rng.range(-0.108, 0.109),
                rng.range(0.071, 0.157),
                side * 0.048,
            );
        b.rod(start, p, 0.0051, STEM, 6);
        let span = vec3(
            rng.range(-0.193, 0.168),
            rng.range(-0.073, 0.037),
            side * rng.range(0.121, 0.221),
        );
        let color = rgb([0x598525, 0x72952d, 0x466b25, 0x49832f][(id + k) % 4]);
        Leaf {
            base: p,
            span,
            width: span.length() * 0.641,
            arch: 0.042,
            color,
        }
        .form(&mut b.m, 13, rng.range(-0.48, 0.405), 0.325, Mat::Leaf);
        if (k + id) % 7 == 3 {
            b.at(p, rx(0.63), |b| {
                for j in 0..5 {
                    let q = ry(j as f32 * TAU / 5.) * rz(0.877);
                    b.at(O, q, |b| {
                        b.ball(
                            X * 0.031,
                            vec3(0.036, 0.009, 0.022),
                            Finish(0xffbd23, Mat::Petal),
                            9,
                        )
                    });
                }
            });
        }
    }
}
pub(super) fn models() -> (Model, Model) {
    let plot = Plot::bed(2.797, 2.067, 3, 0.088, 0.226, 0.49);
    let mut rng = Rng::new(9593);
    let mut base = Bench {
        m: plot.soil(&mut rng),
    };
    let mut plants: Vec<_> = (0..4)
        .map(|id| seedling(0.44, 0.059, |b| runner(b, id)))
        .collect();
    for row in 0..3 {
        let v = (row as f32 - 1.) / 3.;
        for col in 0..3 {
            let u = (col as f32 - 1.) * 0.319;
            let p = plot.site(u, v);
            plant(
                &mut plants[(row * 3 + col) % 4],
                p - Y * 0.032,
                ry(rng.range(-0.14, 0.18)),
                1.,
                &mut rng,
            )
        }
        for j in 0..4 {
            let u = (j as f32 - 1.5 + rng.range(-0.18, 0.151)) * 0.222;
            let p = plot.site(u, v + rng.range(-0.042, 0.067));
            let id = 4 * row + j;
            let r = rng.range(0.137, 0.258);
            let colour = match id {
                1 | 9 => 0x72842f,
                7 => 0xf5af42,
                0 | 4 | 11 => 0xe97912,
                _ => 0xf5911b,
            };
            base.at(
                p + Y * r * 0.626,
                ry(rng.unit() * TAU) * rz(rng.range(-0.146, 0.142)),
                |b| pumpkin(b, r, colour, id, false),
            );
        }
    }
    (
        bed("Pumpkin patch", base, plants, 0.572, 0.51),
        Bench::exhibit("Sugar pumpkin", 0.429, 0.258, |b| {
            pumpkin(b, 0.193, 0xf18a1f, 2, true)
        }),
    )
}
