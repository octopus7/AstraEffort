//! Round elixir bottle with an enamel collar and a hand-tied wax seal.
use super::*;
pub(super) const C: Vec3 = vec3(0., 0.112, 0.);
pub(super) const R: f32 = 0.092;
const VIAL: Finish = Finish(0x16c4a2, Mat::Potion);
const NAVY: Finish = Finish(0x163652, Mat::Enamel);
const RUBY: Finish = Finish(0xab2635, Mat::Enamel);
const CORK: Finish = Finish(0xb57643, Mat::Bark);

fn glass(b: &mut Bench) {
    let start = b.m.vertices.len();
    b.surface(
        [72, 38],
        vec2(TAU * R, 0.22),
        O,
        |u, v| {
            let a = u * TAU;
            let (y, r) = (v * 2.435 - 1.221).sin_cos();
            C + vec3(r * a.cos(), y, -r * a.sin()) * R
        },
        |_, _| VIAL,
    );
    b.turn(
        O,
        Y,
        &[
            (0.033, 0.197),
            (0.0274, 0.202),
            (0.0245, 0.209),
            (0.0245, 0.242),
            (0.027, 0.245),
            (0.032, 0.247),
            (0.034, 0.25),
            (0.034, 0.258),
            (0.032, 0.261),
            (0.026, 0.262),
            (0.021, 0.261),
            (0.019, 0.256),
            (0.019, 0.227),
        ],
        VIAL,
        48,
    );
    for v in &mut b.m.vertices[start..] {
        v.data = C.extend(R).to_array();
    }
}

fn base(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.059, 0.),
            (0.066, 0.004),
            (0.067, 0.009),
            (0.064, 0.013),
            (0.057, 0.016),
            (0.056, 0.021),
            (0.067, 0.036),
            (0.072, 0.047),
            (0.072, 0.054),
            (0.069, 0.055),
            (0.061, 0.047),
            (0., 0.012),
        ],
        BRASS,
        56,
    );
    b.turn(
        O,
        Y,
        &[
            (0.058, 0.021),
            (0.067, 0.033),
            (0.071, 0.041),
            (0.072, 0.047),
        ],
        NAVY,
        56,
    );
    b.ring(Y * 0.008, Y, 0.066, 0.0025, LIGHT);
    b.ring(Y * 0.02, Y, 0.057, 0.0027, AGED);
    for i in 0..24 {
        let q = ry(TAU * i as f32 / 24.);
        let p = q * Z * 0.068 + Y * 0.036;
        if i % 3 == 0 {
            b.at(p, q * rx(-0.413) * rz(PI * 0.25), |b| {
                b.block(O, vec3(0.009, 0.009, 0.003), 0.00094, BRASS)
            });
        } else {
            b.pin(p, q * Z, 0.0024, LIGHT);
        }
    }
    // Low, petal-shaped gallery follows the outside of the round flask.
    for i in 0..8 {
        b.at(C, ry(TAU * (i as f32 + 0.5) / 8.), |b| {
            let point = |u: f32, v: f32| {
                let angle = (u - 0.5) * 0.47 * (1. - v).powf(0.73);
                let (y, r) = (-0.733 + v * 0.389).sin_cos();
                vec3(r * angle.sin(), y, r * angle.cos()) * (R + 0.00143)
            };
            b.surface([8, 9], vec2(0.033, 0.04), Z, point, |_, _| BRASS);
            for s in [0., 1.] {
                let line = (0..=9).map(|j| point(s, j as f32 / 9.)).collect::<Vec<_>>();
                b.tube(&line, 0.00144, LIGHT, 6);
            }
            b.pin(
                point(0.5, 0.389),
                point(0.5, 0.389).normalize(),
                0.0044,
                NAVY,
            );
        });
    }
}

fn cap(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0.036, 0.1967),
            (0.0346, 0.202),
            (0.03, 0.208),
            (0.028, 0.221),
            (0.028, 0.241),
            (0.024, 0.241),
        ],
        BRASS,
        48,
    );
    b.disc(Y * 0.222, Y, 0.0293, 0.026, NAVY);
    for (h, r, c) in [
        (0.198, 0.036, LIGHT),
        (0.208, 0.0304, AGED),
        (0.238, 0.029, LIGHT),
    ] {
        b.ring(Y * h, Y, r, 0.0022, c);
    }
    for i in 0..3 {
        b.ring(Y * (0.218 + 0.005 * i as f32), Y, 0.0293, 0.0026, ROPE);
    }
    b.turn(
        O,
        Y,
        &[
            (0., 0.243),
            (0.019, 0.243),
            (0.021, 0.265),
            (0.023, 0.267),
            (0.024, 0.285),
            (0.022, 0.288),
            (0., 0.288),
        ],
        CORK,
        26,
    );
    b.disc(
        Y * 0.2882,
        Y,
        0.0221,
        0.0011,
        Finish(0xd19353, Mat::EndGrain),
    );
    let mut rng = Rng::new(81916);
    for _ in 0..52 {
        let a = TAU * rng.unit();
        let p = vec3(a.cos() * 0.0235, rng.range(0.269, 0.285), a.sin() * 0.0235);
        b.ball(
            p,
            vec3(0.001, 0.0015, 0.001) * rng.range(0.65, 1.31),
            WALNUT,
            5,
        );
    }
    b.ring(Y * 0.2895, Y, 0.016, 0.001, AGED);
    b.at(Y * 0.2894, rx(-FRAC_PI_2), |b| b.star(O, 0.011, 4, AGED));
}

fn charm(b: &mut Bench) {
    let pendant = vec3(0., 0.165, 0.082);
    for s in [-1., 1.] {
        let line = [
            (0.028, 0.225, 0.01),
            (0.024, 0.221, 0.025),
            (0.018, 0.206, 0.041),
            (0.011, 0.195, 0.057),
            (0.004, 0.182, 0.074),
        ]
        .map(|(x, y, z)| vec3(x * s, y, z));
        b.tube(&line, 0.0024, ROPE, 7);
    }
    b.ring(vec3(0., 0.182, 0.074), Z, 0.0064, 0.0017, BRASS);
    b.at(pendant, rx(-0.57), |b| {
        b.disc(O, Z, 0.022, 0.006, AGED);
        b.disc(0.003 * Z, Z, 0.019, 0.0048, RUBY);
        b.ring(0.0049 * Z, Z, 0.0187, 0.00131, LIGHT);
        b.star(Z * 0.0057, 0.0148, 6, BRASS);
        b.pin(Z * 0.0063, Z, 0.0046, LIGHT);
    });
}

pub(super) fn make(b: &mut Bench) {
    glass(b);
    base(b);
    cap(b);
    b.at(O, ry(-0.386), charm);
}
