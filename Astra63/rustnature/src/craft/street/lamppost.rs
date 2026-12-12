//! Spun castings, a rolled bracket, hanging lantern and a two-sided blade.
use super::*;
const PATINA: Finish = Finish(0x2e6967, Mat::Metal);
const COPPER: Finish = Finish(0xbc6834, Mat::Brass);
const PIVOT: Vec3 = vec3(1.074, 3.073, 0.);
pub(super) const LAMP: Vec3 = vec3(1.074, 2.51, 0.);
pub(super) fn pose(time: f32, _: f32, out: &mut Vec<Mat4>) {
    let tilt = rz(0.063 * (1.954 * time).sin() + 0.028 * (3.49 * time).cos())
        * rx(0.047 * (2.307 * time).sin());
    out.push(Mat4::from_rotation_translation(tilt, PIVOT - tilt * PIVOT));
}

fn base(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.216, 0.),
            (0.232, 0.019),
            (0.232, 0.059),
            (0.204, 0.083),
            (0.154, 0.085),
            (0.146, 0.138),
            (0.178, 0.169),
            (0.176, 0.207),
            (0.134, 0.256),
            (0.109, 0.697),
            (0.128, 0.731),
            (0.135, 0.782),
            (0.106, 0.828),
            (0.067, 0.91),
            (0.056, 2.967),
            (0.085, 3.008),
            (0.083, 3.039),
            (0.064, 3.07),
            (0.061, 3.377),
            (0., 3.377),
        ],
        CAST,
        32,
    );
    for j in 0..16 {
        let d = around(Y, j as f32 * TAU / 16.);
        b.rod(
            d * 0.133 + Y * 0.247,
            d * 0.107 + Y * 0.697,
            0.014,
            PATINA,
            8,
        );
        b.ball(d * 0.139 + Y * 0.238, vec3(0.015, 0.046, 0.015), PATINA, 10);
        if j % 2 == 0 {
            b.pin(Y * 0.083 + 0.184 * d, Y, 0.019, COPPER);
        }
    }
    for (h, r) in [
        (0.132, 0.149),
        (0.201, 0.171),
        (0.73, 0.129),
        (0.847, 0.098),
        (1.032, 0.072),
        (2.024, 0.073),
        (2.38, 0.073),
        (2.996, 0.081),
        (3.35, 0.079),
    ] {
        b.disc(Y * h, Y, r, 0.033, PATINA);
        b.ring(Y * h, Y, r, 0.0087, BRASS);
    }
    b.ball(Y * 3.432, vec3(0.079, 0.09, 0.079), BRASS, 18);
    b.disc(Y * 3.498, Y, 0.063, 0.022, PATINA);
    b.turn(
        Y * 3.505,
        Y,
        &[(0.041, 0.), (0.012, 0.101), (0., 0.116)],
        BRASS,
        12,
    );
}

fn bracket(b: &mut Bench) {
    let arc: Vec<_> = (0..=48)
        .map(|i| {
            let t = i as f32 / 48.;
            let a = t * PI * 0.5;
            vec3(PIVOT.x * a.sin(), PIVOT.y + 0.317 * a.cos(), 0.)
        })
        .collect();
    b.band(&arc, Z, 0.061, 0.054, CAST);
    for s in [-1., 1.] {
        let edge: Vec<_> = arc.iter().map(|q| *q + Z * (s * 0.031)).collect();
        b.tube(&edge, 0.0082, BRASS, 7);
    }
    b.rod(Y * 3.112, vec3(1.079, 3.112, 0.), 0.022, PATINA, 12);
    b.ring(PIVOT, Z, 0.056, 0.011, BRASS);
    b.ring(vec3(0.137, 3.241, 0.), Z, 0.119, 0.016, PATINA);
    b.ring(vec3(0.387, 3.23, 0.), Z, 0.105, 0.016, PATINA);
    b.ring(vec3(0.598, 3.212, 0.), Z, 0.085, 0.015, PATINA);
    let curl: Vec<_> = (0..=62)
        .map(|i| {
            let t = i as f32 / 62.;
            let a = PI - t * TAU * 1.187;
            let r = 0.36 - 0.296 * t;
            vec3(0.389 + r * a.cos(), 2.817 + r * a.sin(), 0.)
        })
        .collect();
    b.band(&curl, Z, 0.043, 0.034, CAST);
    b.ball(*curl.last().unwrap(), Vec3::splat(0.041), BRASS, 14);
    let stem: Vec<_> = (0..=24)
        .map(|i| {
            let t = i as f32 / 24.;
            vec3(0.069 + 0.7 * t, 2.39 + 0.725 * (t * (2. - t)), 0.)
        })
        .collect();
    b.tube(&stem, 0.023, PATINA, 10);
    let sign = vec3(-0.432, 2.196, 0.);
    b.block(sign, vec3(0.814, 0.243, 0.061), 0.027, CAST);
    for s in [-1., 1.] {
        b.at(sign, ry(if s < 0. { PI } else { 0. }), |b| {
            b.block(Z * 0.029, vec3(0.771, 0.206, 0.021), 0.01, MILK);
            b.block(Z * 0.038, vec3(0.742, 0.178, 0.014), 0.006, PORT);
            b.label(Z * 0.046, "OAK AVE", 0.082, MILK);
        })
    }
    for y in [2.104, 2.297] {
        b.disc(Y * y, Y, 0.081, 0.048, COPPER);
    }
}

fn lantern(b: &mut Bench) {
    b.ring(Y * 0.489, X, 0.059, 0.011, COPPER);
    b.turn(
        O,
        Y,
        &[
            (0.062, 0.202),
            (0.285, 0.222),
            (0.307, 0.244),
            (0.307, 0.263),
            (0.258, 0.278),
            (0.109, 0.373),
            (0.096, 0.421),
            (0.057, 0.457),
            (0., 0.457),
        ],
        PATINA,
        8,
    );
    b.turn(
        O,
        Y,
        &[(0.309, 0.244), (0.311, 0.26), (0.304, 0.268)],
        BRASS,
        8,
    );
    b.disc(Y * 0.398, Y, 0.127, 0.019, COPPER);
    b.disc(Y * 0.2, Y, 0.212, 0.054, CAST);
    b.turn(
        O,
        Y,
        &[
            (0., -0.372),
            (0.048, -0.311),
            (0.119, -0.292),
            (0.172, -0.241),
            (0.171, -0.21),
            (0.144, -0.19),
            (0., -0.19),
        ],
        CAST,
        8,
    );
    b.disc(-Y * 0.239, Y, 0.174, 0.016, COPPER);
    b.ball(-Y * 0.349, Vec3::splat(0.051), BRASS, 14);
    for j in 0..8 {
        let d = around(Y, j as f32 * TAU / 8.);
        let end = d * 0.147 - Y * 0.212;
        b.rod(end, d * 0.213 + Y * 0.218, 0.0131, CAST, 10);
        b.ball(end, Vec3::splat(0.021), COPPER, 12);
        b.rod(
            d * 0.279 + Y * 0.266,
            d * 0.112 + Y * 0.37,
            0.007,
            COPPER,
            6,
        );
    }
    b.glass(0.091, |b| {
        b.turn(O, Y, &[(0.141, -0.213), (0.208, 0.206)], MILK, 8)
    });
    b.disc(Y * 0.157, Y, 0.064, 0.059, COPPER);
    b.turn(
        O,
        Y,
        &[
            (0., -0.153),
            (0.057, -0.131),
            (0.094, -0.082),
            (0.106, -0.025),
            (0.099, 0.036),
            (0.054, 0.099),
            (0.049, 0.135),
            (0., 0.135),
        ],
        Finish(0xffc567, Mat::Beacon),
        24,
    );
    b.ring(Y * 0.184, Y, 0.212, 0.008, COPPER);
}

pub(super) fn make(b: &mut Bench) {
    base(b);
    bracket(b);
    b.joint(0, |b| b.at(LAMP, ry(0.), lantern));
}
