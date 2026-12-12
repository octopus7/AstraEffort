//! Enamel drinks cabinet with an escapement, delivery flap and a rolling can.
use super::*;

const CAN: Vec3 = vec3(-0.115, 0.53, 0.282);
const FLAP: Vec3 = vec3(-0.115, 0.473, 0.354);
fn turn_about(q: Quat, pivot: Vec3) -> Mat4 {
    Mat4::from_rotation_translation(q, pivot - q * pivot)
}
fn delivery(a: f32) -> Vec3 {
    let fall = smooth(0.05, 0.59, a);
    let push = smooth(0.35, 1., a);
    let bounce = 0.013 * (PI * smooth(0.59, 0.77, a)).sin();
    CAN - 0.189 * fall * fall * Y + 0.145 * push * Z + Y * bounce
}
pub(super) fn pose(_: f32, a: f32, out: &mut Vec<Mat4>) {
    let p = delivery(a);
    let rot = rx((p.z - CAN.z) / 0.047);
    out.push(Mat4::from_rotation_translation(rot, p - rot * CAN));
    out.push(turn_about(rx(-1.37 * smooth(0.12, 0.81, a)), FLAP));
    out.push(Mat4::from_translation(-Z * (0.012 * smooth(0., 0.16, a))));
}
fn can(b: &mut Bench, base: Vec3, coat: Finish, n: usize) {
    b.turn(
        base,
        Y,
        &[
            (0., -0.089),
            (0.04, -0.089),
            (0.047, -0.081),
            (0.047, 0.071),
            (0.043, 0.08),
            (0.041, 0.084),
            (0., 0.084),
        ],
        coat,
        n,
    );
    for s in [-1., 1.] {
        b.turn(
            base + Y * (0.085 * s),
            Y,
            &[(0., -0.004), (0.043, -0.004), (0.043, 0.004), (0., 0.004)],
            NI,
            n,
        );
        b.turn(
            base + Y * (0.054 * s),
            Y,
            &[(0.0476, -0.0025), (0.0476, 0.0025)],
            MILK,
            n,
        );
    }
    b.turn(base, Y, &[(0.0477, -0.023), (0.0477, 0.023)], MILK, n);
    b.star(base + Z * 0.048, 0.023, 6, coat.tint(0.79));
    if n >= 24 {
        b.disc(base + Y * 0.09, Y, 0.031, 0.001, NI.tint(0.7));
        b.ring(base + vec3(0., 0.092, 0.005), Y, 0.012, 0.0035, NI);
    }
}

fn badge(b: &mut Bench, r: f32) {
    b.disc(O, Z, r, r * 0.145, MILK);
    b.disc(Z * r * 0.062, Z, r * 0.874, r * 0.073, PEEL);
    for i in 0..8 {
        let angle = i as f32 * TAU / 8. + 0.17;
        b.rod(
            Z * r * 0.1,
            Z * r * 0.1 + around(Z, angle) * (r * 0.841),
            0.028 * r,
            MILK,
            6,
        );
    }
    b.pin(Z * r * 0.104, Z, 0.098 * r, MILK);
    b.at(vec3(0.27 * r, 0.872 * r, 0.023 * r), rz(0.59), |b| {
        b.ball(O, vec3(0.57, 0.187, 0.076) * r, SEAFOAM, 14)
    });
}
fn display(b: &mut Bench) {
    b.block(
        vec3(-0.118, 1.127, 0.228),
        vec3(0.669, 0.957, 0.069),
        0.031,
        PORT,
    );
    b.block(
        vec3(-0.118, 1.127, 0.264),
        vec3(0.62, 0.92, 0.021),
        0.009,
        BLACK,
    );
    for row in 0..3 {
        let y = 0.736 + row as f32 * 0.292;
        b.block(vec3(-0.118, y, 0.334), vec3(0.612, 0.021, 0.123), 0.005, NI);
        b.block(
            vec3(-0.118, y, 0.392),
            vec3(0.608, 0.049, 0.014),
            0.005,
            MILK,
        );
        for col in 0..5 {
            let x = -0.118 + (col as f32 - 2.) * 0.118;
            let coat = [VERMILION, PEEL, MINT, SEAFOAM, PORT][(row + col) % 5];
            can(b, vec3(x, y + 0.1, 0.327), coat, 14);
            b.block(vec3(x, y, 0.401), vec3(0.055, 0.022, 0.009), 0.004, coat);
        }
    }
    for x in [-0.44, 0.204] {
        b.block(
            vec3(x, 1.116, 0.333),
            vec3(0.031, 0.949, 0.162),
            0.012,
            MILK,
        )
    }
    for y in [0.661, 1.574] {
        b.block(
            vec3(-0.118, y, 0.335),
            vec3(0.651, 0.048, 0.167),
            0.011,
            MILK,
        );
    }
    b.glass(0.093, |b| {
        b.block(
            vec3(-0.118, 1.118, 0.408),
            vec3(0.614, 0.884, 0.004),
            0.001,
            MINT,
        )
    });
}

fn controls(b: &mut Bench) {
    b.block(
        vec3(0.344, 1.121, 0.306),
        vec3(0.216, 0.955, 0.172),
        0.036,
        VERMILION.tint(0.81),
    );
    b.block(
        vec3(0.344, 1.121, 0.388),
        vec3(0.178, 0.89, 0.034),
        0.014,
        MILK,
    );
    b.block(
        vec3(0.344, 1.404, 0.409),
        vec3(0.149, 0.267, 0.036),
        0.015,
        PORT,
    );
    let slot = vec3(0.344, 1.437, 0.43);
    b.disc(slot, Z, 0.055, 0.021, NI);
    b.block(slot + Z * 0.012, vec3(0.012, 0.073, 0.007), 0.003, BLACK);
    b.label(vec3(0.344, 1.321, 0.431), "25", 0.039, MILK);
    for i in 0..5 {
        let p = vec3(0.344, 1.203 - i as f32 * 0.089, 0.409);
        b.disc(p, Z, 0.041, 0.018, NI.tint(0.52));
        let dial = [VERMILION, PEEL, MINT, SEAFOAM, PORT][i];
        let draw = |b: &mut Bench| {
            b.disc(p + Z * 0.016, Z, 0.032, 0.028, dial);
            b.disc(p + Z * 0.031, Z, 0.008, 0.004, MILK);
        };
        if i == 1 { b.joint(2, draw) } else { draw(b) }
    }
    b.block(
        vec3(0.344, 0.731, 0.41),
        vec3(0.128, 0.055, 0.033),
        0.012,
        NI.tint(0.62),
    );
    b.block(
        vec3(0.344, 0.731, 0.429),
        vec3(0.102, 0.025, 0.009),
        0.003,
        BLACK,
    );
}
fn chute(b: &mut Bench) {
    // Recess behind a sprung flap. The lip holds the can at the end.
    b.block(
        vec3(-0.115, 0.398, 0.218),
        vec3(0.535, 0.355, 0.019),
        0.007,
        BLACK,
    );
    b.block(
        vec3(-0.115, 0.568, 0.366),
        vec3(0.558, 0.199, 0.057),
        0.015,
        VERMILION,
    );
    b.label(vec3(-0.115, 0.548, 0.398), "PUSH", 0.042, MILK);
    for s in [-1., 1.] {
        b.block(
            vec3(-0.115 + 0.244 * s, 0.391, 0.335),
            vec3(0.034, 0.217, 0.227),
            0.013,
            NI,
        );
        b.block(
            vec3(-0.115 + 0.244 * s, 0.344, 0.445),
            vec3(0.034, 0.12, 0.124),
            0.013,
            NI,
        );
    }
    b.block(
        vec3(-0.115, 0.272, 0.373),
        vec3(0.544, 0.044, 0.278),
        0.017,
        BLACK,
    );
    b.block(
        vec3(-0.115, 0.304, 0.499),
        vec3(0.54, 0.076, 0.023),
        0.011,
        NI,
    );
    b.joint(0, |b| b.at(CAN, rz(-FRAC_PI_2), |b| can(b, O, PEEL, 32)));
    b.joint(1, |b| {
        b.block(FLAP - Y * 0.085, vec3(0.443, 0.173, 0.014), 0.006, PORT);
        b.block(FLAP - Y * 0.152, vec3(0.41, 0.015, 0.02), 0.005, NI);
        for x in [-0.095, 0., 0.095] {
            let mid = FLAP + vec3(x, -0.093, 0.009);
            b.tube(
                &[
                    mid + vec3(-0.029, 0.024, 0.),
                    mid,
                    mid + vec3(0.029, 0.024, 0.),
                ],
                0.005,
                MILK,
                6,
            );
        }
    });
    b.rod(FLAP - X * 0.24, FLAP + X * 0.24, 0.012, NI, 14);
}

pub(super) fn make(b: &mut Bench) {
    b.block(
        vec3(0., 0.954, -0.095),
        vec3(1., 1.782, 0.603),
        0.063,
        VERMILION,
    );
    b.block(
        vec3(0., 0.961, 0.195),
        vec3(0.949, 1.703, 0.039),
        0.014,
        VERMILION.tint(0.86),
    );
    b.block(
        vec3(0., 0.111, -0.023),
        vec3(0.961, 0.133, 0.682),
        0.024,
        BLACK,
    );
    for s in [-1., 1.] {
        for z in [-0.284, 0.218] {
            b.disc(vec3(s * 0.391, 0.028, z), Y, 0.071, 0.056, BLACK);
        }
        b.block(
            vec3(s * 0.472, 1.015, 0.241),
            vec3(0.046, 1.56, 0.222),
            0.022,
            VERMILION,
        );
        b.at(vec3(0.496 * s, 1.233, -0.084), ry(s * FRAC_PI_2), |b| {
            badge(b, 0.215);
            b.label(vec3(0., -0.354, 0.009), "SODA", 0.098, MILK);
            for i in 0..8 {
                b.block(
                    vec3(0., -0.96 + i as f32 * 0.039, 0.005),
                    vec3(0.348, 0.018, 0.013),
                    0.006,
                    BLACK,
                );
            }
        });
    }
    b.block(
        vec3(0., 1.712, 0.255),
        vec3(0.978, 0.265, 0.263),
        0.064,
        VERMILION,
    );
    b.block(
        vec3(0., 1.712, 0.378),
        vec3(0.856, 0.168, 0.046),
        0.022,
        MILK,
    );
    b.label(vec3(0.063, 1.712, 0.403), "SODA", 0.105, VERMILION);
    b.at(vec3(-0.321, 1.707, 0.401), ry(0.), |b| badge(b, 0.071));
    for i in 0..3 {
        b.pin(
            vec3(
                0.343 + (i % 2) as f32 * 0.036,
                1.671 + i as f32 * 0.04,
                0.401,
            ),
            Z,
            0.017 - i as f32 * 0.003,
            SEAFOAM,
        );
    }
    b.block(
        vec3(0., 0.201, 0.248),
        vec3(0.957, 0.146, 0.196),
        0.032,
        VERMILION,
    );
    for (x, w) in [(-0.419, 0.091), (0.308, 0.309)] {
        b.block(
            vec3(x, 0.458, 0.271),
            vec3(w, 0.421, 0.167),
            0.032,
            VERMILION,
        );
    }
    for i in 0..7 {
        b.block(
            vec3(0.307, 0.326 + i as f32 * 0.037, 0.353),
            vec3(0.205, 0.019, 0.017),
            0.007,
            BLACK,
        );
    }
    b.block(
        vec3(0., 0.774, -0.401),
        vec3(0.791, 1.135, 0.029),
        0.012,
        VERMILION.tint(0.71),
    );
    for s in [-1., 1.] {
        for t in [-1., 1.] {
            b.pin(vec3(s * 0.36, 0.774 + t * 0.525, -0.416), -Z, 0.014, NI);
        }
    }
    for i in 0..10 {
        b.block(
            vec3(0., 0.307 + i as f32 * 0.043, -0.418),
            vec3(0.619, 0.023, 0.032),
            0.01,
            BLACK,
        );
    }
    display(b);
    controls(b);
    chute(b);
}
