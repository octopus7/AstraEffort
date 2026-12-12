//! A working tower mill with a timber gallery and furled or set canvas.
//! All four spars rotate in a common plane clear of the balustrade.
use super::*;
const HUB: Vec3 = vec3(0., 8.86, 3.481);
const LIME: Finish = Finish(0xffe1af, Mat::Plaster);
const RADIUS: f32 = 6.927;
fn house(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (2.61, 0.),
            (2.61, 0.19),
            (2.49, 0.24),
            (2.39, 0.809),
            (1.581, 8.017),
            (0., 8.017),
        ],
        LIME,
        48,
    );
    for j in 0..3 {
        for i in 0..26 {
            let r = ry(TAU * (i as f32 + 0.5 * j as f32) / 26.);
            let p = r * Z * (2.48 - 0.031 * j as f32) + Y * (0.17 + 0.281 * j as f32);
            b.at(p, r, |b| {
                b.block(
                    O,
                    vec3(0.599, 0.291, 0.237),
                    0.042,
                    Finish(0x997b5a, Mat::Stone).tint(0.816 + 0.034 * ((i + 3 * j) % 7) as f32),
                )
            })
        }
    }
    b.turn(
        O,
        Y,
        &[
            (1.693, 7.866),
            (1.875, 8.108),
            (1.737, 9.101),
            (1.326, 9.494),
            (0., 9.892),
        ],
        BLUE,
        40,
    );
    for (i, (h, r)) in [
        (9.091, 2.034),
        (9.343, 1.85),
        (9.667, 1.538),
        (9.941, 1.128),
        (10.229, 0.51),
    ]
    .into_iter()
    .enumerate()
    {
        let paint = Finish(0xbb4933, Mat::Tile).tint(0.727 + 0.067 * i as f32);
        b.turn(
            Y * h,
            Y,
            &[
                (0., 0.),
                (r, 0.),
                (r, 0.097),
                ((r - 0.559_f32).max(0.), 0.441),
                (0., 0.448),
            ],
            paint,
            36,
        );
    }
    b.ball(Y * 10.633, Vec3::splat(0.13), BRASS, 12);
    for i in 0..4 {
        b.at(O, ry(FRAC_PI_2 * i as f32), |b| {
            if i % 2 == 0 {
                b.at(vec3(0., 1.117, 2.461), rx(-0.102), |b| {
                    b.block(O, vec3(1.23, 2.25, 0.214), 0.105, WALNUT);
                    for j in 0..6 {
                        b.block(
                            vec3(-0.42 + 0.168 * j as f32, -0.037, 0.127),
                            vec3(0.157, 2.047, 0.107),
                            0.021,
                            BLUE,
                        );
                    }
                    for y in [-0.707, 0.724] {
                        b.block(vec3(0., y, 0.214), vec3(1.031, 0.074, 0.047), 0.021, IRON);
                    }
                    b.ball(vec3(0.328, 0., 0.216), Vec3::splat(0.061), BRASS, 10);
                });
            } else {
                b.at(vec3(0., 1.849, 2.312), rx(-0.108), |b| {
                    b.block(O, vec3(0.989, 1.117, 0.164), 0.046, WALNUT);
                    b.block(
                        Z * 0.081,
                        vec3(0.798, 0.951, 0.079),
                        0.031,
                        Finish(0x304650, Mat::Enamel),
                    );
                    b.block(Z * 0.131, vec3(0.051, 0.961, 0.041), 0.013, LINEN);
                    b.block(Z * 0.131, vec3(0.791, 0.063, 0.041), 0.013, LINEN);
                    b.block(Z * 0.142 - Y * 0.548, vec3(1.144, 0.11, 0.268), 0.021, BLUE);
                });
            }
            b.at(vec3(0., 6.219, 1.806), rx(-0.111), |b| {
                b.block(O, vec3(0.966, 1.358, 0.151), 0.054, WALNUT);
                b.block(
                    Z * 0.078,
                    vec3(0.756, 1.143, 0.074),
                    0.031,
                    Finish(0x294859, Mat::Enamel),
                );
                for s in [-1., 1.] {
                    b.block(
                        Y * 0.192 * s + Z * 0.131,
                        vec3(0.781, 0.052, 0.046),
                        0.011,
                        LINEN,
                    );
                    b.block(X * s * 0.717, vec3(0.431, 1.299, 0.126), 0.024, BLUE);
                }
                b.block(Z * 0.13, vec3(0.05, 1.191, 0.047), 0.012, LINEN);
            });
        });
    }
    for j in 0..24 {
        b.at(O, ry(TAU * j as f32 / 24.), |b| {
            b.block(vec3(0., 4.043, 2.58), vec3(0.802, 0.153, 1.19), 0.038, OAK);
            b.rail(
                vec3(0., 2.83, 2.128),
                vec3(0., 4.041, 3.061),
                0.154,
                0.142,
                0.028,
                WALNUT,
            );
            b.rod(
                vec3(0., 4.086, 3.041),
                vec3(0., 5.012, 3.041),
                0.058,
                WALNUT,
                8,
            );
        });
    }
    for h in [4.597, 5.013] {
        b.ring(Y * h, Y, 3.037, 0.056, WALNUT);
    }
}
fn sails(b: &mut Bench) {
    for i in 0..4 {
        b.at(HUB, rz(i as f32 * FRAC_PI_2), |b| {
            b.block(Y * 3.452, vec3(0.256, 6.904, 0.219), 0.044, WALNUT);
            for x in [-0.49, 0.541, 1.12] {
                b.block(vec3(x, 4.511, 0.), vec3(0.083, 4.815, 0.103), 0.023, OAK);
            }
            for j in 0..11 {
                b.block(
                    vec3(0.322, 2.133 + j as f32 * 0.469, 0.067),
                    vec3(1.803, 0.097, 0.079),
                    0.017,
                    OAK,
                );
            }
        });
    }
}
fn sailcloth(b: &mut Bench) {
    for i in 0..4 {
        b.joint(i + 1, |b| {
            b.at(HUB, rz(i as f32 * FRAC_PI_2), |b| {
                b.surface(
                    [9, 32],
                    vec2(1.12, 4.687),
                    Z,
                    |u, v| {
                        vec3(
                            u * 1.108,
                            2.141 + 4.677 * v,
                            0.138 + 0.111 * (PI * u).sin() * (0.97 - 0.181 * (v * TAU * 5.).cos()),
                        )
                    },
                    |u, v| {
                        if u > 0.912 || v > 0.923 || (0.814..0.874).contains(&v) {
                            Finish(RED.0, Mat::Canvas)
                        } else {
                            LINEN
                        }
                    },
                );
            })
        });
    }
}
pub(super) fn make(b: &mut Bench) {
    house(b);
    b.disc(vec3(0., 8.86, 2.43), Z, 0.216, 2.3, IRON);
    b.disc(HUB, Z, 0.433, 0.412, BLUE);
    b.disc(HUB + Z * 0.214, Z, 0.354, 0.096, BRASS);
    b.joint(0, sails);
    sailcloth(b);
}
pub(super) fn pose(t: f32, a: f32, out: &mut Vec<Mat4>) {
    let rotor = pivot(HUB, rz(-0.261 - t * 0.392));
    out.push(rotor);
    let scale = 1. - a * 0.943;
    for i in 0..4 {
        let q = rz(i as f32 * FRAC_PI_2);
        let pole = HUB + q * Y * 2.141;
        let fold = Mat4::from_translation(pole)
            * Mat4::from_quat(q)
            * Mat4::from_scale(vec3(1., scale, 1.))
            * Mat4::from_quat(q.inverse())
            * Mat4::from_translation(-pole);
        out.push(rotor * fold);
    }
}
pub(super) fn sweep() -> Vec<Vec3> {
    (0..60)
        .map(|i| HUB + around(Z, TAU * i as f32 / 60.) * (RADIUS + 0.144) + Z * 0.246)
        .collect()
}
