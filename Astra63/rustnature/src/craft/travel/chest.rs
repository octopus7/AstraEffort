//! A coopered lid on a pair of real hinges. All slats, bindings, fasteners
//! and the swing hasp are built in the same frame as the hinge axis.
use super::*;

const SEAM: f32 = 0.531;
const HINGE: Vec3 = vec3(0., SEAM, -0.342);

pub(super) fn make(b: &mut Bench) {
    let mut rng = Rng::new(32174);
    b.block(
        vec3(0., 0.064, 0.),
        vec3(1.052, 0.076, 0.669),
        0.017,
        WALNUT,
    );
    b.block(vec3(0., 0.105, 0.), vec3(1.028, 0.029, 0.663), 0.007, AGED);
    // Full interior, built of the same boards that are visible on the outside.
    for side in [-1., 1.] {
        for i in 0..4 {
            let y = 0.154 + 0.096 * i as f32;
            b.block(
                vec3(0., y, 0.295 * side),
                vec3(0.996, 0.096, 0.046),
                0.004,
                TEAL.tint(rng.range(0.84, 1.16)),
            );
            b.block(
                vec3(0.475 * side, y, 0.),
                vec3(0.047, 0.096, 0.55),
                0.005,
                TEAL.tint(rng.range(0.85, 1.01)),
            );
        }
        b.block(
            vec3(0., 0.505, side * 0.292),
            vec3(1.027, 0.046, 0.066),
            0.006,
            WALNUT,
        );
        b.block(
            vec3(side * 0.48, 0.505, 0.),
            vec3(0.062, 0.046, 0.532),
            0.006,
            WALNUT,
        );
        for sign in [-1., 1.] {
            let x = sign * 0.487;
            let z = side * 0.305;
            b.block(vec3(x, 0.286, z), vec3(0.052, 0.431, 0.049), 0.006, AGED);
            b.block(
                vec3(x * 0.973, 0.044, z * 0.932),
                vec3(0.128, 0.088, 0.129),
                0.016,
                BRASS,
            );
            for y in [0.137, 0.44] {
                b.block(vec3(x, y, z), vec3(0.082, 0.083, 0.075), 0.009, BRASS);
                b.pin(vec3(x, y, 0.343 * side), Z * side, 0.012, AGED);
                b.pin(vec3(0.529 * sign, y, z), X * sign, 0.012, AGED);
            }
            let x = 0.329 * sign;
            b.block(
                vec3(x, 0.294, 0.322 * side),
                vec3(0.104, 0.449, 0.018),
                0.005,
                EDGE,
            );
            b.block(
                vec3(x, 0.299, 0.333 * side),
                vec3(0.078, 0.438, 0.017),
                0.005,
                BRASS,
            );
            for i in 0..4 {
                let y = 0.136 + i as f32 * 0.113;
                b.pin(vec3(x, y, 0.341 * side), Z * side, 0.013, AGED);
            }
            if side < 0. {
                let p = HINGE + X * x;
                b.rod(p - X * 0.068, p + X * 0.068, 0.025, AGED, 16);
                for x in [-0.047, 0.047] {
                    b.disc(p + X * x, X, 0.031, 0.032, BRASS);
                }
            }
        }
        b.at(vec3(0.501 * side, 0.328, 0.), ry(side * FRAC_PI_2), handle);
        for y in [0.09, 0.496] {
            b.block(
                vec3(0., y, 0.33 * side),
                vec3(1.054, 0.024, 0.022),
                0.004,
                LIGHT,
            );
            b.block(
                vec3(0.513 * side, y, 0.),
                vec3(0.024, 0.024, 0.645),
                0.005,
                LIGHT,
            );
        }
    }
    b.at(vec3(0., 0.328, 0.319), Quat::IDENTITY, escutcheon);
    cargo(b, &mut rng);
    b.hinge(HINGE, X, -1.695, |b| lid(b, &mut rng));
}

fn handle(b: &mut Bench) {
    b.block(O, vec3(0.315, 0.086, 0.022), 0.01, EDGE);
    for s in [-1., 1.] {
        b.disc(vec3(0.128 * s, 0., 0.017), Z, 0.043, 0.021, BRASS);
        b.rod(
            vec3(s * 0.128, 0., 0.024),
            vec3(s * 0.128, 0., 0.067),
            0.0157,
            AGED,
            12,
        );
        b.pin(vec3(s * 0.128, 0., 0.069), Z, 0.022, BRASS);
    }
    let bail = (0..=20)
        .map(|i| {
            let a = i as f32 * PI / 20.;
            vec3(
                0.128 * a.cos(),
                -0.115 * a.sin().powi(2),
                0.049 + 0.016 * a.sin(),
            )
        })
        .collect::<Vec<_>>();
    b.tube(&bail, 0.014, BRASS, 10);
    b.tube(&bail[7..=13], 0.021, LEATHER, 12);
}

fn escutcheon(b: &mut Bench) {
    let contour = [
        (-0.079, 0.069),
        (-0.056, 0.098),
        (0.056, 0.098),
        (0.079, 0.069),
        (0.076, -0.033),
        (0., -0.103),
        (-0.076, -0.033),
    ]
    .map(|(x, y)| vec2(x, y));
    b.plate(Z * 0.009, &contour.map(|p| p * 1.15), 0.023, 0.005, EDGE);
    b.plate(Z * 0.031, &contour, 0.025, 0.004, BRASS);
    for side in [-1., 1.] {
        for y in [-0.026, 0.062] {
            b.pin(vec3(0.053 * side, y, 0.044), Z, 0.008, AGED);
        }
    }
    b.disc(vec3(0., 0.004, 0.047), Z, 0.039, 0.011, AGED);
    b.disc(vec3(0., 0.011, 0.054), Z, 0.018, 0.004, DARK);
    let slot = [
        vec2(-0.009, 0.006),
        vec2(0.009, 0.006),
        vec2(0.015, -0.023),
        vec2(-0.015, -0.023),
    ];
    b.plate(vec3(0., -0.008, 0.054), &slot, 0.003, 0.0006, DARK);
}

/// An arc from the front to the back of the half cylinder.
fn arch(b: &mut Bench, x: f32, width: f32, r: f32, inner: f32, c: Finish) {
    let at = |a: f32| vec3(x, SEAM + r * a.sin(), r * a.cos());
    let path = (0..=32)
        .map(|i| at(PI * i as f32 / 32.))
        .collect::<Vec<_>>();
    b.band(&path, X, width, (r - inner) * 2., c);
}

fn lid(b: &mut Bench, rng: &mut Rng) {
    let n = 15;
    for i in 0..n {
        let arc = PI / n as f32;
        let a = (i as f32 + 0.5) * arc;
        let pos = vec3(0., SEAM + 0.302 * a.sin(), 0.302 * a.cos());
        b.at(pos, rx(-a), |s| {
            let color = TEAL.tint(rng.range(0.81, 1.23));
            s.block(O, vec3(0.96, 0.067, 0.054), 0.004, color);
        });
    }
    for side in [-1., 1.] {
        let x = side * 0.475;
        b.at(vec3(x, SEAM + 0.111, 0.), ry(side * FRAC_PI_2), |s| {
            let shape = (0..=30)
                .map(|i| {
                    let angle = PI * i as f32 / 30.;
                    vec2(angle.cos() * 0.323, angle.sin() * 0.323 - 0.111)
                })
                .collect::<Vec<_>>();
            s.plate(O, &shape, 0.046, 0.006, TEAL);
            s.disc(vec3(0., 0.024, 0.028), Z, 0.078, 0.014, AGED);
            s.disc(vec3(0., 0.024, 0.036), Z, 0.062, 0.007, TEAL);
            s.star(vec3(0., 0.024, 0.042), 0.053, 8, LIGHT);
            s.pin(vec3(0., 0.024, 0.049), Z, 0.014, BRASS);
        });
        arch(b, x, 0.065, 0.33, 0.317, AGED);
        arch(b, x, 0.049, 0.343, 0.338, BRASS);
        let x = 0.329 * side;
        arch(b, x, 0.105, 0.333, 0.323, EDGE);
        arch(b, x, 0.079, 0.345, 0.339, BRASS);
        for i in 0..9 {
            let a = 0.113 + i as f32 * (PI - 0.226) / 8.;
            let d = vec3(0., a.sin(), a.cos());
            b.pin(vec3(x, SEAM, 0.) + d * 0.352, d, 0.013, AGED);
        }
        b.block(
            vec3(0., SEAM + 0.012, side * 0.322),
            vec3(1.043, 0.026, 0.046),
            0.006,
            BRASS,
        );
        b.block(
            vec3(0.486 * side, SEAM + 0.012, 0.),
            vec3(0.056, 0.026, 0.651),
            0.006,
            BRASS,
        );
    }
    b.block(
        vec3(0., SEAM + 0.051, 0.335),
        vec3(0.127, 0.087, 0.032),
        0.008,
        AGED,
    );
    b.block(
        vec3(0., SEAM - 0.015, 0.351),
        vec3(0.074, 0.166, 0.021),
        0.006,
        BRASS,
    );
    b.rod(
        vec3(-0.073, SEAM + 0.033, 0.358),
        vec3(0.073, SEAM + 0.033, 0.358),
        0.016,
        BRASS,
        16,
    );
    for side in [-1., 1.] {
        b.pin(vec3(0.041 * side, SEAM + 0.077, 0.351), Z, 0.009, LIGHT);
    }
    b.disc(vec3(0., SEAM - 0.075, 0.358), Z, 0.033, 0.019, AGED);
    b.pin(vec3(0., SEAM - 0.075, 0.365), Z, 0.015, LIGHT);
}

fn cargo(b: &mut Bench, rng: &mut Rng) {
    // Burgundy lining and a shallow irregular bed under the stacked coins.
    let velvet = Finish(0x7b203c, Mat::Canvas);
    b.block(
        vec3(0., 0.238, 0.),
        vec3(0.901, 0.259, 0.539),
        0.031,
        velvet,
    );
    for s in [-1., 1.] {
        b.block(
            vec3(0., 0.398, s * 0.267),
            vec3(0.904, 0.164, 0.014),
            0.005,
            velvet,
        );
        b.block(
            vec3(0.447 * s, 0.398, 0.),
            vec3(0.014, 0.161, 0.521),
            0.005,
            velvet,
        );
    }
    let gold = Finish(0xffb42b, Mat::Brass);
    for i in -4..=4 {
        for j in -2..=2 {
            let jitter = vec3(rng.range(-0.009, 0.009), 0., rng.range(-0.009, 0.009));
            let center = vec3(i as f32 * 0.096, 0.372, j as f32 * 0.099) + jitter;
            let r = rng.range(0.041, 0.051);
            let n = rng.range(2., 9.) as usize;
            let tilt =
                (Y + X * rng.range(-0.131, 0.131) + Z * rng.range(-0.178, 0.124)).normalize();
            for h in 0..n {
                let at = center + tilt * (h as f32 * 0.012);
                b.turn(
                    at,
                    tilt,
                    &[
                        (0., -0.005),
                        (r, -0.005),
                        (r, 0.004),
                        (r * 0.84, 0.007),
                        (0., 0.007),
                    ],
                    gold.tint(rng.range(0.78, 1.10)),
                    12,
                );
            }
            let top = center + tilt * ((n - 1) as f32 * 0.012 + 0.008);
            b.at(top, Quat::from_rotation_arc(Z, tilt), |s| {
                s.star(O, r * 0.67, 5, LIGHT)
            });
        }
    }
    // Facets share no normals, so a small view change switches the cut faces.
    for (x, z, r, c) in [
        (-0.24, 0.068, 0.092, 0x18bb96),
        (0.198, -0.068, 0.077, 0x255fb2),
        (0.043, 0.136, 0.064, 0xe42e52),
    ] {
        let gem = Finish(c, Mat::Enamel);
        b.at(vec3(x, 0.466, z), rx(0.19) * rz(r * 3.3), |s| {
            for j in 0..8 {
                let p = |k: usize, dist: f32, h: f32| {
                    around(Y, k as f32 * TAU / 8.) * (dist * r) + Y * h * r
                };
                let a = p(j, 1., 0.);
                let d = p(j + 1, 1., 0.);
                let l = p(j, 0.56, 0.66);
                let u = p(j + 1, 0.56, 0.66);
                let col = gem.tint(rng.range(0.7, 1.23)).color();
                s.m.face(a, d, -Y * r * 0.94, col, gem.1);
                s.m.quad(a, l, u, d, col, gem.1);
                s.m.face(Y * r * 0.69, l, u, gem.color() * 1.08, gem.1);
            }
        });
    }
}
