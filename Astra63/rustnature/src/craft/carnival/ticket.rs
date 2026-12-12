//! A track bending into the marquee stores each shutter slat horizontally.
use super::*;
const COUNT: usize = 11;
const START: f32 = 1.019;
const STEP: f32 = 0.086;
const BEND: f32 = 1.965;
const R: f32 = 0.147;
const MINT: Finish = Finish(0x74d4b6, Mat::Enamel);

fn track(distance: f32) -> Mat4 {
    let h = START + distance;
    let bend = (h - BEND).max(0.);
    let t = (bend / R).min(FRAC_PI_2);
    let z = 0.534 - R * (1. - t.cos()) - (bend - FRAC_PI_2 * R).max(0.);
    Mat4::from_rotation_translation(rx(-t), vec3(0., h.min(BEND) + R * t.sin(), z))
}
fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    for j in 0..COUNT {
        out.push(track(STEP * (j as f32 + 0.5) + 1.18 * a));
    }
}
fn counter(b: &mut Bench) {
    b.block(
        vec3(0., 0.967, 0.471),
        vec3(1.573, 0.092, 0.587),
        0.044,
        BRASS,
    );
    b.block(vec3(0., 0.918, 0.454), vec3(1.511, 0.077, 0.549), 0.03, INK);
    b.block(Y * 0.941, vec3(1.36, 0.138, 0.974), 0.016, WALNUT);
    for (i, c) in [YELLOW, ROSE, MINT].into_iter().enumerate() {
        let p = vec3(-0.439 + i as f32 * 0.139, 1.138, 0.284);
        b.disc(p, X, 0.126, 0.117, c);
        for s in [-1., 1.] {
            b.disc(p + X * s * 0.059, X, 0.056, 0.01, CREAM);
            b.disc(p + X * s * 0.066, X, 0.039, 0.012, INK);
        }
        for j in 0..7 {
            let q = p
                + (j as f32 * TAU / 7.).sin() * Y * 0.124
                + Z * 0.124 * (j as f32 * TAU / 7.).cos();
            b.rod(q - X * 0.056, q + X * 0.056, 0.005, CREAM, 5);
        }
    }
    b.rod(
        vec3(-0.549, 1.138, 0.284),
        vec3(-0.048, 1.138, 0.284),
        0.021,
        STEEL,
        9,
    );
    b.block(
        vec3(0.302, 1.174, 0.241),
        vec3(0.382, 0.317, 0.124),
        0.024,
        INK,
    );
    b.label(vec3(0.302, 1.241, 0.313), "RIDE", 0.071, CREAM);
    b.label(vec3(0.302, 1.105, 0.313), "5", 0.115, YELLOW);
    let bell = vec3(0.467, 1.055, 0.649);
    b.disc(bell - Y * 0.026, Y, 0.089, 0.039, INK);
    b.ball(bell, vec3(0.076, 0.054, 0.076), BRASS, 14);
    b.disc(bell + Y * 0.066, Y, 0.026, 0.036, LIGHT);
}
fn marquee(b: &mut Bench) {
    b.block(Y * 2.137, vec3(1.732, 0.217, 1.409), 0.055, INK);
    b.block(Y * 2.253, vec3(1.817, 0.074, 1.486), 0.036, BRASS);
    let sign = vec3(0., 2.307, 0.694);
    b.block(sign, vec3(1.802, 0.439, 0.144), 0.071, BRASS);
    b.block(sign + Z * 0.07, vec3(1.741, 0.385, 0.079), 0.039, ROSE);
    b.label(sign + Z * 0.115, "TICKETS", 0.163, CREAM);
    for s in [-1., 1.] {
        b.star(sign + vec3(0.746 * s, 0., 0.117), 0.094, 5, GOLD_LAMP);
        for j in -7..=7 {
            bulb(
                b,
                sign + vec3(j as f32 * 0.096, 0.162 * s, 0.113),
                0.023,
                GOLD_LAMP,
            );
        }
    }
    for j in 0..13 {
        let p = vec3((j as f32 - 6.) * 0.13, 2.031, 0.697);
        let c = if j % 2 == 0 { CREAM } else { TURQUOISE };
        b.at(p, rx(0.371), |b| {
            b.block(O, vec3(0.13, 0.047, 0.489), 0.007, c)
        });
        b.block(
            p + vec3(0., -0.112, 0.214),
            vec3(0.13, 0.085, 0.045),
            0.006,
            c,
        );
        b.disc(p + vec3(0., -0.151, 0.214), Z, 0.065, 0.046, c);
    }
}
pub(super) fn model() -> Model {
    Bench::exhibit("Ticket booth", 0.464, 0.123, |b| {
        b.block(Y * 0.063, vec3(1.652, 0.126, 1.307), 0.057, INK);
        b.block(Y * 0.167, vec3(1.594, 0.094, 1.251), 0.034, BRASS);
        b.block(
            vec3(0., 0.536, 0.),
            vec3(1.449, 0.774, 1.157),
            0.014,
            TURQUOISE,
        );
        b.block(
            vec3(0., 1.413, -0.548),
            vec3(1.461, 1.251, 0.082),
            0.014,
            TURQUOISE,
        );
        for j in -5..=5 {
            let x = j as f32 * 0.127;
            b.block(
                vec3(x, 0.553, 0.583),
                vec3(0.118, 0.681, 0.043),
                0.014,
                MINT,
            );
            b.block(
                vec3(x, 1.122, -0.591),
                vec3(0.118, 1.827, 0.037),
                0.012,
                MINT,
            );
        }
        for s in [-1., 1.] {
            b.block(
                vec3(s * 0.641, 1.487, 0.539),
                vec3(0.068, 1.132, 0.127),
                0.01,
                INK,
            );
            for end in [-1., 1.] {
                let p = vec3(s * 0.719, 1.119, end * 0.556);
                b.block(p, vec3(0.131, 1.876, 0.143), 0.026, CREAM);
                b.block(p + Y * 0.927, vec3(0.164, 0.19, 0.173), 0.024, BRASS);
            }
            b.block(
                vec3(s * 0.693, 1.035, 0.),
                vec3(0.073, 0.086, 1.112),
                0.031,
                BRASS,
            );
            pane(b, vec3(s * 0.713, 1.559, 0.), vec3(0.045, 1.025, 1.013));
            for j in -3..=3 {
                b.block(
                    vec3(s * 0.729, 0.604, 0.139 * j as f32),
                    vec3(0.053, 0.784, 0.127),
                    0.013,
                    MINT,
                );
            }
            b.block(
                vec3(s * 0.715, 1.827, 0.),
                vec3(0.073, 0.047, 1.112),
                0.017,
                CREAM,
            );
        }
        b.disc(vec3(0., 0.555, 0.613), Z, 0.283, 0.051, BRASS);
        b.disc(vec3(0., 0.555, 0.639), Z, 0.252, 0.032, INK);
        b.star(vec3(0., 0.555, 0.666), 0.217, 5, YELLOW);
        counter(b);
        marquee(b);
        for j in 0..COUNT {
            b.joint(j, |b| {
                b.block(
                    O,
                    vec3(1.241, STEP, 0.043),
                    0.01,
                    if j == 0 { BRASS } else { ROSE },
                );
                b.rod(
                    -X * 0.602 + Y * 0.036 + Z * 0.019,
                    X * 0.602 + Y * 0.036 + Z * 0.019,
                    0.007,
                    RED,
                    6,
                );
                if j == 0 {
                    b.block(Z * 0.039, vec3(0.197, 0.04, 0.061), 0.019, INK);
                }
            });
        }
    })
    .animated(pose, vec![])
    .interactive(["Lift shutter", "Lower shutter"])
}
