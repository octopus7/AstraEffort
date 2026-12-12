//! A walnut television with two brass-rimmed tuning knobs, a slatted
//! loudspeaker, a telescopic aerial and a second channel for test bars.
use super::*;
const CASE: Finish = Finish(0x974d29, Mat::Wood);
fn dial(b: &mut Bench, p: Vec3, active: bool) {
    b.disc(p, Z, 0.0391, 0.0077, BRASS);
    b.disc(p + Z * 0.0049, Z, 0.0358, 0.0046, PLASTIC);
    for j in 0..17 {
        b.at(p + Z * 0.0079, rz(-2.6 + j as f32 * 0.325), |b| {
            b.block(
                Y * 0.0321,
                vec3(0.00183, if j % 4 == 0 { 0.00671 } else { 0.00331 }, 0.0011),
                0.00042,
                CREAM,
            )
        });
    }
    b.turn(
        p,
        Z,
        &[
            (0.023, 0.005),
            (0.026, 0.013),
            (0.026, 0.027),
            (0.022, 0.031),
            (0., 0.031),
        ],
        IRON,
        40,
    );
    for i in 0..32 {
        let d = around(Z, i as f32 * TAU / 32.);
        b.rod(
            p + d * 0.026 + Z * 0.013,
            p + d * 0.026 + Z * 0.027,
            0.00124,
            DARK,
            6,
        );
    }
    b.disc(p + Z * 0.031, Z, 0.0221, 0.0031, BRASS);
    b.hinge(p, Z, if active { -2.11 } else { 0.639 }, |b| {
        b.at(p + Z * 0.034, rz(if active { 0.86 } else { -1.373 }), |b| {
            b.block(O, vec3(0.009, 0.0413, 0.0081), 0.0032, PLASTIC);
            b.block(
                Y * 0.014 + Z * 0.0041,
                vec3(0.0028, 0.009, 0.001),
                0.00027,
                CREAM,
            );
        });
    });
}
fn shell(b: &mut Bench) {
    for sx in [-1., 1.] {
        for sz in [-1., 1.] {
            let p = vec3(sx * 0.276, 0.002, sz * 0.142);
            let d = vec3(-sx * 0.056, 0.144, -sz * 0.029).normalize();
            b.turn(
                p,
                d,
                &[
                    (0., 0.),
                    (0.011, 0.),
                    (0.021, 0.132),
                    (0.02, 0.153),
                    (0., 0.155),
                ],
                WALNUT,
                16,
            );
            b.turn(
                p,
                d,
                &[(0., -0.0005), (0.0123, 0.), (0.0133, 0.029), (0., 0.031)],
                BRASS,
                16,
            );
        }
    }
    b.block(vec3(0., 0.356, 0.), vec3(0.699, 0.471, 0.374), 0.038, CASE);
    b.block(
        vec3(0., 0.357, 0.169),
        vec3(0.674, 0.449, 0.061),
        0.023,
        CREAM,
    );
    b.block(
        vec3(0., 0.357, 0.191),
        vec3(0.643, 0.416, 0.034),
        0.016,
        CHARCOAL,
    );
    b.block(
        vec3(0., 0.351, -0.181),
        vec3(0.512, 0.351, 0.121),
        0.036,
        PLASTIC,
    );
    b.block(
        vec3(0., 0.351, -0.242),
        vec3(0.347, 0.216, 0.035),
        0.017,
        CHARCOAL,
    );
    for i in 0..23 {
        b.block(
            vec3((i as f32 - 11.) * 0.013, 0.346, -0.261),
            vec3(0.0061, 0.118, 0.006),
            0.0021,
            IRON,
        );
    }
    for s in [-1., 1.] {
        for y in [0.199, 0.492] {
            b.pin(vec3(0.214 * s, y, -0.239), -Z, 0.008, STEEL)
        }
        for i in 0..9 {
            b.block(
                vec3(0.348 * s, 0.419 + 0.013 * i as f32, -0.034),
                vec3(0.008, 0.00689, 0.174),
                0.0029,
                EDGE,
            );
        }
    }
    let start = vec3(0., 0.598, -0.071);
    b.ball(start, vec3(0.076, 0.019, 0.052), PLASTIC, 24);
    for s in [-1., 1.] {
        let p = start + X * s * 0.036;
        let n = vec3(s * 0.73, 1., -0.236).normalize();
        b.ball(p + n * 0.012, Vec3::splat(0.013), STEEL, 14);
        b.rod(p, p + n * 0.122, 0.0049, IRON, 9);
        b.rod(p + n * 0.121, p + n * 0.292, 0.0031, STEEL, 9);
        b.ball(p + n * 0.293, Vec3::splat(0.0062), LIGHT, 12);
    }
}
pub(super) fn make(b: &mut Bench) {
    shell(b);
    let p = vec3(-0.061, 0.357, 0.211);
    b.block(p, vec3(0.493, 0.385, 0.033), 0.0161, AGED);
    b.block(p + Z * 0.009, vec3(0.479, 0.374, 0.031), 0.015, PLASTIC);
    glass_screen(b, p + Z * 0.024, 0.459, 0.343, 1.);
    let row = vec3(0.251, 0.363, 0.211);
    b.block(row, vec3(0.111, 0.393, 0.014), 0.005, CASE);
    dial(b, row + Y * 0.064 + Z * 0.008, true);
    dial(b, row + Y * 0.151 + Z * 0.008, false);
    for i in 0..17 {
        b.block(
            row + vec3(0., -0.171 + 0.0094 * i as f32, 0.008),
            vec3(0.092, 0.0064, 0.006),
            0.0021,
            PLASTIC,
        );
    }
    b.block(row + Z * 0.008, vec3(0.087, 0.024, 0.005), 0.0024, AGED);
    b.label(row + Z * 0.011, "VISTA", 0.013, CREAM);
}
pub(super) fn light(_time: f32, a: f32) -> (Vec4, Vec4) {
    (
        vec4(-0.061, 0.357, 0.263, 0.276),
        vec4(0.089 + 0.034 * a, 0.223, 0.291, 0.03),
    )
}
