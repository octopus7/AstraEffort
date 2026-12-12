//! Cast brass, a tin hopper and a dovetailed walnut drawer. The crank
//! completes its last turn before the drawer comes clear of the cabinet.
use super::*;
const COPPER: Finish = Finish(0xbb6334, Mat::Brass);
const BOX: Finish = Finish(0x824328, Mat::Wood);
const KNOB: Finish = Finish(0x552918, Mat::Wood);
const SLIDE: f32 = 0.069;
fn cabinet(b: &mut Bench) {
    for x in [-0.046, 0.046] {
        for z in [-0.045, 0.045] {
            b.turn(
                vec3(x, 0., z),
                Y,
                &[
                    (0., 0.),
                    (0.008, 0.),
                    (0.009, 0.004),
                    (0.006, 0.011),
                    (0., 0.011),
                ],
                AGED,
                14,
            );
        }
    }
    for (h, w, d, c) in [
        (0.012, 0.129, 0.011, KNOB),
        (0.018, 0.125, 0.006, BOX),
        (0.022, 0.119, 0.0023, BRASS),
        (0.086, 0.118, 0.008, BOX),
        (0.092, 0.125, 0.0042, BRASS),
        (0.098, 0.129, 0.0093, KNOB),
    ] {
        b.block(Y * h, vec3(w, d, w), 0.0021, c)
    }
    for s in [-1., 1.] {
        b.block(
            vec3(s * 0.0515, 0.053, 0.),
            vec3(0.011, 0.062, 0.113),
            0.0014,
            BOX,
        );
        for z in [-0.054, 0.054] {
            b.rod(
                vec3(s * 0.054, 0.023, z),
                vec3(s * 0.054, 0.085, z),
                0.0043,
                AGED,
                12,
            );
            for y in [0.026, 0.077] {
                b.disc(vec3(s * 0.054, y, z), Y, 0.00571, 0.0037, BRASS)
            }
        }
        b.at(vec3(s * 0.057, 0.053, 0.), ry(FRAC_PI_2 * s), |b| {
            b.disc(O, Z, 0.0183, 0.0021, AGED);
            b.disc(Z * 0.00121, Z, 0.0167, 0.0021, TEAL);
            b.star(Z * 0.0024, 0.0127, 8, LIGHT);
            b.pin(Z * 0.003, Z, 0.0026, AGED);
        })
    }
    b.block(
        vec3(0., 0.053, -0.052),
        vec3(0.092, 0.063, 0.009),
        0.0008,
        BOX,
    );
    b.block(
        vec3(0., 0.074, 0.049),
        vec3(0.092, 0.0163, 0.013),
        0.0013,
        BOX,
    );
    b.block(
        vec3(0., 0.074, 0.055),
        vec3(0.057, 0.014, 0.0031),
        0.0011,
        AGED,
    );
    b.label(vec3(0., 0.074, 0.0567), "MILL", 0.0081, LIGHT);
    for s in [-1., 1.] {
        b.pin(vec3(s * 0.024, 0.074, 0.0564), Z, 0.0017, DARK)
    }
}

fn drawer(b: &mut Bench) {
    b.block(
        vec3(0., 0.026, 0.002),
        vec3(0.086, 0.004, 0.095),
        0.0013,
        BOX,
    );
    for s in [-1., 1.] {
        b.block(
            vec3(s * 0.041, 0.04, 0.002),
            vec3(0.005, 0.032, 0.095),
            0.0012,
            BOX,
        );
        for i in 0..3 {
            b.block(
                vec3(s * 0.043, 0.031 + 0.009 * i as f32, 0.046),
                vec3(0.002, 0.0042, 0.008),
                0.00061,
                OAK,
            )
        }
    }
    b.block(
        vec3(0., 0.041, -0.043),
        vec3(0.086, 0.032, 0.006),
        0.0012,
        OAK,
    );
    b.block(
        vec3(0., 0.044, 0.053),
        vec3(0.09, 0.041, 0.011),
        0.0026,
        KNOB,
    );
    b.block(
        vec3(0., 0.044, 0.059),
        vec3(0.079, 0.031, 0.0052),
        0.0019,
        BOX,
    );
    b.turn(
        vec3(0., 0.044, 0.061),
        Z,
        &[
            (0.013, 0.),
            (0.012, 0.003),
            (0.004, 0.005),
            (0.004, 0.009),
            (0.01, 0.011),
            (0.011, 0.016),
            (0.008, 0.018),
            (0., 0.019),
        ],
        BRASS,
        26,
    );
    for s in [-1., 1.] {
        b.pin(vec3(s * 0.034, 0.044, 0.061), Z, 0.0024, AGED)
    }
}
fn grounds(b: &mut Bench) {
    let mut rng = Rng::new(519);
    let powder = Finish(0x4d2016, Mat::Pastry);
    let height = |x: f32, z: f32| 0.032 + 0.024 * (1. - vec2(x, z - 0.013).length() * 23.).max(0.);
    b.surface(
        [42, 43],
        vec2(0.08, 0.094),
        Y,
        |u, v| {
            let x = 0.079 * (u - 0.5);
            let z = 0.089 * v - 0.041;
            let h = height(x, z) + 0.00051 * (x * 653. + z * 177.).sin() * (z * 1178.).cos();
            vec3(x, h, z)
        },
        |u, v| powder.tint(0.988 + 0.214 * (241. * u - 87. * v).cos()),
    );
    for _ in 0..313 {
        let p = radial(rng.unit() * TAU) * rng.range(0.0012, 0.033) + Z * 0.012;
        let tint = powder.tint(rng.range(0.832, 1.517));
        b.ball(
            p.with_y(height(p.x, p.z)),
            vec3(1., 0.748, 0.916) * rng.range(0.00037, 0.00111),
            tint,
            6,
        );
    }
}
fn hopper(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.102),
            (0.039, 0.102),
            (0.039, 0.106),
            (0.026, 0.109),
            (0.029, 0.115),
            (0.044, 0.121),
            (0.052, 0.131),
            (0.055, 0.142),
            (0.055, 0.154),
            (0.052, 0.155),
            (0.052, 0.141),
            (0.048, 0.133),
            (0.041, 0.126),
            (0.023, 0.118),
            (0., 0.113),
        ],
        COPPER,
        56,
    );
    b.ring(Y * 0.155, Y, 0.0544, 0.00281, LIGHT);
    b.ring(Y * 0.137, Y, 0.054, 0.00131, BRASS);
    b.disc(Y * 0.134, Y, 0.047, 0.0039, CHOCOLATE);
    b.rod(Y * 0.106, Y * 0.179, 0.0048, IRON, 15);
    b.block(Y * 0.157, vec3(0.115, 0.0057, 0.014), 0.0017, IRON);
    for x in [-0.052, 0.052] {
        b.pin(vec3(x, 0.16, 0.), Y, 0.00351, BRASS)
    }
    b.turn(
        O,
        Y,
        &[
            (0.013, 0.159),
            (0.013, 0.164),
            (0.008, 0.17),
            (0.009, 0.181),
            (0.012, 0.186),
            (0.012, 0.192),
            (0., 0.194),
        ],
        BRASS,
        30,
    );
    b.joint(2, |b| {
        let mut rng = Rng::new(83188);
        for (i, n) in [(1, 8), (2, 14), (3, 19), (4, 26), (5, 31)] {
            let r = 0.00943 * i as f32;
            for j in 0..n {
                let phase = TAU * j as f32 / n as f32 + 0.217 * i as f32;
                let p = radial(phase) * r + Y * (0.149 - 0.141 * r + rng.range(-0.0014, 0.0014));
                let q = ry(rng.range(-0.47, 0.42) - phase)
                    * rx(rng.range(-0.371, 0.364))
                    * rz(rng.range(-0.61, 0.783));
                b.at(p, q, bean);
            }
        }
    });
}
fn crank(b: &mut Bench) {
    b.band(
        &[
            vec3(0., 0.181, 0.),
            vec3(0.025, 0.182, 0.),
            vec3(0.053, 0.195, 0.),
            vec3(0.067, 0.197, 0.),
            vec3(0.089, 0.197, 0.),
        ],
        Z,
        0.0142,
        0.0054,
        BRASS,
    );
    let p = vec3(0.089, 0.197, 0.);
    b.disc(p, Y, 0.0094, 0.0086, AGED);
    b.disc(p + Y * 0.017, Y, 0.004, 0.036, IRON);
    b.turn(
        p,
        Y,
        &[
            (0.0051, 0.011),
            (0.011, 0.013),
            (0.013, 0.022),
            (0.012, 0.035),
            (0.009, 0.041),
            (0., 0.043),
        ],
        KNOB,
        26,
    );
    b.pin(p + Y * 0.042, Y, 0.0031, LIGHT)
}
pub(super) fn make(b: &mut Bench) {
    cabinet(b);
    hopper(b);
    b.joint(0, crank);
    b.joint(1, drawer);
    b.joint(3, grounds);
}
pub(super) fn pose(_: f32, a: f32, out: &mut Vec<Mat4>) {
    let turn = smooth(0., 0.681, a);
    let drawer = Z * SLIDE * smooth(0.73, 1., a);
    out.push(Mat4::from_quat(ry(-2.041 * TAU * turn)));
    out.push(Mat4::from_translation(drawer));
    out.push(Mat4::from_rotation_translation(
        ry(-0.181 * TAU * turn),
        -Y * turn * 0.0026,
    ));
    out.push(Mat4::from_translation(drawer - Y * (1. - turn) * 0.003));
}
pub(super) fn sweep() -> Vec<Vec3> {
    let mut points = vec![vec3(0., 0.044, 0.081 + SLIDE)];
    for i in 0..36 {
        points.push(Y * 0.243 + radial(TAU * i as f32 / 36.) * 0.102);
    }
    points
}

#[test]
fn the_drawer_carries_the_grounds_clear_after_the_crank_stops() {
    let mut pose_buffer = Vec::new();
    let mut stopped = None;
    for i in 0..=250 {
        pose_buffer.clear();
        pose(0., i as f32 / 250., &mut pose_buffer);
        let tray = pose_buffer[1].transform_point3(O);
        let powder = pose_buffer[3].transform_point3(O);
        if tray.z > 0. {
            assert!(tray.distance(powder) < 1e-6);
            let p = pose_buffer[0].transform_point3(X * 0.089);
            assert!(stopped.get_or_insert(p).distance(p) < 1e-6);
        }
    }
    assert!(pose_buffer[1].transform_point3(O).distance(Z * SLIDE) < 1e-6);
}
