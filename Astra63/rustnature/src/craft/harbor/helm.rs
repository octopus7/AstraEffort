//! Brass-mounted hardwood wheel and its cast pedestal. A woven cover
//! marks the king spoke so the central rudder position is visible.
use super::*;
const HUB: Vec3 = vec3(0., 0.974, 0.174);
const BRONZE: Finish = Finish(0xb27538, Mat::Brass);
const EBONY: Finish = Finish(0x253343, Mat::Enamel);
const MAHOGANY: Finish = Finish(0x984329, Mat::Wood);
const HICKORY: Finish = Finish(0xd08b45, Mat::Wood);
const AQUA: Finish = Finish(0x1b686c, Mat::Enamel);
const CHALK: Finish = Finish(0xffebc4, Mat::Rope);

fn pedestal(b: &mut Bench) {
    let origin = -Z * 0.124;
    b.turn(
        origin,
        Y,
        &[
            (0., 0.),
            (0.264, 0.),
            (0.268, 0.025),
            (0.249, 0.052),
            (0.19, 0.068),
            (0.16, 0.104),
            (0.152, 0.131),
            (0.136, 0.145),
            (0.106, 0.214),
            (0.089, 0.767),
            (0.101, 0.829),
            (0.137, 0.866),
            (0.146, 0.963),
            (0.149, 1.068),
            (0.129, 1.116),
            (0., 1.139),
        ],
        AQUA,
        36,
    );
    b.disc(origin + Y * 0.044, Y, 0.233, 0.026, EBONY);
    b.disc(origin + Y * 0.139, Y, 0.157, 0.031, BRONZE);
    b.ring(origin + Y * 0.182, Y, 0.121, 0.013, BRASS);
    b.ring(origin + Y * 0.804, Y, 0.103, 0.013, BRASS);
    b.disc(origin + Y * 0.844, Y, 0.121, 0.042, EBONY);
    for j in 0..10 {
        let dir = ry(j as f32 * TAU / 10.) * Z;
        let p = origin + dir * 0.22 + Y * 0.056;
        b.disc(p, Y, 0.02, 0.009, BRONZE);
        b.rod(p, p + Y * 0.019, 0.015, LIGHT, 6);
        b.rod(
            origin + dir * 0.099 + Y * 0.213,
            origin + dir * 0.086 + Y * 0.799,
            0.008,
            AQUA.tint(0.839),
            6,
        );
    }
    b.disc(origin + Y * HUB.y, Z, 0.131, 0.293, EBONY);
    b.disc(HUB - Z * 0.156, Z, 0.069, 0.176, BRONZE);
    b.disc(origin + Y * HUB.y - Z * 0.149, Z, 0.117, 0.05, BRONZE);
    b.disc(origin + Y * HUB.y - Z * 0.175, Z, 0.091, 0.022, EBONY);
    b.pin(origin + Y * HUB.y - Z * 0.184, -Z, 0.057, BRASS);
    b.disc(origin + Y * 1.136, Y, 0.128, 0.068, BRONZE);
    b.disc(origin + Y * 1.166, Y, 0.091, 0.021, IVORY);
    b.ring(origin + Y * 1.173, Y, 0.099, 0.009, BRASS);
    // A small repeater dial behind the wheel.
    for j in 0..24 {
        let u = ry(j as f32 * TAU / 24.) * Z;
        let p = origin + Y * 1.178;
        b.rod(
            p + u * 0.085,
            p + u * if j % 6 == 0 { 0.061 } else { 0.073 },
            0.0019,
            EBONY,
            4,
        );
    }
    b.hinge(origin, Y, -0.473, |b| {
        b.rod(
            origin + Y * 1.181 - Z * 0.041,
            origin + Y * 1.181 + Z * 0.059,
            0.0053,
            RED,
            6,
        );
        b.pin(origin + Y * 1.18, Y, 0.011, BRONZE);
    });
    b.glass(0.211, |b| {
        b.ball(origin + Y * 1.176, vec3(0.098, 0.041, 0.098), IVORY, 24)
    });
}

fn spoke(b: &mut Bench, mark: bool) {
    b.turn(
        O,
        Y,
        &[
            (0.036, 0.088),
            (0.038, 0.139),
            (0.032, 0.147),
            (0.032, 0.168),
            (0.042, 0.181),
            (0.036, 0.194),
            (0.028, 0.208),
            (0.02, 0.287),
            (0.021, 0.343),
            (0.031, 0.364),
            (0.034, 0.387),
            (0.026, 0.408),
            (0.026, 0.486),
            (0.039, 0.495),
            (0.038, 0.511),
            (0.026, 0.525),
            (0.024, 0.562),
            (0.032, 0.617),
            (0.034, 0.659),
            (0.027, 0.678),
            (0.014, 0.686),
            (0., 0.688),
        ],
        HICKORY,
        16,
    );
    for (d, r, h) in [
        (0.161, 0.037, 0.014),
        (0.205, 0.032, 0.012),
        (0.391, 0.036, 0.022),
        (0.509, 0.041, 0.018),
        (0.651, 0.035, 0.011),
    ] {
        b.disc(Y * d, Y, r, h, if mark { LIGHT } else { BRONZE });
    }
    if mark {
        let line = (0..=180)
            .map(|j| {
                let t = j as f32 / 180.;
                let a = t * TAU * 10.;
                vec3(
                    a.sin() * (0.028 + 0.008 * t),
                    0.533 + 0.105 * t,
                    a.cos() * (0.028 + 0.008 * t),
                )
            })
            .collect::<Vec<_>>();
        b.tube(&line, 0.00584, CHALK, 7);
        b.disc(Y * 0.537, Y, 0.034, 0.015, RED);
        b.disc(Y * 0.633, Y, 0.042, 0.015, RED);
    }
}
fn wheel(b: &mut Bench) {
    b.turn(
        O,
        Z,
        &[
            (0., -0.122),
            (0.112, -0.122),
            (0.142, -0.098),
            (0.142, 0.091),
            (0.124, 0.114),
            (0.102, 0.125),
            (0., 0.125),
        ],
        MAHOGANY,
        32,
    );
    b.disc(Z * 0.102, Z, 0.144, 0.027, BRONZE);
    b.disc(-Z * 0.106, Z, 0.142, 0.027, BRONZE);
    b.disc(Z * 0.126, Z, 0.093, 0.039, BRASS);
    b.ring(Z * 0.139, Z, 0.085, 0.007, LIGHT);
    b.disc(Z * 0.148, Z, 0.059, 0.019, EBONY);
    b.pin(Z * 0.154, Z, 0.043, BRONZE);
    for i in 0..8 {
        let q = rz(PI * i as f32 / 4.);
        b.at(O, q, |b| {
            spoke(b, i == 0);
            let path = (0..=14)
                .map(|j| {
                    let a = (j as f32 / 14. - 0.5) * PI * 0.25;
                    rz(a) * Y * 0.447
                })
                .collect::<Vec<_>>();
            b.band(
                &path,
                Z,
                0.094,
                0.091,
                MAHOGANY.tint(if i % 2 == 0 { 1.091 } else { 0.941 }),
            );
            for s in [-1., 1.] {
                let p = vec3(0., 0.447, s * 0.049);
                b.block(p, vec3(0.067, 0.093, 0.012), 0.004, BRONZE);
                b.pin(p + s * Z * 0.006, Z * s, 0.018, LIGHT);
                let face = vec3(0., 0.115, s * 0.119);
                b.rod(face, face + Z * s * 0.012, 0.012, LIGHT, 6);
                b.pin(
                    rz(PI * 0.125) * Y * 0.448 + Z * s * 0.046,
                    Z * s,
                    0.009,
                    AGED,
                );
            }
        });
    }
    for s in [-1., 1.] {
        for r in [0.413, 0.48] {
            b.ring(Z * s * 0.046, Z, r, 0.005, BRASS);
        }
    }
}
pub(super) fn make(b: &mut Bench) {
    pedestal(b);
    b.hinge(HUB, -Z, 1.82, |b| b.at(HUB, Quat::IDENTITY, wheel));
}
