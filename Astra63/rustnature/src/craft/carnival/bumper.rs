//! Rounded bumper car with a continuous rubber belt and a padded cockpit.
use super::*;
const PURPLE: Finish = Finish(0x7644b9, Mat::Enamel);
const SEAT: Finish = Finish(0x482951, Mat::Leather);
const RUBBER: Finish = Finish(0x221e2d, Mat::Leather);
const PINK: Finish = Finish(0xfc719c, Mat::Enamel);
fn belt(b: &mut Bench, p: Vec3, w: f32, d: f32, r: f32, c: Finish) {
    let path = (0..=84)
        .map(|i| {
            let q = dir((i % 84) as f32 * TAU / 84.);
            let round = |x: f32| x.signum() * x.abs().powf(0.751);
            p + vec3(w * round(q.x), 0., d * round(q.z))
        })
        .collect::<Vec<_>>();
    b.tube(&path, r, c, 12);
}
fn seat(b: &mut Bench) {
    b.block(
        vec3(0., 0.369, -0.199),
        vec3(0.819, 0.181, 0.831),
        0.086,
        SEAT,
    );
    b.at(vec3(0., 0.624, -0.546), rx(-0.217), |b| {
        b.block(O, vec3(0.872, 0.569, 0.24), 0.119, SEAT);
        for k in -3..=3 {
            let x = k as f32 * 0.094;
            b.block(
                vec3(x, 0.014, 0.113),
                vec3(0.093, 0.472, 0.068),
                0.034,
                Finish(0xca4e85, Mat::Leather),
            );
        }
        b.block(-Z * 0.056, vec3(0.934, 0.613, 0.193), 0.096, PURPLE);
        b.block(Y * 0.273, vec3(0.839, 0.061, 0.183), 0.029, PINK);
    });
    b.rod(
        vec3(0., 0.456, 0.498),
        vec3(0., 0.728, 0.217),
        0.041,
        STEEL,
        10,
    );
    b.at(vec3(0., 0.719, 0.237), rx(0.647), |b| {
        b.ring(O, Z, 0.177, 0.023, SEAT);
        for k in 0..3 {
            let d = circle(k as f32 * TAU / 3. + 0.397);
            b.rod(O, d * 0.177, 0.011, STEEL, 7);
        }
        b.disc(O, Z, 0.052, 0.081, BRASS);
        b.disc(-Z * 0.042, Z, 0.04, 0.027, ROSE);
    });
}
fn nose(b: &mut Bench) {
    b.block(
        vec3(0., 0.449, 0.606),
        vec3(0.997, 0.491, 0.728),
        0.241,
        PURPLE,
    );
    b.block(
        vec3(0., 0.603, 0.461),
        vec3(0.931, 0.232, 0.329),
        0.116,
        PINK,
    );
    for s in [-1., 1.] {
        b.block(
            vec3(0.463 * s, 0.424, -0.059),
            vec3(0.209, 0.247, 1.311),
            0.103,
            PURPLE,
        );
        b.block(
            vec3(0.467 * s, 0.515, -0.039),
            vec3(0.201, 0.083, 1.198),
            0.039,
            PINK,
        );
        b.block(
            vec3(0.471 * s, 0.449, 0.465),
            vec3(0.171, 0.364, 0.607),
            0.081,
            PURPLE,
        );
        b.at(
            vec3(s * 0.332, 0.541, 0.936),
            ry(s * 0.242) * rx(-0.163),
            |b| {
                b.disc(O, Z, 0.124, 0.094, INK);
                b.ring(Z * 0.039, Z, 0.109, 0.018, LIGHT);
                b.ball(Z * 0.051, vec3(0.097, 0.097, 0.051), ICE, 12);
            },
        );
        b.at(vec3(s * 0.56, 0.47, 0.412), ry(FRAC_PI_2 * s), |b| {
            b.disc(O, Z, 0.143, 0.029, CREAM);
            b.label(Z * 0.018, "07", 0.097, INK);
        });
        b.disc(vec3(0.303 * s, 0.466, -0.933), Z, 0.076, 0.103, STEEL);
        b.disc(vec3(0.303 * s, 0.466, -0.991), Z, 0.062, 0.033, BERRY);
    }
    b.at(vec3(0., 0.698, 0.675), rx(-FRAC_PI_2), |b| {
        b.disc(O, Z, 0.117, 0.023, INK);
        b.star(Z * 0.015, 0.093, 5, YELLOW);
    });
    for j in -2..=2 {
        b.block(
            vec3(0., 0.492 + j as f32 * 0.036, 0.967),
            vec3(0.273 - (j as f32).abs() * 0.033, 0.021, 0.037),
            0.01,
            STEEL,
        );
    }
}
pub(super) fn model() -> Model {
    Bench::exhibit("Bumper car", 0.927, 0.391, |b| {
        b.block(Y * 0.176, vec3(0.969, 0.239, 1.59), 0.119, INK);
        b.block(Y * 0.291, vec3(0.943, 0.156, 1.426), 0.073, PURPLE);
        for z in [-0.581, 0.581] {
            for s in [-1., 1.] {
                b.disc(vec3(s * 0.298, 0.154, z), X, 0.154, 0.231, RUBBER);
            }
        }
        belt(b, Y * 0.209, 0.556, 0.972, 0.141, RUBBER);
        belt(b, Y * 0.233, 0.696, 1.109, 0.013, PINK);
        belt(b, Y * 0.337, 0.534, 0.953, 0.035, STEEL);
        b.block(
            vec3(0., 0.431, -0.691),
            vec3(1.02, 0.391, 0.556),
            0.192,
            PURPLE,
        );
        nose(b);
        seat(b);
        let p = vec3(0., 0.594, -0.837);
        b.rod(p, p + Y * 1.113, 0.021, STEEL, 11);
        b.disc(p + Y * 0.022, Y, 0.047, 0.129, BRASS);
        b.ball(p + Y * 1.139, Vec3::splat(0.081), BERRY, 11);
        b.surface(
            [14, 5],
            vec2(0.311, 0.204),
            Z,
            |u, v| {
                p + vec3(
                    0.364 * u,
                    1.054 - 0.083 * u - 0.199 * v * (1. - 0.886 * u),
                    0.043 * (u * TAU).sin() - 0.263 * u,
                )
            },
            |_, _| Finish(0xee4269, Mat::Canvas),
        );
    })
    .interactive(["Lights off", "Lights on"])
    .lit(vec3(0., 0.557, 1.216), 1.226, vec3(0.466, 1.028, 1.473), 0.)
}
