//! A street popcorn wagon. Brass kettle and transparent case on a
//! timber trolley. The hinged service hatch carries its own pull.
use super::*;
const RED: Finish = Finish(0xcf3022, Mat::Enamel);
fn spoke(b: &mut Bench, p: Vec3, n: Vec3) {
    b.ring(p, n, 0.309, 0.039, INK);
    b.ring(p, n, 0.281, 0.031, RED);
    for j in 0..12 {
        b.rod(
            p,
            p + around(n, j as f32 * TAU / 12.) * 0.291,
            0.013,
            BRASS,
            7,
        );
    }
    b.disc(p, n, 0.071, 0.107, RED);
    b.pin(p + n * 0.064, n, 0.042, LIGHT);
}
fn kettle(b: &mut Bench) {
    let q = vec3(-0.084, 1.249, 0.);
    b.turn(
        q,
        Y,
        &[
            (0., -0.139),
            (0.148, -0.139),
            (0.189, -0.083),
            (0.203, 0.063),
            (0.184, 0.063),
            (0.151, -0.104),
            (0., -0.104),
        ],
        BRASS,
        23,
    );
    b.disc(q + Y * 0.071, Y, 0.213, 0.027, STEEL);
    b.ring(q + Y * 0.041, Y, 0.209, 0.013, AGED);
    b.rod(q + Y * 0.086, q + Y * 0.447, 0.027, STEEL, 9);
    for s in [-1., 1.] {
        let p = q + X * s * 0.194;
        b.rod(p, p + Y * 0.411, 0.013, IRON, 7);
        b.disc(p, X, 0.042, 0.059, IRON);
    }
    b.rod(q + X * 0.183, q + X * 0.714, 0.014, STEEL, 8);
    b.rod(q + X * 0.714, q + X * 0.714 - Y * 0.13, 0.019, BRASS, 7);
    b.rod(
        q + X * 0.698 - Y * 0.13,
        q + X * 0.836 - Y * 0.13,
        0.028,
        WALNUT,
        9,
    );
}

fn wagon(b: &mut Bench) {
    for s in [-1., 1.] {
        let n = Z * s;
        let p = vec3(-0.349, 0.346, s * 0.441);
        spoke(b, p, n);
        b.rod(p, p - n * 0.221, 0.038, STEEL, 7);
        b.block(
            n * 0.311 + vec3(0.48, 0.206, 0.),
            vec3(0.067, 0.391, 0.077),
            0.013,
            RED,
        );
        b.block(
            n * 0.311 + vec3(0.48, 0.027, 0.),
            vec3(0.103, 0.054, 0.099),
            0.021,
            IRON,
        );
        b.tube(
            &[
                vec3(0.568, 0.618, s * 0.313),
                vec3(0.774, 0.618, s * 0.313),
                vec3(1.04, 0.921, s * 0.313),
            ],
            0.029,
            BRASS,
            8,
        );
        b.rod(
            vec3(0.706, 0.619, s * 0.313),
            vec3(0.706, 0.746, s * 0.313),
            0.021,
            BRASS,
            6,
        );
    }
    b.rod(
        vec3(1.041, 0.918, -0.316),
        vec3(1.041, 0.918, 0.316),
        0.039,
        WALNUT,
        9,
    );
    b.block(Y * 0.526, vec3(1.181, 0.44, 0.741), 0.051, RED);
    b.block(Y * 0.338, vec3(1.223, 0.076, 0.798), 0.023, AGED);
    b.block(
        X * 0.092 + Y * 0.759,
        vec3(1.591, 0.106, 0.866),
        0.039,
        CREAM,
    );
    for s in [-1., 1.] {
        b.at(
            vec3(0.267, 0.536, s * 0.378),
            if s < 0. { ry(PI) } else { Quat::IDENTITY },
            |b| {
                b.block(O, vec3(0.481, 0.301, 0.051), 0.022, BRASS);
                b.block(Z * 0.024, vec3(0.432, 0.261, 0.041), 0.019, RED);
                b.star(Z * 0.057, 0.104, 5, CREAM);
            },
        );
        for d in [-1., 1.] {
            let p = vec3(0.527 * s, 1.202, 0.343 * d);
            b.block(p, vec3(0.059, 0.818, 0.059), 0.014, RED);
            b.rod(
                p + Z * 0.032 * d - Y * 0.391,
                p + Z * 0.032 * d + Y * 0.363,
                0.01,
                BRASS,
                6,
            );
        }
        pane(b, vec3(s * 0.529, 1.211, 0.), vec3(0.023, 0.799, 0.671));
        pane(b, vec3(0., 0.947, s * 0.334), vec3(1.019, 0.241, 0.022));
        b.block(
            vec3(0., 1.062, s * 0.353),
            vec3(1.061, 0.036, 0.043),
            0.013,
            BRASS,
        );
    }
    pane(b, vec3(0., 1.329, -0.336), vec3(1.024, 0.539, 0.024));
    kettle(b);
    let pin = vec3(0., 1.571, 0.369);
    b.hinge(pin, X, -1.344, |b| {
        pane(b, pin - Y * 0.238, vec3(1.008, 0.472, 0.021));
        for s in [-1., 1.] {
            b.rod(
                pin + s * X * 0.481,
                pin + s * X * 0.481 - Y * 0.479,
                0.017,
                AGED,
                6,
            );
        }
        b.rod(
            pin - X * 0.501 - Y * 0.479,
            pin + X * 0.501 - Y * 0.479,
            0.022,
            RED,
            7,
        );
        b.pin(pin - Y * 0.491 + Z * 0.021, Z, 0.056, BRASS);
    });
    b.block(
        Y * 0.841,
        vec3(0.965, 0.086, 0.579),
        0.039,
        Finish(0xffd78c, Mat::Pastry),
    );
    let mut rng = Rng::new(581371);
    for _ in 0..1181 {
        let x = rng.range(-0.47, 0.47);
        let z = rng.range(-0.295, 0.295);
        let h = 0.091 + 0.123 * (1. - x.abs() * 1.89) * (1. - z.abs() * 2.);
        let p = vec3(x, 0.84 + h * rng.range(0.07, 1.), z);
        let c = Finish(0xffca59, Mat::Pastry).mix(0xfff2c9, rng.range(0.29, 0.94));
        let r = rng.range(0.016, 0.034);
        b.ball(p, vec3(r, r * 0.856, r * 0.979), c, 5);
        b.ball(
            p + X * r * 0.54 + Y * r * 0.44,
            Vec3::splat(r * 0.743),
            c.tint(1.02),
            4,
        );
    }
    for j in 0..5_usize {
        let p = vec3(0.712, 0.816 + 0.032 * j as f32, 0.184);
        b.turn(
            p,
            Y,
            &[
                (0.073, 0.),
                (0.092, 0.155),
                (0.081, 0.155),
                (0.067, 0.048),
                (0., 0.048),
            ],
            if j % 2 == 0 { RED } else { CREAM },
            16,
        );
        if j == 4 {
            for i in 0..10 {
                let q = dir(i as f32 * TAU / 10.);
                b.rod(p + q * 0.073, p + Y * 0.151 + q * 0.092, 0.006, CREAM, 4);
            }
        }
        b.ring(p + Y * 0.153, Y, 0.091, 0.006, CREAM);
    }
    b.block(Y * 1.66, vec3(1.346, 0.194, 0.944), 0.044, RED);
    for s in [-1., 1.] {
        b.at(
            Y * 1.659 + Z * 0.476 * s,
            if s > 0. { Quat::IDENTITY } else { ry(PI) },
            |b| {
                b.label(O, "POPCORN", 0.123, CREAM);
                for d in [-1., 1.] {
                    b.star(X * d * 0.552, 0.066, 5, LIGHT);
                }
            },
        );
        b.block(
            Y * 1.763 + Z * 0.467 * s,
            vec3(1.349, 0.036, 0.046),
            0.018,
            BRASS,
        );
    }
    for i in 0..13 {
        let c = if i % 2 == 0 { RED } else { CREAM };
        b.surface(
            [2, 11],
            vec2(0.112, 1.),
            Y,
            |u, t| {
                let v = 2. * t - 1.;
                vec3(
                    (i as f32 + u - 6.5) * 0.108,
                    1.926 - 0.143 * v * v,
                    0.484 * v,
                )
            },
            |_, _| c,
        );
        bulb(
            b,
            vec3((i as f32 - 6.) * 0.104, 1.556, 0.458),
            0.025,
            GOLD_LAMP,
        );
    }
    for s in [-1., 1.] {
        b.ball(
            vec3(s * 0.682, 1.766, 0.),
            vec3(0.029, 0.154, 0.476),
            RED,
            19,
        );
    }
    b.rod(
        vec3(-0.718, 1.922, 0.),
        vec3(0.718, 1.922, 0.),
        0.024,
        BRASS,
        8,
    );
}
pub(super) fn model() -> Model {
    Bench::exhibit("Popcorn cart", 0.436, 0.166, wagon)
        .interactive(["Serve popcorn", "Close hatch"])
}
