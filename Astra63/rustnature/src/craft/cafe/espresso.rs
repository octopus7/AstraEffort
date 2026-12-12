//! A lever machine. A pressure stroke drives a pair of espresso streams
//! until the dose settles below the rim of the demitasse.
use super::*;
const RED_BODY: Finish = Finish(0xae392c, Mat::Enamel);
const STEEL: Finish = Finish(0xabb1b6, Mat::Metal);
const HANDLE: Finish = Finish(0x43281e, Mat::Wood);
const TRAY: f32 = 0.055;
const ZC: f32 = 0.094;
const SPOUT: f32 = 0.171;
const HINGE: Vec3 = vec3(0., 0.332, 0.031);
const NEEDLE: Vec3 = vec3(0., 0.283, 0.146);
const COFFEE: Finish = Finish(0x71321c, Mat::Enamel);
const RIM: f32 = TRAY + 0.064;
const LEVEL: f32 = RIM - 0.008;
const BOTTOM: f32 = TRAY + 0.003;
fn cabinet(b: &mut Bench) {
    for x in [-0.139, 0.139] {
        for z in [-0.138, 0.139] {
            b.turn(
                vec3(x, 0., z),
                Y,
                &[
                    (0., 0.),
                    (0.018, 0.),
                    (0.021, 0.003),
                    (0.021, 0.017),
                    (0., 0.017),
                ],
                DARK,
                20,
            );
        }
    }
    b.block(Y * 0.03, vec3(0.339, 0.038, 0.36), 0.013, RED_BODY);
    b.block(Y * 0.043, vec3(0.338, 0.0051, 0.35), 0.0021, BRASS);
    b.block(
        vec3(0., 0.185, -0.092),
        vec3(0.323, 0.287, 0.17),
        0.024,
        RED_BODY,
    );
    b.block(
        vec3(0., 0.143, -0.008),
        vec3(0.287, 0.202, 0.014),
        0.004,
        STEEL,
    );
    b.block(
        vec3(0., 0.049, 0.086),
        vec3(0.309, 0.008, 0.162),
        0.003,
        DARK,
    );
    for i in 0..25 {
        let x = (i as f32 - 12.) * 0.012;
        b.block(
            vec3(x, TRAY - 0.002, 0.085),
            vec3(0.0089, 0.004, 0.153),
            0.0018,
            STEEL,
        );
    }
    for z in [0.012, 0.156] {
        b.block(
            vec3(0., TRAY - 0.0021, z),
            vec3(0.296, 0.004, 0.005),
            0.0012,
            STEEL,
        );
    }
    for side in [-1., 1.] {
        for i in 0..8 {
            let y = 0.087 + 0.014 * i as f32;
            b.block(
                vec3(0.1618 * side, y, -0.092),
                vec3(0.003, 0.0067, 0.091),
                0.0013,
                DARK,
            );
            b.block(
                vec3(0.163 * side, y + 0.003, -0.092),
                vec3(0.0037, 0.0029, 0.092),
                0.0011,
                STEEL,
            );
        }
        for y in [0.07, 0.214] {
            b.pin(vec3(side * 0.128, y, -0.0005), Z, 0.0046, IRON)
        }
    }
    b.block(
        vec3(0., 0.277, 0.027),
        vec3(0.339, 0.103, 0.199),
        0.023,
        RED_BODY,
    );
    b.block(
        vec3(0., 0.236, 0.027),
        vec3(0.335, 0.008, 0.193),
        0.003,
        BRASS,
    );
    b.block(
        vec3(0., 0.32, -0.028),
        vec3(0.339, 0.016, 0.286),
        0.007,
        STEEL,
    );
    b.block(
        vec3(0., 0.328, -0.029),
        vec3(0.321, 0.009, 0.27),
        0.004,
        DARK,
    );
    for i in 0..13 {
        b.block(
            vec3((i as f32 - 6.) * 0.023, 0.333, -0.075),
            vec3(0.017, 0.004, 0.157),
            0.001,
            STEEL,
        );
    }
    for x in [-0.145, 0., 0.145] {
        b.rod(
            vec3(x, 0.332, -0.144),
            vec3(x, 0.367, -0.144),
            0.004,
            BRASS,
            10,
        )
    }
    for y in [0.352, 0.368] {
        let rail = [
            vec3(-0.146, y, 0.067),
            vec3(-0.146, y, -0.131),
            vec3(-0.143, y, -0.141),
            vec3(-0.134, y, -0.145),
            vec3(0.134, y, -0.145),
            vec3(0.143, y, -0.141),
            vec3(0.146, y, -0.131),
            vec3(0.146, y, 0.067),
        ];
        b.tube(&rail, 0.003, BRASS, 9);
    }
    for x in [-0.146, 0.146] {
        b.rod(
            vec3(x, 0.332, 0.067),
            vec3(x, 0.369, 0.067),
            0.0033,
            BRASS,
            9,
        )
    }
    b.at(vec3(0., 0.221, -0.179), ry(PI), |b| {
        b.block(O, vec3(0.179, 0.056, 0.005), 0.002, AGED);
        b.label(Z * 0.003, "CAFE 63", 0.016, LIGHT)
    })
}
fn dial(b: &mut Bench) {
    let p = NEEDLE;
    b.turn(
        p,
        Z,
        &[
            (0., -0.025),
            (0.034, -0.025),
            (0.037, -0.017),
            (0.036, 0.),
            (0.032, 0.004),
            (0.031, -0.004),
            (0., -0.004),
        ],
        BRASS,
        48,
    );
    b.disc(p - Z * 0.003, Z, 0.031, 0.002, PORCELAIN);
    for i in 0..31 {
        let a = (i as f32 - 15.) * 0.151;
        let col = if i < 25 { DARK } else { RED_BODY };
        let len = if i % 5 == 0 { 0.0061 } else { 0.0031 };
        b.at(p - Z * 0.0019, rz(a), |b| {
            b.block(
                Y * (0.028 - len * 0.5),
                vec3(0.00166, len, 0.00104),
                0.00041,
                col,
            )
        });
    }
    b.label(p - Y * 0.013 - Z * 0.0018, "BAR", 0.0051, DARK);
    b.joint(0, |b| {
        b.block(
            p + Y * 0.0083,
            vec3(0.0027, 0.034, 0.0017),
            0.00057,
            RED_BODY,
        )
    });
    b.pin(p, Z, 0.0037, IRON);
    b.glass(0.104, |b| {
        b.disc(p + Z * 0.0037, Z, 0.031, 0.0016, PORCELAIN)
    });
    b.label(vec3(-0.092, 0.285, 0.127), "CAFE", 0.016, IVORY);
    b.block(
        vec3(-0.093, 0.268, 0.127),
        vec3(0.077, 0.003, 0.002),
        0.0009,
        BRASS,
    );
    for i in 0..3 {
        let p = vec3(0.067 + i as f32 * 0.029, 0.281, 0.128);
        b.disc(p, Z, 0.012, 0.009, BRASS);
        b.disc(
            p + Z * 0.005,
            Z,
            0.0087,
            0.007,
            [CELADON, PORCELAIN, IRON][i],
        );
    }
}
fn fittings(b: &mut Bench) {
    b.turn(
        vec3(0., 0., ZC),
        Y,
        &[
            (0., 0.183),
            (0.023, 0.184),
            (0.038, 0.191),
            (0.041, 0.203),
            (0.041, 0.211),
            (0.048, 0.213),
            (0.048, 0.221),
            (0.039, 0.227),
            (0.035, 0.252),
        ],
        STEEL,
        48,
    );
    b.ring(vec3(0., 0.204, ZC), Y, 0.041, 0.0026, BRASS);
    for s in [-1., 1.] {
        b.rod(
            vec3(0., 0.19, ZC),
            vec3(0.009 * s, 0.178, ZC),
            0.0053,
            STEEL,
            12,
        );
        b.disc(vec3(0.009 * s, SPOUT + 0.005, ZC), Y, 0.006, 0.011, BRASS)
    }
    b.turn(
        vec3(0., 0.198, ZC),
        vec3(-1., 0., 0.511),
        &[
            (0.009, 0.035),
            (0.008, 0.057),
            (0.012, 0.065),
            (0.013, 0.146),
            (0.015, 0.158),
            (0.014, 0.171),
            (0.01, 0.178),
            (0., 0.179),
        ],
        HANDLE,
        24,
    );
    b.disc(
        vec3(-0.054, 0.198, ZC + 0.028),
        vec3(-1., 0., 0.511),
        0.0132,
        0.019,
        BRASS,
    );
    let wand = [
        (0.115, 0.236, 0.072),
        (0.115, 0.205, 0.072),
        (0.12, 0.197, 0.072),
        (0.168, 0.139, 0.12),
        (0.174, 0.127, 0.126),
        (0.175, 0.079, 0.133),
    ];
    let wand = wand.map(|(x, y, z)| vec3(x, y, z));
    b.tube(&wand, 0.0041, STEEL, 12);
    b.ball(wand[1], Vec3::splat(0.011), BRASS, 18);
    b.rod(wand[2], wand[2].lerp(wand[3], 0.595), 0.0081, DARK, 16);
    b.disc(wand[5], Y, 0.0061, 0.011, BRASS);
    b.turn(
        vec3(0.153, 0.269, 0.018),
        X,
        &[
            (0.008, 0.),
            (0.009, 0.019),
            (0.021, 0.023),
            (0.026, 0.03),
            (0.026, 0.053),
            (0.021, 0.058),
            (0., 0.059),
        ],
        HANDLE,
        30,
    );
    b.disc(vec3(0.211, 0.269, 0.018), X, 0.016, 0.004, BRASS);
    b.block(
        HINGE + Y * 0.009,
        vec3(0.074, 0.029, 0.052),
        0.008,
        RED_BODY,
    );
    b.disc(HINGE + Y * 0.018, X, 0.016, 0.085, BRASS);
    for s in [-1., 1.] {
        b.pin(HINGE + Y * 0.018 + X * s * 0.043, X * s, 0.008, STEEL);
    }
    b.joint(1, |b| {
        let p = HINGE + Y * 0.018;
        b.turn(
            p,
            Y,
            &[
                (0.011, 0.),
                (0.009, 0.057),
                (0.0071, 0.151),
                (0.011, 0.158),
                (0.011, 0.174),
                (0., 0.177),
            ],
            BRASS,
            20,
        );
        b.turn(
            p,
            Y,
            &[
                (0.011, 0.163),
                (0.015, 0.172),
                (0.014, 0.197),
                (0.019, 0.232),
                (0.021, 0.251),
                (0.018, 0.262),
                (0.011, 0.266),
                (0., 0.269),
            ],
            HANDLE,
            28,
        );
        b.ring(p + Y * 0.173, Y, 0.0143, 0.0021, LIGHT);
    });
}

fn serving(b: &mut Bench) {
    let origin = vec3(0., TRAY, ZC);
    b.turn(
        origin,
        Y,
        &[
            (0., 0.),
            (0.026, 0.),
            (0.032, 0.006),
            (0.035, 0.019),
            (0.036, 0.052),
            (0.036, 0.063),
            (0.035, 0.065),
            (0.033, 0.065),
            (0.032, 0.063),
            (0.031, 0.009),
            (0., 0.009),
        ],
        PORCELAIN,
        48,
    );
    b.ring(origin + Y * 0.063, Y, 0.0356, 0.00091, BRASS);
    for y in [0.016, 0.021] {
        b.ring(origin + Y * y, Y, 0.035, 0.00117, CELADON)
    }
    b.ring(origin + X * 0.039 + Y * 0.037, Z, 0.0167, 0.0049, PORCELAIN);
    b.joint(2, |b| {
        let start = b.m.vertices.len();
        let center = vec3(0., BOTTOM, ZC);
        b.surface(
            [53, 12],
            Vec2::ONE,
            Y,
            |a, t| center + radial(TAU * a) * t * 0.032 + Y * 0.00121 * t.powi(7),
            |a, t| {
                Finish(0xe29745, Mat::Fruit).mix(
                    0x6d2c14,
                    0.661 * t.powi(5) + 0.127 * (a * 32. + t * 21.).cos().abs(),
                )
            },
        );
        for v in &mut b.m.vertices[start..] {
            v.uv = (Vec3::from(v.p).xz() * 12. + vec2(0.5, -0.46)).to_array()
        }
    });
    for (joint, side) in [(3, -1.), (4, 1.)] {
        b.joint(joint, |b| {
            let p = vec3(side * 0.009, SPOUT + 0.001, ZC);
            b.rod(p, p - Y * (SPOUT - BOTTOM + 0.001), 0.00184, COFFEE, 10)
        });
    }
}

pub(super) fn make(b: &mut Bench) {
    cabinet(b);
    dial(b);
    fittings(b);
    serving(b);
}

fn tilt(p: Vec3, q: Quat) -> Mat4 {
    Mat4::from_rotation_translation(q, p - q * p)
}

fn dose(a: f32) -> (f32, f32, f32) {
    let level = BOTTOM + (LEVEL - BOTTOM) * smooth(0.221, 0.927, a);
    let start = SPOUT + 0.001;
    let end = start + (level - start) * smooth(0.073, 0.22, a);
    let flow = smooth(0.064, 0.187, a) * (1. - smooth(0.862, 0.93, a));
    (level, end, flow)
}
pub(super) fn pose(_: f32, a: f32, out: &mut Vec<Mat4>) {
    let (level, end, flow) = dose(a);
    let meter = 2.253 - 3.84 * flow + 0.063 * flow * (53. * a).sin();
    out.push(tilt(NEEDLE, rz(meter)));
    out.push(tilt(
        HINGE + Y * 0.018,
        rx(0.201 + 1.163 * smooth(0., 0.927, a)),
    ));
    out.push(Mat4::from_translation(Y * (level - BOTTOM)));
    let y0 = SPOUT + 0.001;
    let scale = vec3(
        flow.max(0.0001),
        ((y0 - end) / (y0 - BOTTOM)).max(0.0001),
        flow.max(0.0001),
    );
    for x in [-0.009, 0.009] {
        let center = vec3(x, y0, ZC);
        out.push(Mat4::from_scale_rotation_translation(
            scale,
            Quat::IDENTITY,
            center - center * scale,
        ));
    }
}
pub(super) fn sweep() -> Vec<Vec3> {
    let mut joints = Vec::new();
    (0..=36)
        .map(|i| {
            joints.clear();
            pose(0., i as f32 / 36., &mut joints);
            joints[1].transform_point3(HINGE + Y * 0.289)
        })
        .collect()
}

#[test]
fn the_pour_meets_the_moving_surface_and_stops_below_the_lip() {
    let mut previous = BOTTOM;
    let mut joints = Vec::new();
    for k in 0..=500 {
        let a = k as f32 / 500.;
        let (level, _, flow) = dose(a);
        joints.clear();
        pose(0., a, &mut joints);
        let bottom = vec3(0., BOTTOM, ZC);
        assert!(level >= previous && level < RIM - 0.004);
        assert!(
            joints[1]
                .transform_point3(HINGE + Y * 0.018)
                .distance(HINGE + Y * 0.018)
                < 1e-6
        );
        for (slot, x) in [(3, -0.009), (4, 0.009)] {
            let tip = vec3(x, SPOUT + 0.001, ZC);
            assert!(joints[slot].transform_point3(tip).distance(tip) < 1e-6);
            if a >= 0.22 && flow > 0. {
                let p = bottom + X * x;
                assert!(
                    joints[slot]
                        .transform_point3(p)
                        .distance(joints[2].transform_point3(p))
                        < 1e-6
                );
            }
        }
        previous = level;
    }
    assert_eq!(dose(0.).2, 0.);
    assert_eq!(dose(1.).2, 0.);
}
