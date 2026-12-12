//! A duplex mast with two-to-one chain reeving. A full carriage lift
//! moves each sheave and the nested pair of uprights half as far.
use super::*;

const YELLOW: Finish = Finish(0xf09a19, Mat::Enamel);
const SEAT: Finish = Finish(0x393337, Mat::Leather);
const SLATE: Finish = Finish(0x353842, Mat::Enamel);
const CASE: Finish = Finish(0xca9354, Mat::Wood);
const Z0: f32 = 1.076;
const RISE: f32 = 1.328;
const SHEAVE: f32 = 1.883;
const CARRIAGE: f32 = 0.829;
const FIXED: f32 = 0.867;
const PULLEY: f32 = 0.097;

fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    let travel = Y * (a * RISE);
    out.push(Mat4::from_translation(travel));
    out.push(Mat4::from_translation(travel * 0.5));
    out.push(Mat4::IDENTITY);
    let axle = vec3(0., SHEAVE, Z0);
    out.push(Mat4::from_translation(travel * 0.5) * pivot(axle, rx(-0.5 * a * RISE / PULLEY)));
}

fn body(b: &mut Bench) {
    b.block(
        vec3(0., 0.434, -0.217),
        vec3(1.061, 0.384, 2.241),
        0.087,
        SLATE,
    );
    b.block(
        vec3(0., 0.761, -0.216),
        vec3(1.193, 0.277, 2.441),
        0.089,
        YELLOW,
    );
    b.block(
        vec3(0., 0.953, -0.721),
        vec3(1.154, 0.358, 1.361),
        0.119,
        YELLOW,
    );
    b.block(
        vec3(0., 0.812, -1.219),
        vec3(1.288, 0.693, 0.689),
        0.169,
        YELLOW,
    );
    b.block(
        vec3(0., 0.47, -1.329),
        vec3(1.298, 0.194, 0.591),
        0.087,
        SLATE,
    );
    b.block(
        vec3(0., 1.14, -0.913),
        vec3(1.219, 0.137, 0.978),
        0.057,
        SLATE,
    );
    b.at(vec3(0., 0.863, -1.563), ry(PI), |b| {
        b.block(O, vec3(0.814, 0.294, 0.047), 0.019, BLACK);
        b.label(Z * 0.026, "LIFT", 0.159, PALE);
        for s in [-1., 1.] {
            light(b, X * s * 0.494, Z, 0.073, CHERRY);
        }
    });
    for s in [-1., 1.] {
        let n = X * s;
        for (z, r) in [(-0.985, 0.292), (0.579, 0.382)] {
            let p = Y * r + Z * z + n * 0.552;
            tyre(b, p, n, r, 0.138, SLATE);
            b.rod(p - n * 0.07, p - n * 0.334, r * 0.326, IRON, 8);
            b.block(
                n * 0.554 + Z * z + Y * (r * 2.072),
                vec3(0.304, 0.096, 2.057 * r),
                0.041,
                YELLOW,
            );
        }
        b.block(
            n * 0.612 + vec3(0., 0.382, -0.236),
            vec3(0.244, 0.112, 0.658),
            0.028,
            IRON,
        );
        for j in -2..=2 {
            b.block(
                n * 0.617 + vec3(0., 0.448, -0.236 + j as f32 * 0.112),
                vec3(0.197, 0.018, 0.057),
                0.004,
                STEEL,
            );
        }
        b.at(vec3(0.606 * s, 0.974, -0.602), ry(s * FRAC_PI_2), |b| {
            b.block(O, vec3(0.612, 0.229, 0.063), 0.022, SLATE);
            b.label(Z * 0.034, "25", 0.149, PALE);
        });
        // Roll cage and hand holds.
        let feet = [
            n * 0.519 + vec3(0., 1.09, -0.933),
            n * 0.521 + vec3(0., 0.798, 0.764),
        ];
        for (p, z) in feet.into_iter().zip([-0.832, 0.563]) {
            let q = n * 0.528 + vec3(0., 2.245, z);
            b.rail(p, q, 0.086, 0.097, 0.019, SLATE);
        }
        b.block(
            n * 0.526 + vec3(0., 2.241, -0.113),
            vec3(0.118, 0.138, 1.619),
            0.035,
            DARK,
        );
        b.tube(
            &[
                n * 0.536 + vec3(0., 1.29, 0.716),
                n * 0.603 + vec3(0., 1.29, 0.64),
                n * 0.603 + vec3(0., 1.708, 0.577),
                n * 0.536 + vec3(0., 1.708, 0.639),
            ],
            0.019,
            YELLOW,
            7,
        );
        light(b, n * 0.436 + vec3(0., 2.267, 0.611), Z, 0.087, PALE);
    }
    for j in 0..8 {
        b.block(
            vec3(0., 2.249, -0.863 + 0.207 * j as f32),
            vec3(1.036, 0.096, 0.107),
            0.026,
            IRON,
        );
    }
    b.block(
        vec3(0., 2.328, -0.118),
        vec3(1.183, 0.076, 1.536),
        0.031,
        YELLOW,
    );
    let beacon = vec3(-0.447, 2.398, -0.711);
    b.disc(beacon, Y, 0.111, 0.093, DARK);
    b.disc(
        beacon + Y * 0.102,
        Y,
        0.093,
        0.151,
        Finish(0xff7b09, Mat::Enamel),
    );
    b.disc(beacon + Y * 0.178, Y, 0.077, 0.018, PALE);
    let p = vec3(0., 1.069, -0.291);
    b.block(p, vec3(0.571, 0.302, 0.479), 0.087, IRON);
    b.block(p + Y * 0.189, vec3(0.662, 0.173, 0.564), 0.077, SEAT);
    b.at(p + vec3(0., 0.485, -0.234), rx(-0.164), |b| {
        b.block(O, vec3(0.673, 0.698, 0.173), 0.068, SEAT);
        for i in -2..=2 {
            b.block(
                X * 0.103 * i as f32 + Z * 0.084,
                vec3(0.088, 0.579, 0.039),
                0.016,
                BLACK,
            );
        }
    });
    b.rail(
        vec3(0., 0.829, 0.606),
        vec3(0., 1.373, 0.472),
        0.177,
        0.163,
        0.036,
        DARK,
    );
    steering(b, vec3(0., 1.444, 0.363), 0.206);
    for j in 0..3 {
        let p = vec3(0.271 + j as f32 * 0.089, 0.876, 0.399);
        let tip = p + vec3(0., 0.412, -0.153 + j as f32 * 0.069);
        b.rod(p, tip, 0.016, STEEL, 8);
        b.ball(tip, vec3(0.041, 0.057, 0.043), [BLACK, CHERRY, BLACK][j], 9);
    }
}

fn chain(b: &mut Bench, x: f32, z: f32, base: f32, slot: usize) {
    // Each endpoint follows its attachment. The total length of both runs
    // stays constant while links travel around the moving sprocket.
    let start = b.m.vertices.len();
    b.rod(vec3(x, base, z), vec3(x, SHEAVE, z), 0.019, DARK, 7);
    for v in &mut b.m.vertices[start..] {
        let w = ((v.p[1] - base) / (SHEAVE - base)).clamp(0., 1.);
        v.motion = [-8., slot as f32, 1., w];
    }
}

fn mast(b: &mut Bench) {
    for s in [-1., 1.] {
        let p = vec3(s * 0.464, 1.173, Z0 - 0.069);
        b.block(p, vec3(0.134, 1.976, 0.218), 0.023, SLATE);
        b.block(p + Z * 0.109, vec3(0.079, 1.914, 0.027), 0.009, STEEL);
        b.rail(
            p - Y * 0.529,
            vec3(s * 0.517, 0.926, 0.614),
            0.127,
            0.14,
            0.017,
            IRON,
        );
        let x = s * 0.251;
        chain(b, x, Z0 - PULLEY, FIXED, 2);
        chain(b, x, Z0 + PULLEY, CARRIAGE, 0);
        b.joint(1, |b| {
            b.block(
                vec3(s * 0.354, 1.158, Z0),
                vec3(0.091, 1.701, 0.191),
                0.014,
                IRON,
            );
            b.block(
                vec3(s * 0.354, 1.158, Z0 + 0.111),
                vec3(0.084, 1.681, 0.043),
                0.012,
                STEEL,
            );
            b.rod(
                vec3(x, SHEAVE, Z0),
                vec3(s * 0.378, SHEAVE, Z0),
                0.029,
                DARK,
                7,
            );
        });
        b.joint(3, |b| {
            let p = vec3(x, SHEAVE, Z0);
            b.disc(p, X, PULLEY, 0.064, AGED);
            b.ring(p, X, PULLEY, 0.019, DARK);
            b.disc(p, X, 0.052, 0.079, BRASS);
            for j in 0..8 {
                b.pin(
                    p + around(X, j as f32 * TAU / 8.) * 0.069 + X * s * 0.034,
                    X * s,
                    0.011,
                    STEEL,
                );
            }
        });
    }
    b.block(
        vec3(0., 2.103, Z0 - 0.102),
        vec3(0.891, 0.112, 0.134),
        0.019,
        SLATE,
    );
    b.block(
        vec3(0., FIXED, Z0 - 0.111),
        vec3(0.917, 0.108, 0.117),
        0.021,
        SLATE,
    );
    b.disc(vec3(0., 0.889, Z0 - 0.037), Y, 0.089, 1.04, YELLOW);
    b.joint(1, |b| {
        b.rod(vec3(0., 0.662, Z0), vec3(0., 1.969, Z0), 0.054, STEEL, 12);
        b.block(vec3(0., 1.969, Z0), vec3(0.736, 0.081, 0.131), 0.013, IRON);
    });
}

fn cargo(b: &mut Bench) {
    b.block(
        vec3(0., CARRIAGE, Z0 + 0.163),
        vec3(0.907, 0.184, 0.094),
        0.023,
        IRON,
    );
    b.block(
        vec3(0., 0.302, Z0 + 0.177),
        vec3(0.873, 0.139, 0.084),
        0.014,
        IRON,
    );
    for s in [-1., 1.] {
        b.block(
            vec3(s * 0.298, 0.542, Z0 + 0.194),
            vec3(0.117, 0.753, 0.091),
            0.019,
            SLATE,
        );
        b.block(
            vec3(s * 0.298, 0.213, Z0 + 0.768),
            vec3(0.121, 0.063, 1.211),
            0.014,
            IRON,
        );
    }
    let p = vec3(0., 0.244, 1.863);
    for j in -2..=2 {
        b.block(
            p + vec3(0., 0.036, j as f32 * 0.204),
            vec3(1.152, 0.069, 0.184),
            0.009,
            OAK,
        );
    }
    for j in -1..=1 {
        b.block(
            p + vec3(j as f32 * 0.487, -0.066, 0.),
            vec3(0.126, 0.127, 1.),
            0.013,
            WALNUT,
        );
        b.block(
            p + vec3(j as f32 * 0.487, -0.149, 0.),
            vec3(0.182, 0.044, 0.993),
            0.009,
            OAK,
        );
    }
    let mid = p + Y * 0.461;
    for j in -2..=2 {
        let c = CASE.tint(0.989 + 0.067 * (j as f32 * 2.41).cos());
        b.block(
            mid + Y * (j as f32 * 0.155),
            vec3(1.068, 0.154, 0.873),
            0.011,
            c,
        );
    }
    for s in [-1., 1.] {
        let x = X * s * 0.386;
        b.block(
            mid + x,
            vec3(0.079, 0.801, 0.897),
            0.013,
            Finish(0x295948, Mat::Canvas),
        );
        b.block(mid + X * s * 0.536, vec3(0.043, 0.81, 0.096), 0.012, TEAL);
        b.tube(
            &[
                mid + X * s * 0.576 - Y * 0.073,
                mid + X * s * 0.576 + Y * 0.089,
                mid + X * s * 0.582 + Y * 0.089 + Z * 0.104,
            ],
            0.016,
            BRASS,
            5,
        );
    }
    b.block(mid + Z * 0.449, vec3(0.516, 0.326, 0.027), 0.011, PALE);
    b.label(mid + Z * 0.465 + Y * 0.063, "UP", 0.104, FOREST_INK);
    for j in -1..=1 {
        let q = mid + vec3(j as f32 * 0.102, -0.071, 0.467);
        b.block(q, vec3(0.022, 0.095, 0.008), 0.003, FOREST_INK);
        b.m.face(
            q + Y * 0.059,
            q - Y * 0.003 - X * 0.04,
            q - Y * 0.003 + X * 0.04,
            FOREST_INK.color(),
            FOREST_INK.1,
        );
    }
}
const FOREST_INK: Finish = Finish(0x2a4d42, Mat::Enamel);
pub(super) fn model() -> Model {
    Bench::exhibit("Forklift", 0.942, 0.259, |b| {
        body(b);
        mast(b);
        b.joint(0, cargo);
    })
    .interactive(["Lift pallet", "Lower pallet"])
    .animated(
        pose,
        vec![
            vec3(0., 2.737, 1.088),
            vec3(0.578, 2.211, 2.371),
            vec3(-0.578, 2.211, 2.371),
        ],
    )
}

#[test]
fn lift_chain_length_stays_fixed_and_the_pallet_stays_level() {
    for j in 0..=64 {
        let mut out = Vec::new();
        pose(0., j as f32 / 64., &mut out);
        let sheave = out[1].transform_point3(Y * SHEAVE).y;
        let carriage = out[0].transform_point3(Y * CARRIAGE).y;
        let total = (sheave - FIXED) + (sheave - carriage);
        assert!((total - (SHEAVE * 2. - FIXED - CARRIAGE)).abs() < 0.00001);
        assert_eq!(out[0].transform_vector3(Y), Y);
    }
}
