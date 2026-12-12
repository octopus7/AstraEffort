//! A freestanding greenhouse with a brick skirt, glazed panes, two
//! ridge-hinged vents and individual terracotta pots on wood slats.
use super::*;
const BAR: Finish = Finish(0x245e53, Mat::Enamel);
const TRIM: Finish = Finish(0xe9ba72, Mat::Metal);
const PANE: Finish = Finish(0x83c4cf, Mat::Enamel);
const WALL: Finish = Finish(0xbe6748, Mat::Brick);
const RIDGE: f32 = 2.638;
fn pane(b: &mut Bench, p: Vec3, size: Vec3) {
    b.glass(0.114, |b| b.block(p, size, 0.0022, PANE));
}
fn brick(b: &mut Bench, p: Vec3, span: f32, count: usize) {
    let w = span / count as f32;
    for row in 0..3 {
        for i in 0..count {
            let q = p + X * (w * (i as f32 + 0.5) - span * 0.5) + Y * (0.079 + row as f32 * 0.152);
            b.block(
                q,
                vec3(w - 0.008, 0.147, 0.136),
                0.013,
                WALL.tint(0.764 + 0.097 * ((i + row * 2) % 5) as f32),
            );
        }
    }
}
fn walls(b: &mut Bench) {
    b.block(
        Y * 0.053,
        vec3(2.338, 0.106, 2.78),
        0.036,
        Finish(0x9d8e7a, Mat::Stone),
    );
    for s in [-1., 1.] {
        b.at(X * 1.163 * s, ry(s * FRAC_PI_2), |b| {
            brick(b, O, 2.783, 8);
            for i in 0..5 {
                let p = X * (i as f32 - 2.) * 0.686;
                b.block(p + Y * 1.19, vec3(0.073, 1.526, 0.077), 0.014, BAR);
                if i < 4 {
                    pane(b, p + vec3(0.343, 1.183, 0.), vec3(0.652, 1.437, 0.014));
                }
            }
            for h in [0.473, 1.01, 1.913] {
                b.block(Y * h, vec3(2.852, 0.061, 0.096), 0.011, BAR);
            }
        });
        b.at(Z * s * 1.372, ry(if s > 0. { 0. } else { PI }), |b| {
            for side in [-1., 1.] {
                brick(b, X * side * 0.793, 0.742, 2);
                pane(b, vec3(0.784 * side, 1.176, 0.), vec3(0.692, 1.441, 0.014));
                b.block(
                    X * side * 0.417 + Y * 0.997,
                    vec3(0.067, 1.879, 0.086),
                    0.012,
                    BAR,
                );
                for h in [0.473, 1.01] {
                    b.block(
                        X * side * 0.787 + Y * h,
                        vec3(0.708, 0.061, 0.079),
                        0.011,
                        BAR,
                    );
                }
                let end = vec3(1.217 * side, 1.879, 0.);
                b.rail(end, Y * RIDGE, 0.079, 0.091, 0.013, BAR);
            }
            b.block(Y * 1.912, vec3(2.422, 0.094, 0.113), 0.018, BAR);
            b.glass(0.13, |b| {
                b.plate(
                    Y * 1.931,
                    &[vec2(-1.111, 0.), vec2(1.111, 0.), vec2(0., 0.677)],
                    0.012,
                    0.004,
                    PANE,
                )
            });
            for i in -2..=2 {
                let high = 0.681 - 0.236 * (i as f32).abs();
                b.block(
                    vec3(0.378 * i as f32, 1.931 + high * 0.5, 0.),
                    vec3(0.042, high, 0.054),
                    0.008,
                    BAR,
                );
            }
            b.block(Y * 0.444, vec3(0.806, 0.723, 0.083), 0.009, TEAL);
            for h in [0.826, 1.348] {
                b.block(Y * h, vec3(0.79, 0.051, 0.074), 0.008, BAR);
            }
            b.block(Y * 1.331, vec3(0.051, 1.091, 0.074), 0.009, BAR);
            pane(b, Y * 1.343, vec3(0.809, 1.066, 0.012));
            b.block(
                Y * 0.429 + Z * 0.041,
                vec3(0.632, 0.462, 0.033),
                0.009,
                BLUE,
            );
            b.label(vec3(0., 0.437, 0.061), "NURSERY", 0.064, LINEN);
            b.pin(vec3(0.347, 0.819, 0.061), Z, 0.052, BRASS);
        });
    }
}
fn roof(b: &mut Bench) {
    for s in [-1., 1.] {
        b.at(Y * RIDGE, rz(-s * 0.556), |b| {
            b.hinge(O, Z, s * 0.802, |b| {
                pane(b, X * s * 0.691, vec3(1.363, 0.014, 2.729));
                for j in -2..=2 {
                    b.block(
                        vec3(0.723 * s, 0.023, j as f32 * 0.686),
                        vec3(1.458, 0.072, 0.06),
                        0.011,
                        BAR,
                    );
                }
                b.block(X * s * 1.401, vec3(0.071, 0.091, 2.829), 0.012, BAR);
                b.block(X * s * 0.728, vec3(0.044, 0.053, 2.781), 0.01, BAR);
            });
        });
        let end = vec3(0., RIDGE, 1.372 * s);
        b.disc(end + Y * 0.083, Y, 0.034, 0.251, TRIM);
        b.ball(end + Y * 0.189, Vec3::splat(0.067), BRASS, 12);
    }
    b.disc(Y * RIDGE, Z, 0.074, 2.892, BAR);
}
fn plants(b: &mut Bench) {
    let mut rng = Rng::new(93681);
    for s in [-1., 1.] {
        for z in [-1.119, 0., 1.119] {
            b.block(
                vec3(s * 0.744, 0.429, z),
                vec3(0.111, 0.702, 0.11),
                0.01,
                WALNUT,
            );
        }
        b.block(
            vec3(s * 0.756, 0.784, 0.),
            vec3(0.586, 0.073, 2.478),
            0.012,
            OAK,
        );
        for i in 0..5 {
            let p = vec3(0.761 * s, 0.817, (i as f32 - 2.) * 0.493);
            b.turn(
                p,
                Y,
                &[
                    (0., 0.),
                    (0.127, 0.),
                    (0.169, 0.209),
                    (0.184, 0.217),
                    (0.184, 0.251),
                    (0., 0.251),
                ],
                WALL,
                13,
            );
            b.disc(p + Y * 0.248, Y, 0.159, 0.015, Finish(0x6f4130, Mat::Soil));
            let p = p + Y * 0.246;
            for j in 0..22 {
                let d = ry(j as f32 * 2.4) * Z;
                let span = d * rng.range(0.153, 0.302) + Y * rng.range(0.038, 0.467);
                let color = [0x175f35, 0x62a538, 0x869926, 0x419d61][(j + i) % 4];
                crate::crops::Leaf {
                    base: p,
                    span,
                    arch: 0.094,
                    width: 0.066,
                    color: rgb(color),
                }
                .broad(&mut b.m, 6, 0.651);
                if j % 4 == 0 {
                    let end = p + d * 0.136 + Y * rng.range(0.281, 0.536);
                    b.rod(p, end, 0.006, TEAL, 5);
                    b.ball(
                        end,
                        Vec3::splat(0.049),
                        if i % 2 == 0 {
                            PAINT
                        } else {
                            Finish(0xffc233, Mat::Flower)
                        },
                        8,
                    );
                }
            }
        }
    }
}
pub(super) fn make(b: &mut Bench) {
    walls(b);
    roof(b);
    plants(b);
}
