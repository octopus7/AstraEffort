//! Two decks of glazed windows and a four-panel folding entrance. The
//! leading pair of hinges slides along the vehicle as the centre opens.
use super::*;
const BODY: Finish = Finish(0xcb2925, Mat::Enamel);
const SHADE: Finish = Finish(0x901f23, Mat::Enamel);
const INK: Finish = Finish(0x192b36, Mat::Enamel);
const GLINT: Finish = Finish(0xffde8f, Mat::Enamel);
const FABRIC: Finish = Finish(0x186969, Mat::Canvas);
const W: f32 = 0.289;
const ENTRY: f32 = 2.791;
const WALL: f32 = 1.196;
const END: f32 = 3.578;
fn pose(_t: f32, action: f32, out: &mut Vec<Mat4>) {
    for s in [-1., 1.] {
        let mut p = vec3(WALL, 0., ENTRY + 2. * W * s);
        for theta in [1.447 * s, -1.447 * s] {
            let rot = ry(theta * action);
            let delta = rot * (-s * W * Z);
            out.push(Mat4::from_rotation_translation(rot, p + delta * 0.5));
            p += delta;
        }
    }
}

fn panel(b: &mut Bench) {
    b.block(Y * 0.759, vec3(0.069, 0.814, W - 0.013), 0.022, BODY);
    b.block(Y * 1.207, vec3(0.079, 0.104, W - 0.022), 0.021, PALE);
    pane(b, Y * 1.711, vec3(0.031, 0.981, W - 0.037));
    for s in [-1., 1.] {
        b.block(
            Y * 1.249 + Z * (s * (W * 0.5 - 0.019)),
            vec3(0.081, 1.839, 0.034),
            0.009,
            INK,
        );
    }
    b.block(Y * 2.147, vec3(0.079, 0.069, W - 0.012), 0.014, SHADE);
    b.block(
        X * 0.039 + Y * 0.532,
        vec3(0.021, 0.044, W - 0.027),
        0.008,
        GLINT,
    );
}

fn wheels(b: &mut Bench) {
    b.block(
        vec3(0., 0.62, -0.037),
        vec3(1.642, 0.506, 6.958),
        0.108,
        INK,
    );
    for z in [-2.246, 1.498] {
        b.rod(vec3(-1., 0.459, z), vec3(1., 0.459, z), 0.124, IRON, 10);
        for s in [-1., 1.] {
            let p = vec3(s * 1.067, 0.459, z);
            tyre(b, p, X * s, 0.458, 0.162, SHADE);
            let point = |u: f32, v: f32| {
                let angle = (u * 1.102 - 0.051) * PI;
                p + X * s * (0.183 + 0.029 * (PI * v).sin())
                    + (Y * angle.sin() + Z * angle.cos()) * (0.487 + 0.108 * v)
            };
            b.surface([25, 3], vec2(1.7, 0.15), X * s, point, |_, _| SHADE);
            let trim = (0..=28)
                .map(|j| point(j as f32 / 28., 0.904))
                .collect::<Vec<_>>();
            b.tube(&trim, 0.023, GLINT, 7);
        }
    }
    for s in [-1., 1.] {
        let n = X * s;
        for (lo, hi) in [(-3.554, -2.716), (-1.763, 1.035), (1.972, 2.237)] {
            let p = n * 1.079 + vec3(0., 0.662, (lo + hi) * 0.5);
            b.block(p, vec3(0.314, 0.628, hi - lo), 0.064, BODY);
            b.block(
                p + X * 0.161 * s - Y * 0.143,
                vec3(0.024, 0.056, hi - lo - 0.027),
                0.01,
                GLINT,
            );
        }
        let p = vec3(s * 1.089, 1.069, -0.672);
        b.block(p, vec3(0.297, 0.338, 5.816), 0.056, BODY);
        b.block(
            p + n * 0.119 + Y * 0.153,
            vec3(0.096, 0.108, 5.871),
            0.035,
            PALE,
        );
        for i in [-1., 1.] {
            b.block(
                vec3(s * 1.251, 0.776, -0.369 + i * 0.607),
                vec3(0.036, 0.059, 0.336),
                0.016,
                STEEL,
            );
        }
    }
    b.block(
        vec3(-0.511, 0.791, 2.851),
        vec3(1.451, 0.88, 1.484),
        0.071,
        BODY,
    );
    b.block(
        vec3(-1.203, 1.217, 2.891),
        vec3(0.096, 0.112, 1.37),
        0.031,
        PALE,
    );
    for j in 0..3 {
        let x = 1.059 - 0.314 * j as f32;
        b.block(
            vec3(x, 0.311 + j as f32 * 0.199, ENTRY),
            vec3(0.359, 0.167, 1.151),
            0.027,
            IRON,
        );
        b.block(
            vec3(x + 0.157, 0.39 + j as f32 * 0.199, ENTRY),
            vec3(0.06, 0.021, 1.134),
            0.007,
            GLINT,
        );
    }
    b.block(
        vec3(0., 0.967, -0.692),
        vec3(2.189, 0.093, 5.704),
        0.029,
        IRON,
    );
}

fn seats(b: &mut Bench) {
    for y in [0.994, 2.726] {
        for s in [-1., 1.] {
            let x = s * 0.693;
            for i in 0..8 {
                if (y < 2. && i >= 6) || (i < 2 && s > 0.) {
                    continue;
                }
                let p = vec3(x, y + 0.25, -3.042 + 0.837 * i as f32);
                b.block(p - Y * 0.119, vec3(0.391, 0.263, 0.372), 0.044, INK);
                b.block(p, vec3(0.741, 0.121, 0.541), 0.043, FABRIC);
                b.at(p + vec3(0., 0.326, -0.254), rx(-0.105), |b| {
                    b.block(O, vec3(0.726, 0.693, 0.112), 0.052, FABRIC);
                    b.block(Y * 0.279, vec3(0.503, 0.123, 0.131), 0.042, PALE);
                    b.rod(
                        vec3(-0.339, 0.364, 0.),
                        vec3(0.339, 0.364, 0.),
                        0.021,
                        STEEL,
                        8,
                    );
                });
            }
        }
    }
    let seat = vec3(-0.646, 1.188, 2.517);
    b.block(seat, vec3(0.561, 0.217, 0.564), 0.083, LEATHER);
    b.block(
        seat + vec3(0., 0.341, -0.197),
        vec3(0.543, 0.661, 0.157),
        0.057,
        LEATHER,
    );
    steering(b, seat + vec3(0., 0.226, 0.494), 0.223);
    for x in [0.371, 1.063] {
        b.rod(vec3(x, 0.644, 2.24), vec3(x, 2.295, 2.24), 0.031, BRASS, 8);
    }
    // A stairwell over the rear platform.
    for i in 0..7 {
        let p = vec3(0.65, 1.097 + i as f32 * 0.23, -1.391 - i as f32 * 0.291);
        b.block(p, vec3(0.811, 0.068, 0.302), 0.023, IRON);
        b.block(p + Z * 0.119, vec3(0.803, 0.069, 0.04), 0.014, GLINT);
    }
    b.rail(
        vec3(0.272, 1.526, -1.381),
        vec3(0.272, 2.951, -3.198),
        0.061,
        0.059,
        0.014,
        BRASS,
    );
}

fn coach(b: &mut Bench) {
    b.block(
        vec3(1.146, 0.637, 3.481),
        vec3(0.221, 0.592, 0.197),
        0.059,
        BODY,
    );
    // Keep a rectangular opening above the rear staircase.
    b.block(
        vec3(0., 2.486, 1.052),
        vec3(2.392, 0.485, 5.067),
        0.061,
        BODY,
    );
    b.block(
        vec3(-0.486, 2.486, -2.537),
        vec3(1.463, 0.485, 2.121),
        0.061,
        BODY,
    );
    b.block(
        vec3(0., 2.481, -3.527),
        vec3(2.437, 0.492, 0.141),
        0.046,
        BODY,
    );
    b.block(
        vec3(0., 2.74, 1.067),
        vec3(2.472, 0.161, 5.137),
        0.072,
        BODY,
    );
    b.block(
        vec3(-0.468, 2.74, -2.521),
        vec3(1.486, 0.161, 2.173),
        0.072,
        BODY,
    );
    b.block(vec3(0., 4.126, 0.), vec3(2.536, 0.313, 7.354), 0.149, BODY);
    b.block(vec3(0., 4.263, 0.), vec3(2.327, 0.151, 7.082), 0.073, SHADE);
    for z in [-1.642, 1.541] {
        b.block(vec3(0., 4.363, z), vec3(1.119, 0.121, 0.831), 0.051, STEEL);
        for j in -3..=3 {
            b.block(
                vec3(0., 4.428, z + j as f32 * 0.103),
                vec3(0.843, 0.041, 0.052),
                0.012,
                IRON,
            );
        }
    }
    for s in [-1., 1.] {
        let n = X * s;
        b.block(
            n * 1.157 + Y * 2.512,
            vec3(0.172, 0.694, 7.228),
            0.061,
            BODY,
        );
        b.block(
            n * 1.188 + Y * 2.783,
            vec3(0.163, 0.068, 7.236),
            0.027,
            PALE,
        );
        b.block(n * 1.196 + Y * 2.206, vec3(0.18, 0.084, 7.277), 0.036, PALE);
        b.block(
            n * 1.146 + Y * 2.862,
            vec3(0.167, 0.159, 7.204),
            0.047,
            SHADE,
        );
        for z in [-3.534, 3.534] {
            b.block(
                n * 1.138 + vec3(0., 2.391, z),
                vec3(0.241, 3.366, 0.233),
                0.111,
                BODY,
            );
        }
        for (y, count, min, max) in [
            (
                1.738,
                if s > 0. { 5 } else { 6 },
                -3.464,
                if s > 0. { 2.162 } else { 3.451 },
            ),
            (3.462, 7, -3.457, 3.457),
        ] {
            let dz = (max - min) / count as f32;
            for j in 0..=count {
                let p = n * 1.186 + vec3(0., y, min + dz * j as f32);
                b.block(p, vec3(0.126, 1.103, 0.108), 0.033, BODY);
                if j == count {
                    continue;
                }
                let center = p + Z * (dz * 0.5);
                pane(b, center, vec3(0.027, 1.063, dz - 0.078));
                b.block(
                    center + Y * 0.231,
                    vec3(0.058, 0.043, dz - 0.069),
                    0.012,
                    PALE,
                );
                for h in [-0.459, 0.494] {
                    b.block(center + Y * h, vec3(0.089, 0.051, dz - 0.063), 0.014, INK);
                }
            }
        }
        b.at(
            n * 1.244 + vec3(0., 2.491, -0.124),
            ry(s * FRAC_PI_2),
            |b| {
                b.block(O, vec3(4.767, 0.484, 0.062), 0.027, GLINT);
                b.block(Z * 0.029, vec3(4.649, 0.406, 0.043), 0.019, INK);
                b.label(Z * 0.054, "CITY LINE", 0.258, PALE);
                for side in [-1., 1.] {
                    b.star(X * 1.786 * side + Z * 0.059, 0.141, 6, LIGHT);
                    b.rod(
                        X * 1.38 * side + Z * 0.053,
                        X * 1.542 * side + Z * 0.053,
                        0.016,
                        LIGHT,
                        6,
                    );
                }
            },
        );
    }
    for sign in [-1., 1.] {
        b.at(
            Z * END * sign,
            if sign > 0. { Quat::IDENTITY } else { ry(PI) },
            |b| {
                b.block(Y * 0.815, vec3(2.378, 0.921, 0.166), 0.077, BODY);
                b.block(Y * 1.217, vec3(2.426, 0.119, 0.201), 0.047, PALE);
                b.block(Y * 2.521, vec3(2.421, 0.826, 0.159), 0.072, BODY);
                b.block(
                    Y * 2.498 + Z * 0.086,
                    vec3(2.016, 0.571, 0.091),
                    0.043,
                    GLINT,
                );
                b.block(Y * 2.498 + Z * 0.126, vec3(1.922, 0.487, 0.068), 0.031, INK);
                b.label(
                    vec3(-0.621, 2.498, 0.162),
                    "24",
                    0.263,
                    Finish(0xffb64a, Mat::Marquee),
                );
                b.label(vec3(0.282, 2.498, 0.162), "PARK", 0.201, PALE);
                b.block(Y * 0.376 + Z * 0.117, vec3(2.511, 0.179, 0.184), 0.066, INK);
                b.block(
                    Y * 0.458 + Z * 0.206,
                    vec3(2.356, 0.038, 0.031),
                    0.014,
                    STEEL,
                );
                for y in [1.721, 3.497] {
                    b.block(Y * y, vec3(0.089, 1.071, 0.121), 0.026, SHADE);
                    for s in [-1., 1.] {
                        pane(b, X * 0.599 * s + Y * y, vec3(1.153, 1.079, 0.029));
                    }
                }
                for s in [-1., 1.] {
                    let p = X * 0.872 * s + Y * 0.739 + Z * 0.087;
                    let lens = if sign > 0. {
                        Finish(LAMP.0, Mat::Marquee)
                    } else {
                        Finish(0xff5121, Mat::Marquee)
                    };
                    light(b, p, Z, 0.144, lens);
                    light(b, p + Y * 0.253, Z, 0.071, Finish(0xff9c25, Mat::Enamel));
                    if sign > 0. {
                        b.rod(
                            vec3(s * 0.238, 1.248, 0.108),
                            vec3(s * 0.667, 1.649, 0.094),
                            0.019,
                            INK,
                            7,
                        );
                        b.rod(
                            vec3(s * 0.556, 1.44, 0.092),
                            vec3(s * 0.776, 1.962, 0.098),
                            0.024,
                            INK,
                            6,
                        );
                        b.tube(
                            &[
                                vec3(1.096 * s, 2.106, 0.074),
                                vec3(1.352 * s, 2.076, 0.183),
                                vec3(1.403 * s, 1.892, 0.184),
                            ],
                            0.03,
                            IRON,
                            8,
                        );
                        b.block(
                            vec3(s * 1.404, 1.785, 0.196),
                            vec3(0.197, 0.36, 0.094),
                            0.039,
                            DARK,
                        );
                        b.block(
                            vec3(s * 1.404, 1.791, 0.147),
                            vec3(0.163, 0.308, 0.028),
                            0.014,
                            Finish(0x8ab8cc, Mat::Optic),
                        );
                    }
                }
                if sign < 0. {
                    b.block(
                        vec3(0., 0.829, 0.087),
                        vec3(1.243, 0.649, 0.047),
                        0.021,
                        SHADE,
                    );
                    b.block(
                        vec3(0., 0.829, 0.111),
                        vec3(1.166, 0.582, 0.036),
                        0.017,
                        BODY,
                    );
                    for i in 0..3 {
                        b.block(
                            vec3(0., 0.912 + 0.067 * i as f32, 0.137),
                            vec3(0.943, 0.036, 0.027),
                            0.012,
                            INK,
                        );
                    }
                    b.block(
                        vec3(0., 0.726, 0.151),
                        vec3(0.681, 0.212, 0.053),
                        0.021,
                        GLINT,
                    );
                    b.label(vec3(0., 0.726, 0.181), "C 024", 0.091, INK);
                    return;
                }
                b.block(
                    Y * 0.836 + Z * 0.081,
                    vec3(1.063, 0.601, 0.143),
                    0.067,
                    STEEL,
                );
                b.block(Y * 0.836 + Z * 0.153, vec3(0.979, 0.521, 0.047), 0.022, INK);
                for j in -4..=4 {
                    b.block(
                        vec3(0., 0.836 + j as f32 * 0.054, 0.178),
                        vec3(0.947, 0.016, 0.019),
                        0.007,
                        STEEL,
                    );
                }
                b.disc(Y * 0.836 + Z * 0.213, Z, 0.178, 0.087, BRASS);
                b.disc(Y * 0.836 + Z * 0.256, Z, 0.143, 0.036, SHADE);
                b.star(Y * 0.836 + Z * 0.277, 0.117, 6, PALE);
            },
        );
    }
}
pub(super) fn model() -> Model {
    Bench::exhibit("Double decker", 0.793, 0.184, |b| {
        wheels(b);
        seats(b);
        coach(b);
        for slot in 0..4 {
            b.joint(slot, panel);
        }
    })
    .animated(pose, vec![])
    .interactive(["Fold doors", "Close doors"])
    .lit(
        vec3(0., 0.577, 3.872),
        2.848,
        vec3(1., 0.742, 0.424) * 0.773,
        0.,
    )
}
#[test]
fn door_pairs_stay_on_their_tracks_and_do_not_overlap() {
    for k in 0..=100 {
        let mut out = Vec::new();
        pose(0., k as f32 / 100., &mut out);
        for (j, s) in [-1., 1.].into_iter().enumerate() {
            let first = out[2 * j];
            let last = out[2 * j + 1];
            let edge = Z * s * W * 0.5;
            assert!(
                first
                    .transform_point3(-edge)
                    .distance(last.transform_point3(edge))
                    < 1e-5
            );
            let track = last.transform_point3(-edge);
            assert!((track.x - WALL).abs() < 1e-5);
            assert!(s * (track.z - ENTRY) > -1e-5);
        }
    }
}
