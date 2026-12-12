//! Layered curtains of thin whips with narrow, silvery lanceolate leaves.
use super::*;

fn curtain(seed: u32) -> Batch {
    spray(|b| {
        let mut rng = Rng::new(seed);
        let stalk = Finish(0x879538, Mat::Bark);
        for j in 0..7 {
            let d = dir(j as f32 * 2.39);
            let side = d.cross(Y);
            let phase = rng.unit() * TAU;
            let drop = rng.range(1.23, 2.514);
            let offset = rng.range(0.204, 0.468);
            let tint = GREEN.mix(0xb8ca43, rng.range(0.14, 0.81));
            let point = |t: f32| {
                d * ((1. - (-14. * t).exp()) * offset + 0.083 * t * (phase + 4.3 * t).sin())
                    + side * (0.061 * t * (7.74 * t + phase).cos())
                    + Y * (0.283 * (1. - (-10. * t).exp()) - drop * t)
            };
            let segs = (0..=13)
                .map(|k| {
                    let t = k as f32 / 13.;
                    (point(t), 0.012 * (1. - 0.74 * t))
                })
                .collect::<Vec<_>>();
            limb(b, &segs, stalk, 4);
            for k in 0..43 {
                let t = (k as f32 + rng.unit()) / 43.;
                let q = dir(2.92 * k as f32 + phase);
                let u = t * 13.;
                let i = (u as usize).min(12);
                let p = segs[i].0.lerp(segs[i + 1].0, u - i as f32);
                let len = rng.range(0.124, 0.272) * (1. - t * t * 0.263);
                let slope = rng.range(0.52, 0.91);
                let v = (q * (1.02 - slope * 0.62) - Y * slope + d * 0.22).normalize();
                let c = tint.mix(0xe2ea67, t * t * 0.47).tint(rng.range(0.78, 1.19));
                Leaf {
                    base: p,
                    span: v * len,
                    width: len * 0.132,
                    arch: len * 0.176,
                    color: c.color(),
                }
                .broad(&mut b.m, 4, rng.range(-0.72, 0.91));
            }
        }
    })
}

pub(super) fn weeping() -> Model {
    let mut sprays: Vec<_> = (0..5).map(|i| curtain(718213 + i * 8699)).collect();
    let model = Bench::exhibit("Weeping willow", 0.329, 0.134, |b| {
        let mut rng = Rng::new(52874);
        let bark = TIMBER.mix(0x443d38, 0.58);
        roots(b, O, 0.497, bark, 7132);
        let trunk = [
            (O, 0.607),
            (Y * 0.491, 0.532),
            (vec3(0.19, 1.121, 0.16), 0.384),
            (vec3(0.208, 1.636, 0.071), 0.329),
            (vec3(-0.13, 2.247, -0.125), 0.264),
            (vec3(-0.23, 2.946, -0.21), 0.189),
            (vec3(-0.17, 3.603, 0.017), 0.144),
            (vec3(-0.117, 4.276, 0.216), 0.068),
        ];
        limb(b, &trunk, bark, 32);
        for i in 0..17 {
            let d = dir(2.399 * i as f32 - 0.914);
            let side = d.cross(Y);
            let index = 2 + i / 3;
            let base = trunk[index].0;
            let t = i as f32 / 17.;
            let arc = 2.983 - 2.272 * t;
            let summit = Y * (4.101 + t * 1.53 + rng.range(-0.476, 0.37)) + d * arc;
            let knee = base.lerp(summit, 0.45) + side * rng.range(-0.54, 0.463) - Y * 0.087;
            let shoulder = base.lerp(summit, 0.731) + Y * 0.382;
            let out = summit + d * 0.414 - Y * rng.range(0.078, 0.394);
            let thick = 0.206 * (1. - t * 0.73);
            limb(
                b,
                &[
                    (base, thick),
                    (knee, thick * 0.623),
                    (shoulder, thick * 0.38),
                    (summit, thick * 0.218),
                    (out, 0.014),
                ],
                bark,
                12,
            );
            for j in 0..9 {
                let from = match j {
                    0 | 1 => knee,
                    2..=5 => shoulder,
                    6 | 7 => summit,
                    _ => out,
                };
                let s = if j % 2 == 0 { 1. } else { -1. };
                let reach = if j == 8 {
                    0.107
                } else {
                    rng.range(0.386, 1.112)
                };
                let p = from
                    + side * s * reach
                    + d * rng.range(0.039, 0.489)
                    + Y * rng.range(0.139, 0.467);
                let m = from.lerp(p, 0.554) + Y * 0.17 - side * s * 0.046;
                limb(b, &[(from, thick * 0.236), (m, 0.022), (p, 0.009)], TWIG, 6);
                // Flatten each arch under a fan of short shoots. The whips
                // below remain separate and can sway without opening holes.
                for k in 0..12 {
                    let q = dir(k as f32 * 2.39);
                    let pt = m + q * 0.18 + Y * (0.021 + 0.117 * (k as f32 * 1.743).cos().abs());
                    b.rod(m, pt, 0.0037, TWIG, 4);
                    for l in 0..6 {
                        let r = dir(2.4 * l as f32 + k as f32);
                        let span = (r * 0.56 + q * 0.67 - Y * (0.183 * l as f32)) * 0.23;
                        let c =
                            GREEN.mix(0xb4c940, 0.374 + (2.71 * l as f32 + k as f32).cos() * 0.18);
                        Leaf {
                            base: pt,
                            span,
                            width: 0.042,
                            arch: 0.056,
                            color: c.color(),
                        }
                        .broad(&mut b.m, 4, 0.467);
                    }
                }
                let scale = ((p.y - rng.range(0.4, 1.61)) / 2.326).clamp(0.52, 1.479);
                let tint = vec3(1., 1., 1.036) * rng.range(0.76, 1.14) * (0.82 + t * 0.29);
                plant(
                    &mut sprays[(i + j) % 5],
                    p,
                    ry(rng.unit() * TAU),
                    scale,
                    tint,
                );
            }
        }
    });
    crown(model, sprays, 5.801, 0.021)
}
