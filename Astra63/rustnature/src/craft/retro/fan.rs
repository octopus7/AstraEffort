//! Oscillating desk fan. Guard, badge and motor tilt as a single head.
//! Only the spindle, boss and four pitched blades turn inside the guard.
use super::*;
const GREEN: Finish = Finish(0x257675, Mat::Enamel);
const DEEP: Finish = Finish(0x18504e, Mat::Enamel);
const ROOT: Vec3 = vec3(0., 0.289, -0.027);
const HUB: Vec3 = vec3(0., 0.289, 0.056);
fn stand(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.115, 0.),
            (0.118, 0.007),
            (0.118, 0.018),
            (0.109, 0.03),
            (0.083, 0.039),
            (0.037, 0.045),
            (0.029, 0.052),
            (0., 0.052),
        ],
        GREEN,
        48,
    );
    b.ring(Y * 0.01, Y, 0.117, 0.003, BRASS);
    b.turn(
        -Z * 0.027,
        Y,
        &[
            (0., 0.04),
            (0.042, 0.04),
            (0.042, 0.068),
            (0.033, 0.079),
            (0.021, 0.11),
            (0.019, 0.189),
            (0.027, 0.213),
            (0.023, 0.224),
            (0., 0.224),
        ],
        GREEN,
        36,
    );
    b.ring(vec3(0., 0.076, -0.027), Y, 0.035, 0.0028, AGED);
    b.joint(2, |b| {
        for s in [-1., 1.] {
            b.tube(
                &[
                    vec3(0., 0.174, -0.027),
                    vec3(s * 0.055, 0.224, -0.027),
                    vec3(s * 0.062, 0.25, -0.027),
                    ROOT + s * X * 0.062,
                ],
                0.0094,
                DEEP,
                14,
            );
            b.disc(ROOT + X * 0.063 * s, X, 0.016, 0.024, DEEP);
            b.pin(ROOT + X * s * 0.075, s * X, 0.01, BRASS);
        }
    });
    for i in 0..4 {
        let p = vec3((i as f32 - 1.5) * 0.022, 0.039, 0.068);
        b.block(
            p,
            vec3(0.018, 0.014, 0.019),
            0.004,
            if i == 0 { RED } else { CREAM },
        );
        b.at(p + Y * 0.007, rx(-FRAC_PI_2), |b| {
            b.label(O, ["0", "1", "2", "3"][i], 0.008, PLASTIC)
        });
    }
}
fn guard(b: &mut Bench) {
    b.turn(
        ROOT,
        Z,
        &[
            (0., -0.098),
            (0.027, -0.094),
            (0.049, -0.082),
            (0.057, -0.054),
            (0.057, 0.016),
            (0.049, 0.027),
            (0.035, 0.034),
            (0., 0.034),
        ],
        GREEN,
        40,
    );
    b.ring(ROOT - Z * 0.049, Z, 0.057, 0.0035, BRASS);
    b.disc(ROOT - Z * 0.092, Z, 0.037, 0.009, DEEP);
    for i in 0..15 {
        let p = ROOT + around(Z, TAU * i as f32 / 15.) * 0.029 - Z * 0.097;
        b.disc(p, Z, 0.0049, 0.002, CHARCOAL);
    }
    b.disc(ROOT + Y * 0.061 - Z * 0.054, Y, 0.0078, 0.022, BRASS);
    for side in [-1., 1.] {
        b.ring(HUB + Z * 0.012 * side, Z, 0.168, 0.0047, DEEP);
        for r in [0.08, 0.129] {
            b.ring(HUB + Z * side * (0.061 - 0.075 * r), Z, r, 0.00161, STEEL);
        }
    }
    for i in 0..32 {
        let d = around(Z, TAU * i as f32 / 32.);
        let p = |r, z| HUB + d * r + Z * z;
        b.tube(
            &[
                p(0.023, 0.064),
                p(0.069, 0.056),
                p(0.129, 0.051),
                p(0.157, 0.041),
                p(0.168, 0.023),
                p(0.168, -0.022),
                p(0.153, -0.044),
                p(0.129, -0.051),
                p(0.08, -0.055),
                p(0.043, -0.058),
            ],
            0.00133,
            STEEL,
            7,
        );
        if i % 8 == 0 {
            b.tube(
                &[p(0.052, -0.087), p(0.123, -0.063), p(0.153, -0.046)],
                0.0046,
                DEEP,
                8,
            );
        }
    }
    let p = HUB + Z * 0.064;
    b.disc(p, Z, 0.036, 0.012, BRASS);
    b.disc(p + Z * 0.006, Z, 0.031, 0.008, GREEN);
    b.label(p + Z * 0.011, "AERO", 0.0103, CREAM);
}

fn rotor(b: &mut Bench) {
    b.rod(HUB - Z * 0.064, HUB + Z * 0.012, 0.011, IRON, 16);
    b.ball(HUB, vec3(0.037, 0.037, 0.029), AGED, 22);
    for i in 0..4 {
        b.at(HUB, rz(i as f32 * FRAC_PI_2), |b| {
            let edge = |u: f32, v: f32| {
                let x = u * 2. - 1.;
                let t = (PI * v).sin().max(0.);
                let r = 0.021 + 0.131 * v;
                let width = 0.01 + 0.045 * t.powf(0.432) * v.sqrt();
                let p = vec3(x * width, r, 0.017 * x * t - 0.008 * x * x);
                rz(-0.61 * v) * p
            };
            b.surface([10, 24], vec2(0.088, 0.15), Z, edge, |u, v| {
                BRASS.tint(0.72 + 0.22 * u + 0.18 * v)
            });
            b.surface(
                [10, 24],
                vec2(0.088, 0.15),
                -Z,
                |u, v| edge(u, v) - Z * 0.0018,
                |_, _| AGED,
            );
            for x in [0., 1.] {
                let path = (0..=24)
                    .map(|i| edge(x, i as f32 / 24.) - Z * 0.0009)
                    .collect::<Vec<_>>();
                b.tube(&path, 0.0011, LIGHT, 6);
            }
            b.rod(edge(0., 1.), edge(1., 1.), 0.0014, LIGHT, 7);
        });
    }
}
pub(super) fn make(b: &mut Bench) {
    stand(b);
    b.joint(0, guard);
    b.joint(1, rotor);
}
fn pivot(p: Vec3, q: Quat) -> Mat4 {
    Mat4::from_rotation_translation(q, p - q * p)
}
pub(super) fn pose(t: f32, a: f32, out: &mut Vec<Mat4>) {
    let swivel = pivot(ROOT, ry(0.363 * (t * 1.128).sin()));
    let tilt = swivel * pivot(ROOT, rx(-0.054 - a * 0.526));
    out.push(tilt);
    out.push(tilt * pivot(HUB, rz(1.711 * TAU * t)));
    out.push(swivel);
}
pub(super) fn sweep() -> Vec<Vec3> {
    let mut joints = Vec::new();
    let mut points = Vec::new();
    for t in [-1.39, 0., 1.39] {
        for a in [0., 0.5, 1.] {
            joints.clear();
            pose(t, a, &mut joints);
            for i in 0..32 {
                let d = around(Z, i as f32 * TAU / 32.);
                for z in [-0.026, 0.026] {
                    points.push(joints[0].transform_point3(HUB + d * 0.17 + Z * z));
                }
            }
            points.push(joints[0].transform_point3(ROOT - Z * 0.102));
        }
    }
    points
}
