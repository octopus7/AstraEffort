//! A leaning coconut palm. Paired pinnae roll downward from the curved
//! rachis of each frond and narrow along its outer third.
use super::*;

fn frond(seed: u32, tilt: f32) -> Batch {
    spray(|b| {
        let mut rng = Rng::new(seed);
        let bend = rng.range(-0.28, 0.3187);
        let color = GREEN.mix(0x096448, rng.range(0., 0.61));
        let stem = Finish(0xa7b443, Mat::Bark);
        let reach = 2.86 - tilt * 0.79;
        let at = |t: f32| {
            vec3(
                t * reach,
                t * (tilt * 1.43 + 1.928) - t * t * (2.768 - tilt * 0.234),
                bend * t * t + 0.083 * (3.42 * t).sin(),
            )
        };
        let spine = (0..=24)
            .map(|i| {
                let t = i as f32 / 24.;
                (at(t), 0.0083 + 0.061 * (1. - t).powf(1.391))
            })
            .collect::<Vec<_>>();
        limb(b, &spine, stem, 7);
        for s in [-1., 1.] {
            for i in 0..47 {
                let t = 0.079 + 0.901 * (i as f32 + rng.range(0., 0.61)) / 47.;
                let p = at(t);
                let u = (at(t + 0.013) - at(t)).normalize();
                let side = u.cross(Y).normalize() * s;
                let up = (u.cross(side) * (-s)).normalize();
                let width =
                    (0.19 + 0.74 * (PI * t).sin().max(0.).powf(0.63)) * rng.range(0.83, 1.14);
                let taper = smooth(0.72, 1., t);
                let span = side * width * (0.85 - taper * 0.43)
                    + u * (width * (0.28 + t * 0.69) + 0.119)
                    - Y * width * rng.range(0.39, 0.83);
                let mut c = color.mix(0xb9d84c, 0.087 + 0.239 * t + rng.range(0., 0.33));
                if rng.unit() < 0.061 {
                    c = c.mix(0xc2a338, 0.32);
                }
                let curl = rng.range(0.07, 0.209);
                let rib = span.cross(up).normalize() * s;
                let center = |v: f32| {
                    p + span * v + up * (curl * (4. * v * (1. - v))) + Y * 0.14 * v * (1. - v)
                };
                let row = |j: usize| {
                    let v = j as f32 / 7.;
                    let half = (0.044 + width * 0.031) * (1. - v).powf(0.648);
                    let normal = (up + side * (1.27 * v - 0.32)).normalize();
                    [-1.0_f32, 0., 1.].map(|f| {
                        let a = center(v) + rib * half * f - normal * half * 0.43 * f.abs();
                        let n = (normal + rib * f * 0.29).normalize();
                        c.tint(0.752 + 0.419 * v + 0.13 * (1. - f.abs())).vertex(
                            a,
                            n,
                            vec2(f * 0.5 + 0.5, v),
                        )
                    })
                };
                let mut old = row(0);
                for j in 1..=7 {
                    let new = row(j);
                    for k in 0..2 {
                        b.m.panel([old[k], old[k + 1], new[k + 1], new[k]]);
                    }
                    old = new;
                }
            }
        }
    })
}

pub(super) fn coconut() -> Model {
    let mut branches = vec![
        frond(56577, -0.346),
        frond(9551, 0.127),
        frond(78381, 0.586),
        frond(23921, 1.098),
    ];
    let palm = Bench::exhibit("Coconut palm", 0.489, 0.091, |b| {
        let mut rng = Rng::new(28537);
        let at = |t: f32| {
            vec3(
                -0.94 + 2.114 * t * t * (2.25 - 1.25 * t),
                4.47 * t + 0.358 * t * t,
                0.254 * (t * 4.81).sin(),
            )
        };
        let radius =
            |t: f32| 0.184 + 0.22 * (-8. * t).exp() + 0.073 * t.powi(12) + 0.055 * (t * 6.1).cos();
        let bark = TIMBER.mix(0xc99e5f, 0.58);
        roots(b, at(0.), 0.248, bark, 402);
        let path = (0..=38)
            .map(|i| {
                let t = i as f32 / 38.;
                (at(t), radius(t))
            })
            .collect::<Vec<_>>();
        limb(b, &path, bark, 18);
        for i in 1..=37 {
            let t = i as f32 / 38.;
            let d = (at(t + 0.013) - at(t)).normalize();
            let r = radius(t);
            let c = bark.tint(rng.range(0.749, 1.14));
            b.turn(
                at(t),
                d,
                &[
                    (r * 0.81, -0.067),
                    (r * 1.057, -0.039),
                    (r * 1.113, 0.011),
                    (r * 0.874, 0.061),
                ],
                c,
                18,
            );
            b.turn(
                at(t),
                d,
                &[
                    (r * 1.069, -0.031),
                    (r * 1.127, -0.018),
                    (r * 1.131, 0.),
                    (r * 0.97, 0.013),
                ],
                c.tint(0.753),
                18,
            );
        }
        let top = at(1.);
        for i in 0..21 {
            let d = dir(i as f32 * 2.399);
            let t = i as f32 / 21.;
            let base = top - Y * (0.45 - 0.69 * t);
            let end = base + d * rng.range(0.352, 0.54) + Y * (0.45 * t - 0.19);
            limb(
                b,
                &[
                    (base, 0.146),
                    (base.lerp(end, 0.51) + Y * 0.083, 0.144),
                    (end, 0.034),
                ],
                bark.mix(0x83731b, t).tint(rng.range(0.67, 1.14)),
                7,
            );
        }
        for i in 0..18 {
            let k = if i == 2 || i == 7 { 2 } else { i / 5 };
            let p = top + Y * (0.134 * k as f32 - 0.059);
            let rot =
                ry(i as f32 * 2.399 + rng.range(-0.043, 0.041)) * rx(rng.range(-0.061, 0.082));
            let tone = Vec3::splat(rng.range(0.82, 1.18))
                * [
                    vec3(1., 0.831, 0.673),
                    Vec3::ONE,
                    vec3(1.043, 1.07, 0.923),
                    vec3(1.26, 1.087, 1.),
                ][k];
            plant(&mut branches[k], p, rot, rng.range(0.88, 1.11), tone);
        }
        for i in 0..12 {
            let d = dir(i as f32 * 2.4);
            let pos = top + d * rng.range(0.411, 0.581) - Y * (0.579 + (i % 3) as f32 * 0.176);
            b.rod(top, pos, 0.024, Finish(0xa27d24, Mat::Bark), 6);
            let color = Finish(0x93a738, Mat::Fruit).mix(0xe9972b, rng.range(0.12, 0.72));
            b.at(
                pos,
                Quat::from_rotation_arc(Y, (top - pos).normalize()),
                |b| {
                    b.ball(O, vec3(0.171, 0.216, 0.179), color, 13);
                    b.ball(Y * 0.186, vec3(0.082, 0.046, 0.082), color.tint(0.59), 9);
                },
            );
        }
    });
    crown(palm, branches, 6.421, 0.028)
}
