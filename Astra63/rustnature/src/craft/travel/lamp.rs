//! Enamel hurricane lamp with a wire cage, knurled filler cap and bail.
use super::*;
const SHADE: Finish = Finish(0xa82820, Mat::Enamel);
const RED_EDGE: Finish = Finish(0x7b1c19, Mat::Enamel);
const STEEL: Finish = Finish(0x373239, Mat::Metal);
const LIGHTHOUSE: Finish = Finish(0xb7d5d4, Mat::LampGlass);
pub(super) const CENTER: Vec3 = vec3(0., 0.158, 0.);

fn reservoir(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.072, 0.),
            (0.079, 0.002),
            (0.081, 0.006),
            (0.081, 0.014),
            (0.076, 0.019),
            (0.076, 0.037),
            (0.074, 0.041),
            (0.071, 0.046),
            (0.059, 0.053),
            (0.044, 0.056),
            (0., 0.056),
        ],
        SHADE,
        48,
    );
    for (h, r, c) in [
        (0.007, 0.081, RED_EDGE),
        (0.018, 0.077, RED_EDGE),
        (0.036, 0.076, RED_EDGE),
        (0.055, 0.05, BRASS),
    ] {
        b.ring(Y * h, Y, r, 0.0027, c);
    }
    // The stamped brass plate sits on the vertical part of the reservoir.
    b.at(vec3(0., 0.027, 0.076), Quat::IDENTITY, |b| {
        b.block(O, vec3(0.047, 0.015, 0.0029), 0.0012, AGED);
        b.block(Z * 0.00161, vec3(0.032, 0.01, 0.0016), 0.00062, STEEL);
        for side in [-1., 1.] {
            b.pin(vec3(0.019 * side, 0., 0.00168), Z, 0.0016, LIGHT);
            b.rod(
                vec3(0.006 * side, 0., 0.00262),
                vec3(0.014 * side, 0., 0.00262),
                0.00057,
                BRASS,
                5,
            );
        }
        b.star(Z * 0.0028, 0.0049, 5, LIGHT);
    });
    b.at(vec3(0.046, 0.048, 0.045), ry(0.793) * rx(0.491), |b| {
        b.disc(O, Y, 0.0136, 0.015, RED_EDGE);
        b.disc(Y * 0.011, Y, 0.015, 0.012, AGED);
        b.disc(Y * 0.017, Y, 0.0127, 0.002, BRASS);
        for i in 0..20 {
            let p = ry(i as f32 * TAU / 20.) * Z * 0.0149;
            b.rod(p + Y * 0.006, p + Y * 0.016, 0.00105, BRASS, 5);
        }
    });
    b.turn(
        O,
        Y,
        &[
            (0.041, 0.056),
            (0.034, 0.063),
            (0.034, 0.067),
            (0.041, 0.069),
            (0.043, 0.077),
            (0., 0.077),
        ],
        STEEL,
        40,
    );
    b.disc(Y * 0.066, Y, 0.036, 0.0049, AGED);
    b.disc(Y * 0.08, Y, 0.046, 0.009, BRASS);
    b.disc(Y * 0.085, Y, 0.051, 0.006, RED_EDGE);
    let adjust = vec3(-0.015, 0.063, 0.031);
    b.rod(adjust, adjust + Z * 0.025, 0.0023, IRON, 7);
    b.disc(adjust + Z * 0.026, Z, 0.009, 0.0048, BRASS);
    b.pin(adjust + Z * 0.029, Z, 0.0032, AGED);
}

fn radius(t: f32) -> f32 {
    let lower = 1. - (1. - t * 4.).clamp(0., 1.).powi(3);
    0.043 + 0.012 * lower + 0.005 * (PI * t.sqrt()).sin() - 0.013 * t * t
}
fn globe(b: &mut Bench) {
    b.surface(
        [56, 28],
        vec2(0.363, 0.137),
        O,
        |u, v| {
            let a = u * TAU;
            let r = radius(v);
            vec3(r * a.cos(), 0.085 + 0.137 * v, -r * a.sin())
        },
        |_, _| LIGHTHOUSE,
    );
    for t in [0.013, 0.073, 0.891, 0.978] {
        b.ring(Y * (0.085 + t * 0.137), Y, radius(t), 0.00195, LIGHTHOUSE);
    }
    // Two continuous bent wires each pass over the glass once on the
    // front and once on the rear. The loops hook around the uprights.
    for side in [-1., 1.] {
        for slope in [-1., 1.] {
            let path = (0..=40)
                .map(|i| {
                    let t = i as f32 * 0.025;
                    let v = 0.114 + 0.659 * t;
                    let a = (2. * t - 1.) * 1.368;
                    let r = radius(v) + 0.0072 + slope * 0.00166;
                    vec3(slope * r * a.sin(), 0.085 + 0.137 * v, side * r * a.cos())
                })
                .collect::<Vec<_>>();
            b.tube(&path, 0.00186, STEEL, 6);
            for p in [path[0], path[40]] {
                b.rod(
                    p,
                    p.with_x(p.x.signum() * 0.087).with_z(0.),
                    0.002,
                    STEEL,
                    6,
                );
            }
        }
    }
    for side in [-1., 1.] {
        let hoop = [
            (0.059, 0.042),
            (0.071, 0.055),
            (0.08, 0.069),
            (0.085, 0.088),
            (0.087, 0.144),
            (0.083, 0.212),
            (0.08, 0.227),
            (0.074, 0.244),
            (0.066, 0.256),
            (0.052, 0.265),
            (0.032, 0.27),
        ]
        .map(|(x, y)| vec3(side * x, y, 0.));
        b.tube(&hoop, 0.0124, SHADE, 14);
        for (x, y) in [(0.0855, 0.094), (0.084, 0.196)] {
            b.disc(vec3(x * side, y, 0.), Y, 0.0138, 0.008, RED_EDGE);
        }
        let pivot = vec3(0.074 * side, 0.239, 0.);
        b.disc(pivot, X, 0.0157, 0.038, RED_EDGE);
        b.disc(pivot + X * side * 0.019, X, 0.011, 0.006, AGED);
        b.pin(pivot + X * side * 0.023, X * side, 0.0067, BRASS);
    }
}

fn hood(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.214),
            (0.055, 0.214),
            (0.058, 0.216),
            (0.059, 0.222),
            (0.048, 0.234),
            (0.042, 0.237),
            (0.04, 0.245),
            (0.04, 0.274),
            (0.034, 0.281),
            (0.026, 0.283),
            (0., 0.283),
        ],
        SHADE,
        48,
    );
    for (y, r, c) in [
        (0.218, 0.058, RED_EDGE),
        (0.23, 0.051, SHADE),
        (0.241, 0.043, BRASS),
        (0.272, 0.04, RED_EDGE),
        (0.282, 0.032, AGED),
    ] {
        b.ring(Y * y, Y, r, 0.0031, c);
    }
    for i in 0..14 {
        let q = ry(TAU * i as f32 / 14.);
        b.at(q * Z * 0.04 + Y * 0.256, q, |b| {
            b.block(O, vec3(0.009, 0.018, 0.003), 0.0013, RED_EDGE);
            b.block(Z * 0.0017, vec3(0.006, 0.014, 0.0008), 0.0003, DARK);
        });
    }
    b.disc(Y * 0.288, Y, 0.024, 0.014, STEEL);
    b.turn(
        O,
        Y,
        &[
            (0.024, 0.294),
            (0.045, 0.294),
            (0.045, 0.298),
            (0.037, 0.302),
            (0.018, 0.307),
            (0., 0.308),
        ],
        SHADE,
        48,
    );
    b.ring(Y * 0.296, Y, 0.044, 0.0025, RED_EDGE);
    b.disc(Y * 0.311, Y, 0.008, 0.009, AGED);
    b.ring(Y * 0.328, Z, 0.015, 0.0023, STEEL);
}

fn handle(b: &mut Bench) {
    let p = Y * 0.239;
    b.at(p, rx(-0.093), |b| {
        let mut path = vec![-X * 0.094, vec3(-0.104, 0.014, 0.), vec3(-0.106, 0.067, 0.)];
        for i in 0..=36 {
            let a = PI * (i as f32 / 36. - 0.5);
            path.push(vec3(a.sin() * 0.106, 0.099 + a.cos() * 0.088, 0.));
        }
        path.extend([vec3(0.106, 0.067, 0.), vec3(0.104, 0.014, 0.), X * 0.094]);
        b.tube(&path, 0.0036, IRON, 9);
        b.turn(
            Y * 0.183,
            X,
            &[
                (0.003, -0.045),
                (0.009, -0.045),
                (0.011, -0.04),
                (0.012, 0.),
                (0.011, 0.04),
                (0.009, 0.045),
                (0.003, 0.045),
            ],
            OAK,
            18,
        );
        for s in [-1., 1.] {
            b.disc(vec3(0.043 * s, 0.183, 0.), X, 0.0117, 0.0052, AGED);
        }
    });
}
pub(super) fn make(b: &mut Bench) {
    reservoir(b);
    globe(b);
    hood(b);
    handle(b);
}
