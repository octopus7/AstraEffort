//! A conical pendulum suspended from a revolving attachment, in metres.
use super::*;
const R: f32 = 2.039;
const H: f32 = 4.111;
const LENGTH: f32 = 2.747;
const RATE: f32 = 1.129;
const N: usize = 10;
fn angle() -> f32 {
    // Balance radial acceleration at the chair, including its outward swing.
    let (mut lo, mut hi) = (0_f32, FRAC_PI_2);
    for _ in 0..22 {
        let theta = (lo + hi) * 0.5;
        if 9.81 * theta.tan() > (R + LENGTH * theta.sin()) * RATE * RATE {
            hi = theta;
        } else {
            lo = theta;
        }
    }
    lo
}
fn orbit(i: usize) -> Quat {
    ry(i as f32 * TAU / N as f32)
}
fn pose(t: f32, _a: f32, out: &mut Vec<Mat4>) {
    let rotor = ry(t * RATE);
    let tilt = rz(angle());
    out.push(Mat4::from_quat(rotor));
    for i in 0..N {
        let arm = rotor * orbit(i);
        out.push(Mat4::from_rotation_translation(
            arm * tilt,
            arm * X * R + Y * H,
        ));
    }
}
fn chair(b: &mut Bench, c: Finish) {
    let p = -Y * LENGTH;
    b.ball(O, Vec3::splat(0.072), BRASS, 8);
    b.block(p, vec3(0.673, 0.136, 0.517), 0.064, c);
    b.block(p + Y * 0.069, vec3(0.577, 0.063, 0.418), 0.029, CREAM);
    b.at(p + vec3(0., 0.271, 0.244), rx(0.115), |b| {
        b.block(O, vec3(0.673, 0.515, 0.109), 0.051, c);
        b.star(Z * 0.063, 0.192, 5, CREAM);
        b.rod(
            vec3(-0.293, 0.241, 0.),
            vec3(0.293, 0.241, 0.),
            0.045,
            YELLOW,
            8,
        );
    });
    for s in [-1., 1.] {
        let end = p + vec3(s * 0.291, 0.239, 0.);
        b.block(end - Y * 0.131, vec3(0.082, 0.261, 0.484), 0.041, c);
        b.rod(end + Z * 0.231, end - Z * 0.196, 0.036, LIGHT, 8);
        let link = vec3(s * 0.276, -LENGTH + 0.511, 0.019);
        b.rod(O, link, 0.021, STEEL, 7);
        for k in [-1., 1.] {
            b.rod(link, end + Z * k * 0.171, 0.019, STEEL, 7);
        }
        b.ball(link, Vec3::splat(0.047), BRASS, 7);
    }
    b.rod(
        p + vec3(-0.304, 0.241, -0.188),
        p + vec3(0.304, 0.241, -0.188),
        0.032,
        INK,
        8,
    );
}
fn canopy(b: &mut Bench) {
    b.disc(Y * 4.204, Y, 2.311, 0.231, INK);
    b.turn(
        O,
        Y,
        &[
            (2.327, 4.222),
            (2.314, 4.704),
            (1.999, 4.768),
            (0.116, 5.64),
        ],
        ROSE,
        60,
    );
    for (y, r, c) in [
        (4.162, 2.334, BRASS),
        (4.681, 2.323, YELLOW),
        (4.751, 2.086, CREAM),
        (5.603, 0.263, BRASS),
    ] {
        b.ring(Y * y, Y, r, 0.055, c);
    }
    for j in 0..N {
        b.at(O, orbit(j), |b| {
            b.rod(Y * (H + 0.106) + X * R, Y * H + X * R, 0.069, INK, 7);
            let p = vec3(2.313, 4.42, 0.);
            b.at(p, ry(FRAC_PI_2), |b| {
                b.disc(O, Z, 0.247, 0.081, BLUE);
                b.ring(Z * 0.048, Z, 0.224, 0.029, BRASS);
                b.star(Z * 0.083, 0.179, 5, SUN);
            });
            b.surface(
                [10, 4],
                vec2(0.617, 2.096),
                Y,
                |u, v| {
                    dir((u - 0.5) * PI / N as f32) * (2.033 - 1.917 * v) + Y * (4.774 + 0.886 * v)
                },
                |_, _| CREAM,
            );
            for k in -2..=2 {
                let d = dir(k as f32 * TAU / (N * 5) as f32);
                bulb(b, d * 2.339 + Y * 4.138, 0.072, SUN);
                bulb(b, d * 2.351 + Y * 4.697, 0.049, ICE);
            }
            for s in [-1., 1.] {
                b.at(
                    dir(s * 0.197) * 2.34 + Y * 4.409,
                    ry(FRAC_PI_2 - s * 0.197) * rz(PI * 0.25),
                    |b| b.block(O, vec3(0.232, 0.232, 0.049), 0.024, CREAM),
                );
            }
        });
    }
    b.disc(Y * 5.724, Y, 0.148, 0.269, INK);
    b.ball(Y * 5.997, Vec3::splat(0.228), YELLOW, 15);
    b.ball(Y * 6.219, Vec3::splat(0.08), SUN, 10);
}
pub(super) fn model() -> Model {
    Bench::exhibit("Swing ride", 0.362, 0.129, |b| {
        for (y, r, h, c) in [
            (0.094, 1.794, 0.188, BLUE),
            (0.218, 1.683, 0.074, YELLOW),
            (0.341, 1.547, 0.179, TURQUOISE),
            (0.501, 1.159, 0.226, INK),
            (0.684, 0.929, 0.173, ROSE),
        ] {
            b.disc(Y * y, Y, r, h, c);
        }
        b.turn(
            O,
            Y,
            &[
                (0.866, 0.751),
                (0.513, 1.174),
                (0.341, 3.427),
                (0.644, H + 0.036),
            ],
            CREAM,
            48,
        );
        for i in 0..12 {
            let d = dir(i as f32 * TAU / 12.);
            b.rod(d * 0.508 + Y * 1.172, d * 0.342 + Y * 3.439, 0.066, ROSE, 8);
            bulb(b, d * 0.938 + Y * 0.686, 0.062, SUN);
        }
        for (y, r) in [
            (1.157, 0.546),
            (1.349, 0.511),
            (3.373, 0.376),
            (3.634, 0.447),
        ] {
            b.ring(Y * y, Y, r, 0.074, BRASS);
        }
        b.joint(0, canopy);
        for j in 0..N {
            b.joint(j + 1, |b| chair(b, PALETTE[j % 5]));
        }
    })
    .animated(pose, vec![])
    .interactive(["Lights off", "Lights on"])
    .lit(Y * 3.34, 3.693, vec3(1.6, 0.869, 0.319), 0.)
}
#[test]
fn chairs_balance_on_moving_hangers() {
    let mut out = vec![];
    pose(7.17, 0., &mut out);
    for j in 0..N {
        let arm = out[0].transform_point3(orbit(j) * X * R + Y * H);
        let seat = out[j + 1].transform_point3(-Y * LENGTH);
        assert!(arm.distance(out[j + 1].transform_point3(O)) < 1e-5);
        assert!((arm.distance(seat) - LENGTH).abs() < 1e-5);
        let radius = seat.x.hypot(seat.z);
        let accel = 9.81 * (radius - R) / (arm.y - seat.y);
        assert!((accel - RATE * RATE * radius).abs() < 0.0001);
    }
}
