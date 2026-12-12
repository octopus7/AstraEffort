//! Wind-up gramophone. The sheet-metal bell follows a bent inlet and
//! flares into ten soldered petals. The stylus rotates away on a gimbal.
use super::*;

const INK: Finish = Finish(0x242135, Mat::Enamel);
const GREEN: Finish = Finish(0x195d55, Mat::Enamel);
const ROSE: Finish = Finish(0x8e352d, Mat::Wood);
const RECORD: Finish = Finish(0x211f30, Mat::Vinyl);
const LABEL: Finish = Finish(0xb33229, Mat::Cloth);
const CENTER: Vec3 = vec3(-0.033, 0.223, 0.018);
const ROOT: Vec3 = vec3(0.178, 0.273, -0.178);
const HINGE: Vec3 = vec3(0.178, 0.283, -0.131);
const W: usize = 10;

fn cabinet(b: &mut Bench) {
    for (y, w, h, c) in [
        (0.034, 0.525, 0.027, WALNUT),
        (0.053, 0.513, 0.013, AGED),
        (0.104, 0.48, 0.096, ROSE),
        (0.154, 0.504, 0.012, AGED),
        (0.168, 0.536, 0.023, WALNUT),
        (0.181, 0.489, 0.012, ROSE),
        (0.188, 0.46, 0.009, INK),
    ] {
        b.block(
            vec3(0., y, 0.),
            vec3(w, h, w - 0.048),
            0.008f32.min(h * 0.41),
            c,
        );
    }
    for i in 0..4 {
        let a = ry(i as f32 * FRAC_PI_2);
        let d = if i % 2 == 0 { 0.216 } else { 0.24 };
        let wide = if i % 2 == 0 { 0.38 } else { 0.327 };
        b.at(a * Z * d + Y * 0.104, a, |b| {
            b.block(O, vec3(wide, 0.069, 0.009), 0.004, WALNUT);
            b.block(Z * 0.004, vec3(wide - 0.016, 0.055, 0.005), 0.002, AGED);
            b.block(Z * 0.006, vec3(wide - 0.021, 0.05, 0.006), 0.002, ROSE);
            if i != 1 {
                b.disc(Z * 0.009, Z, 0.032, 0.009, BRASS);
                b.disc(Z * 0.014, Z, 0.026, 0.005, GREEN);
                b.star(Z * 0.017, 0.021, 6, LIGHT);
                for s in [-1., 1.] {
                    for k in 0..4 {
                        let x = (0.05 + 0.024 * k as f32) * s;
                        b.at(vec3(x, 0., 0.009), rz(PI * 0.25), |b| {
                            b.block(O, vec3(0.014, 0.014, 0.003), 0.001, BRASS)
                        });
                    }
                }
            }
        });
    }
    for x in [-0.214, 0.214] {
        for z in [-0.19, 0.19] {
            let p = vec3(x, 0., z);
            b.turn(
                p,
                Y,
                &[
                    (0., 0.),
                    (0.021, 0.),
                    (0.027, 0.006),
                    (0.026, 0.017),
                    (0.02, 0.023),
                ],
                WALNUT,
                20,
            );
            let corner = p * 1.063;
            b.turn(
                corner,
                Y,
                &[
                    (0.029, 0.052),
                    (0.029, 0.071),
                    (0.02, 0.081),
                    (0.02, 0.128),
                    (0.029, 0.136),
                    (0.029, 0.154),
                ],
                BRASS,
                18,
            );
            b.disc(corner + Y * 0.104, Y, 0.022, 0.049, GREEN);
            b.pin(p + Y * 0.188, Y, 0.0076, BRASS);
        }
    }
    let p = vec3(0.25, 0.104, 0.025);
    b.disc(p, X, 0.032, 0.023, AGED);
    b.pin(p + X * 0.008, X, 0.026, BRASS);
    let a = p + 0.057 * X;
    let end = a + vec3(0., -0.042, 0.061);
    b.rod(p, a, 0.0093, IRON, 12);
    b.rail(a, end, 0.017, 0.012, 0.003, BRASS);
    b.disc(a, X, 0.011, 0.016, BRASS);
    b.pin(a + X * 0.009, X, 0.007, AGED);
    b.turn(
        end,
        X,
        &[
            (0., -0.008),
            (0.011, -0.008),
            (0.011, 0.018),
            (0.017, 0.036),
            (0.017, 0.074),
            (0.013, 0.079),
            (0., 0.082),
        ],
        INK,
        18,
    );
    for x in [0.025, 0.073] {
        b.ring(end + X * x, X, 0.016, 0.0027, BRASS);
    }
}
fn platter(b: &mut Bench) {
    b.disc(CENTER - Y * 0.031, Y, 0.195, 0.014, AGED);
    b.disc(CENTER - Y * 0.018, Y, 0.19, 0.016, DARK);
    b.ring(CENTER - Y * 0.017, Y, 0.189, 0.0042, LIGHT);
    b.disc(CENTER - Y * 0.009, Y, 0.177, 0.005, RED);
    b.joint(0, |b| {
        b.turn(
            CENTER,
            Y,
            &[
                (0., -0.007),
                (0.177, -0.007),
                (0.18, -0.005),
                (0.18, -0.002),
                (0.178, 0.),
                (0., 0.),
            ],
            RECORD,
            80,
        );
        b.disc(CENTER + Y * 0.0003, Y, 0.061, 0.0012, LABEL);
        b.ring(CENTER + Y * 0.001, Y, 0.053, 0.0013, THREAD);
        b.ring(CENTER + Y * 0.001, Y, 0.028, 0.0012, THREAD);
        for j in 0..3 {
            b.at(
                CENTER + Y * 0.001 + ry(j as f32 * 0.45) * Z * 0.04,
                rx(-FRAC_PI_2),
                |b| b.star(O, if j == 1 { 0.011 } else { 0.005 }, 5, IVORY),
            );
        }
        b.disc(CENTER + Y * 0.002, Y, 0.019, 0.004, AGED);
        b.pin(CENTER + Y * 0.006, Y, 0.01, LIGHT);
    });
}
fn arm(b: &mut Bench) {
    b.disc(ROOT - Y * 0.081, Y, 0.038, 0.017, BRASS);
    b.disc(ROOT - Y * 0.023, Y, 0.022, 0.108, AGED);
    b.ring(ROOT + Y * 0.013, Y, 0.024, 0.0043, GREEN);
    b.rod(ROOT + Y * 0.01, HINGE, 0.018, BRASS, 12);
    b.ball(HINGE, Vec3::splat(0.019), AGED, 16);
    b.hinge(HINGE, -X, 0.353, |b| {
        let sound = vec3(0.082, 0.279, 0.073);
        b.tube(
            &[
                HINGE,
                vec3(0.179, 0.283, -0.032),
                vec3(0.177, 0.283, 0.024),
                vec3(0.17, 0.281, 0.053),
                vec3(0.157, 0.28, 0.067),
                vec3(0.134, 0.279, 0.073),
                sound,
            ],
            0.0123,
            BRASS,
            14,
        );
        for z in [-0.112, -0.101, 0.013, 0.022] {
            b.disc(vec3(0.179, 0.283, z), Z, 0.015, 0.0054, AGED);
        }
        b.disc(sound, X, 0.041, 0.021, INK);
        for s in [-1., 1.] {
            b.disc(sound + X * 0.011 * s, X, 0.038, 0.005, BRASS);
            b.pin(sound + X * 0.012 * s, X * s, 0.025, GREEN);
        }
        b.rod(sound - Y * 0.036, sound - Y * 0.046, 0.006, LIGHT, 10);
        b.rod(
            sound - Y * 0.043,
            sound + vec3(-0.003, -0.056, 0.003),
            0.002,
            DARK,
            8,
        );
    });
}

fn bell_point(u: f32, v: f32, offset: f32) -> Vec3 {
    let a = TAU * u;
    let lobe = (a * W as f32).cos();
    let r = 0.024 + 0.032 * v + 0.188 * v.powf(3.52) - 0.0095 * lobe * v.powi(4) + offset;
    vec3(
        r * a.cos(),
        r * a.sin(),
        0.369 * v - 0.011 * lobe * v.powi(6),
    )
}
fn bell(b: &mut Bench) {
    let bearing = ry(-0.777);
    let bend = 0.979;
    let curve = |u: f32| {
        let a = bend * u;
        ROOT + Y * 0.087 + bearing * vec3(0., 0.106 * a.sin(), 0.106 * (1. - a.cos()))
    };
    b.disc(ROOT + Y * 0.056, Y, 0.024, 0.07, BRASS);
    b.ring(ROOT + Y * 0.035, Y, 0.024, 0.0047, LIGHT);
    b.tube(
        &(0..=16).map(|i| curve(i as f32 / 16.)).collect::<Vec<_>>(),
        0.023,
        AGED,
        18,
    );
    b.at(curve(1.), bearing * rx(bend - FRAC_PI_2), |b| {
        b.disc(O, Z, 0.026, 0.012, DARK);
        b.surface(
            [100, 26],
            vec2(0.761, 0.488),
            O,
            |u, v| bell_point(u, v, 0.),
            |u, v| GREEN.tint((0.96 + 0.055 * (TAU * W as f32 * u).sin()) * (0.741 + v * 0.269)),
        );
        b.surface(
            [100, 26],
            vec2(0.757, 0.488),
            O,
            |u, v| bell_point(1. - u, v, -0.003),
            |u, v| {
                BRASS.tint(
                    (0.956 + 0.054 * (TAU * W as f32 * u).sin()) * (0.36 + 0.736 * v.powf(1.95)),
                )
            },
        );
        for i in 0..W {
            let seam = |d| {
                (0..=25)
                    .map(|j| bell_point(i as f32 / W as f32, 0.212 + 0.788 * j as f32 / 25., d))
                    .collect::<Vec<_>>()
            };
            b.tube(&seam(0.), 0.0029, BRASS, 7);
            b.tube(&seam(-0.003), 0.0021, AGED, 6);
        }
        for (v, r) in [
            (0.131, 0.004),
            (0.178, 0.005),
            (0.956, 0.0026),
            (1., 0.0067),
        ] {
            let path = (0..=120)
                .map(|j| bell_point(j as f32 / 120., v, -0.001))
                .collect::<Vec<_>>();
            b.tube(&path, r, LIGHT, 8);
        }
    });
}

pub(super) fn make(b: &mut Bench) {
    cabinet(b);
    platter(b);
    arm(b);
    bell(b);
}
pub(super) fn pose(t: f32, _: f32, out: &mut Vec<Mat4>) {
    let q = ry(-t * TAU * 0.55);
    out.push(Mat4::from_rotation_translation(q, CENTER - q * CENTER));
}
