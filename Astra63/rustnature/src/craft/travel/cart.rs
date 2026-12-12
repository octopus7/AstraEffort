//! Two-wheeled market handcart with an independently hinged tailgate.
use super::*;

const PAINT: Finish = Finish(0x9e3923, Mat::Wood);
const LARCH: Finish = Finish(0xcc8b4f, Mat::Wood);
const HUB: Vec3 = vec3(0., 0.485, -0.116);
const GATE: Vec3 = vec3(0., 0.676, 0.68);

pub(super) fn make(b: &mut Bench) {
    let mut rng = Rng::new(9753);
    b.rod(HUB - X * 0.779, HUB + X * 0.779, 0.048, IRON, 18);
    for s in [-1., 1.] {
        // The hubs project past the rim. The dust caps stay on the outside.
        b.at(HUB + X * (s * 0.646), ry(s * FRAC_PI_2), wheel);
        b.block(
            HUB + X * (0.337 * s),
            vec3(0.123, 0.136, 0.183),
            0.012,
            WALNUT,
        );
        let x = 0.34 * s;
        b.rail(
            vec3(x, 0.55, -0.79),
            vec3(x * 0.93, 0.572, 1.671),
            0.078,
            0.092,
            0.011,
            OAK,
        );
        for z in [-0.681, -0.145, 0.583, 1.474] {
            b.block(
                vec3(x * (1. - (z + 0.79) * 0.027), 0.560, z),
                vec3(0.091, 0.114, 0.049),
                0.007,
                IRON,
            );
        }
        b.rod(
            vec3(x * 0.93, 0.572, 1.66),
            vec3(x * 0.93, 0.572, 2.044),
            0.045,
            LEATHER,
            12,
        );
        b.disc(vec3(x * 0.93, 0.572, 1.661), Z, 0.062, 0.056, AGED);
        for j in 0..10 {
            let a = vec3(x * 0.93, 0.572, 1.804 + j as f32 * 0.025);
            b.disc(
                a,
                Z,
                0.05,
                0.022,
                if j == 0 || j == 9 {
                    AGED
                } else {
                    LEATHER.tint(0.83 + j as f32 * 0.021)
                },
            );
        }
        let a = vec3(s * 0.34, 0.55, 0.532);
        let foot = vec3(s * 0.375, 0.044, 0.701);
        b.rail(foot, a, 0.082, 0.077, 0.007, PAINT);
        b.rail(
            foot + Y * 0.081,
            vec3(x, 0.543, 0.924),
            0.039,
            0.046,
            0.006,
            OAK,
        );
        b.block(foot, vec3(0.098, 0.088, 0.107), 0.009, IRON);
        b.pin(foot + X * s * 0.049, X * s, 0.014, BRASS);
    }
    for z in [-0.728, -0.159, 0.58] {
        b.block(vec3(0., 0.546, z), vec3(1.072, 0.092, 0.101), 0.011, WALNUT);
    }
    for i in -4..=4 {
        b.block(
            vec3(i as f32 * 0.104, 0.612, -0.062),
            vec3(0.102, 0.054, 1.487),
            0.006,
            LARCH.tint(rng.range(0.76, 1.14)),
        );
    }
    for s in [-1., 1.] {
        for j in 0..3 {
            let y = 0.699 + 0.156 * j as f32;
            let center = vec3(s * (0.456 + (y - 0.65) * 0.142), y, -0.076);
            let color = if j == 1 { OAK } else { PAINT };
            b.at(center, rz(-s * 0.143), |b| {
                b.block(
                    O,
                    vec3(0.053, 0.132, 1.517),
                    0.008,
                    color.tint(rng.range(0.86, 1.11)),
                );
                // Chips expose pale end grain where the planks get scuffed.
                for _ in 0..8 {
                    let p = vec3(s * 0.0267, rng.range(-0.051, 0.051), rng.range(-0.63, 0.62));
                    let width = rng.range(0.031, 0.143);
                    b.m.face(
                        p,
                        p + Z * width,
                        p + Z * width * 0.32 + Y * 0.008,
                        LARCH.color() * 0.9,
                        Mat::Wood,
                    );
                }
            });
        }
        for z in [-0.761, -0.127, 0.61] {
            b.at(vec3(s * 0.546, 0.813, z), rz(-0.143 * s), |b| {
                b.block(O, vec3(0.077, 0.636, 0.085), 0.01, LARCH);
                b.block(Y * 0.286, vec3(0.087, 0.076, 0.099), 0.008, IRON);
                b.block(-Y * 0.265, vec3(0.087, 0.099, 0.096), 0.008, IRON);
                for h in [-0.263, -0.114, 0.04, 0.195] {
                    b.pin(
                        vec3(0.041 * s, h, 0.),
                        X * s,
                        0.015,
                        if h < -0.2 { AGED } else { IRON },
                    );
                }
            });
        }
        // Repeated turns around the rail secure the small coil of hemp.
        for j in 0..5 {
            let z = 0.244 + j as f32 * 0.023;
            let x = s * 0.506;
            let path = [
                (-0.044, -0.061),
                (-0.04, 0.062),
                (-0.03, 0.079),
                (0.021, 0.079),
                (0.036, 0.058),
                (0.023, -0.063),
                (0.014, -0.078),
                (-0.026, -0.078),
                (-0.044, -0.061),
            ]
            .map(|(a, h)| vec3(x + s * a, 1.012 + h, z));
            b.tube(&path, 0.0124, ROPE.tint(1. - 0.03 * j as f32), 7);
        }
        for j in 0..4 {
            b.ring(
                vec3(s * (0.542 + 0.013 * j as f32), 0.913, 0.286),
                X,
                0.124 - 0.008 * j as f32,
                0.011,
                ROPE,
            );
        }
        b.disc(GATE + X * s * 0.321, X, 0.032, 0.138, IRON);
    }
    for j in 0..3 {
        b.block(
            vec3(0., 0.699 + 0.156 * j as f32, -0.776),
            vec3(0.89 + 0.032 * j as f32, 0.13, 0.05),
            0.007,
            if j == 1 { OAK } else { PAINT },
        );
    }
    b.hinge(GATE, X, 1.535, |b| {
        for i in 0..3 {
            b.block(
                GATE + Y * (0.056 + 0.154 * i as f32),
                vec3(0.851 + 0.043 * i as f32, 0.133, 0.049),
                0.008,
                if i == 1 { LARCH.tint(0.87) } else { PAINT },
            );
        }
        for s in [-1., 1.] {
            b.at(GATE + vec3(s * 0.319, 0., 0.038), rz(-s * 0.082), |b| {
                b.block(Y * 0.21, vec3(0.074, 0.437, 0.024), 0.006, IRON);
                for i in 0..3 {
                    b.pin(vec3(0., i as f32 * 0.151 + 0.061, 0.013), Z, 0.014, BRASS);
                }
            });
        }
    });
    // Folded canvas resting on the deck behind the tailgate.
    for i in 0..3 {
        b.at(
            vec3(-0.109, 0.691 + 0.099 * i as f32, -0.395),
            ry(0.033 * i as f32),
            |b| {
                b.block(
                    O,
                    vec3(0.596, 0.106, 0.537),
                    0.038,
                    if i == 1 { IVORY } else { PINE },
                );
            },
        );
    }
    for x in [-0.291, 0.079] {
        b.band(
            &[
                vec3(x, 0.63, -0.671),
                vec3(x, 0.916, -0.671),
                vec3(x, 0.946, -0.641),
                vec3(x, 0.946, -0.156),
                vec3(x, 0.918, -0.125),
                vec3(x, 0.638, -0.125),
            ],
            X,
            0.054,
            0.012,
            LEATHER,
        );
    }
}

fn wheel(b: &mut Bench) {
    let tire = [
        (0.447, -0.041),
        (0.472, -0.041),
        (0.485, -0.03),
        (0.485, 0.031),
        (0.472, 0.041),
        (0.446, 0.041),
        (0.446, -0.041),
    ];
    b.turn(O, Z, &tire, IRON, 56);
    for i in 0..12 {
        let a = TAU * i as f32 / 12.;
        b.at(O, rz(a), |s| {
            let col = if i % 2 == 0 { LARCH } else { OAK };
            // Twelve individual felloes. Gaps remain on the inside edge.
            let path = (0..=6)
                .map(|k| {
                    let angle = PI / 6. * (k as f32 / 6. - 0.5) * 0.993;
                    vec3(angle.cos(), angle.sin(), 0.) * 0.426
                })
                .collect::<Vec<_>>();
            s.band(&path, Z, 0.092, 0.063, col);
            s.rail(X * 0.071, X * 0.421, 0.051, 0.045, 0.009, OAK);
            s.block(X * 0.372, vec3(0.049, 0.062, 0.054), 0.006, PAINT);
            s.pin(X * 0.428 + Z * 0.047, Z, 0.014, IRON);
        });
    }
    b.turn(
        O,
        Z,
        &[
            (0., -0.091),
            (0.094, -0.091),
            (0.113, -0.064),
            (0.113, 0.068),
            (0.093, 0.095),
            (0., 0.095),
        ],
        WALNUT,
        24,
    );
    for z in [-0.061, 0.059] {
        b.disc(Z * z, Z, 0.119, 0.029, IRON);
    }
    b.disc(Z * 0.103, Z, 0.091, 0.043, AGED);
    b.disc(Z * 0.126, Z, 0.071, 0.012, BRASS);
    b.pin(Z * 0.134, Z, 0.048, IRON);
}
