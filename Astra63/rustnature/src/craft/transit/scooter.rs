//! Compact courier scooter with a side stand, steering column, round
//! mirrors, vented panels and an insulated box over the rear axle.
use super::*;
const PAINT: Finish = Finish(0xe34932, Mat::Enamel);
const FOAM: Finish = Finish(0x275465, Mat::Enamel);
const TAN: Finish = Finish(0x8c492d, Mat::Leather);
const SEAM: Finish = Finish(0xffbf6a, Mat::Leather);
const SEAT: Vec3 = vec3(0., 0.764, -0.164);
const BOX: Vec3 = vec3(0., 1.012, -0.743);

fn fender(b: &mut Bench, p: Vec3, width: f32, radius: f32) {
    let start = -0.912;
    let arc = 2.053;
    let point = |u: f32, v: f32| {
        let a = start + arc * v;
        let d = vec3(0., a.cos(), a.sin());
        let angle = (u - 0.5) * 2.693;
        p + d * (radius - 0.081 * (1. - angle.cos())) + X * width * angle.sin()
    };
    b.surface([15, 21], vec2(0.291, 0.689), Y, point, |_, _| PAINT);
    for u in [0., 1.] {
        let path = (0..=21)
            .map(|i| point(u, i as f32 / 21.))
            .collect::<Vec<_>>();
        b.tube(&path, 0.008, PALE, 7);
    }
    for v in [0., 1.] {
        let path = (0..=15)
            .map(|i| point(i as f32 / 15., v))
            .collect::<Vec<_>>();
        b.tube(&path, 0.009, STEEL, 6);
    }
}

fn scooter(b: &mut Bench) {
    let front = vec3(0., 0.234, 0.663);
    let back = vec3(0., 0.234, -0.628);
    for p in [front, back] {
        tyre(b, p, X, 0.233, 0.079, PALE);
        b.disc(p - X * 0.073, X, 0.144, 0.016, IRON);
        b.disc(p - X * 0.083, X, 0.116, 0.013, STEEL);
        b.pin(p - X * 0.096, -X, 0.046, AGED);
    }
    for side in [-1., 1.] {
        let n = X * side;
        let root = front + n * 0.103;
        let pivot = vec3(0., 0.733, 0.513) + n * 0.083;
        b.rod(root, pivot, 0.023, STEEL, 11);
        b.rod(root, root.lerp(pivot, 0.518), 0.041, PAINT, 13);
        b.pin(root + n * 0.028, n, 0.043, BRASS);
        let p = back + n * 0.109;
        b.rail(p, p + Z * 0.467 + Y * 0.066, 0.092, 0.105, 0.028, IRON);
        b.pin(p + n * 0.053, n, 0.032, STEEL);
        b.rod(p, SEAT + n * 0.119, 0.032, STEEL, 8);
        let foot = vec3(side * 0.133, 0.023, -0.342);
        b.rod(foot, vec3(side * 0.093, 0.301, -0.278), 0.016, DARK, 8);
        b.rod(foot + Z * 0.053, foot - Z * 0.053, 0.022, DARK, 7);
    }
    fender(b, front, 0.122, 0.301);
    fender(b, back, 0.133, 0.309);
    b.block(
        vec3(0., 0.296, 0.047),
        vec3(0.449, 0.118, 0.808),
        0.056,
        PAINT,
    );
    b.block(
        vec3(0., 0.352, 0.054),
        vec3(0.389, 0.036, 0.713),
        0.017,
        BLACK,
    );
    for i in -3..=3 {
        b.rod(
            vec3(i as f32 * 0.047, 0.37, -0.113),
            vec3(i as f32 * 0.047, 0.37, 0.263),
            0.008,
            IRON,
            6,
        );
    }
    b.block(
        vec3(0., 0.582, -0.426),
        vec3(0.472, 0.391, 0.811),
        0.163,
        PAINT,
    );
    b.block(
        vec3(0., 0.472, -0.169),
        vec3(0.451, 0.351, 0.267),
        0.109,
        PAINT,
    );
    for s in [-1., 1.] {
        let p = vec3(s * 0.182, 0.535, -0.452);
        b.ball(p, vec3(0.099, 0.146, 0.341), PAINT, 24);
        b.at(p + X * 0.099 * s, ry(FRAC_PI_2 * s), |b| {
            for i in -2..=2 {
                b.at(vec3(i as f32 * 0.036, 0., -0.002), rz(0.331 * s), |b| {
                    b.block(O, vec3(0.014, 0.093, 0.013), 0.006, IRON);
                });
            }
        });
        b.tube(
            &[
                vec3(s * 0.207, 0.298, 0.328),
                vec3(s * 0.212, 0.298, -0.122),
                vec3(s * 0.239, 0.378, -0.269),
                vec3(s * 0.277, 0.39, -0.44),
                vec3(s * 0.258, 0.419, -0.722),
                vec3(s * 0.151, 0.521, -0.737),
            ],
            0.013,
            STEEL,
            8,
        );
        b.rod(
            vec3(s * 0.136, 0.643, -0.553),
            vec3(s * 0.201, 0.749, -0.882),
            0.02,
            IRON,
            9,
        );
    }
    b.block(SEAT, vec3(0.448, 0.141, 0.577), 0.068, TAN);
    for i in -3..=3 {
        b.block(
            SEAT + Z * (i as f32 * 0.062) + Y * 0.061,
            vec3(0.396, 0.047, 0.058),
            0.022,
            TAN,
        );
    }
    for s in [-1., 1.] {
        b.stitch(
            SEAT + vec3(s * 0.224, 0.019, -0.198),
            SEAT + vec3(s * 0.224, 0.019, 0.197),
            0.017,
            SEAM,
        );
    }
    b.tube(
        &[
            vec3(0.134, 0.294, -0.209),
            vec3(0.183, 0.191, -0.273),
            vec3(0.198, 0.168, -0.629),
            vec3(0.198, 0.238, -0.913),
        ],
        0.023,
        IRON,
        9,
    );
    b.at(vec3(0.198, 0.207, -0.703), rx(0.179), |b| {
        b.disc(O, Z, 0.061, 0.452, DARK);
        b.disc(O, Z, 0.064, 0.361, STEEL);
        b.disc(-Z * 0.224, Z, 0.043, 0.017, BLACK);
    });
    b.block(
        vec3(0., 0.656, -0.852),
        vec3(0.293, 0.114, 0.083),
        0.039,
        DARK,
    );
    b.block(
        vec3(0., 0.662, -0.897),
        vec3(0.206, 0.091, 0.034),
        0.016,
        CHERRY,
    );
    b.at(vec3(0., 0.493, -0.861), ry(PI), |b| {
        b.block(O, vec3(0.277, 0.119, 0.02), 0.009, PALE);
        b.label(Z * 0.012, "205", 0.064, FOAM);
    });
}

fn steering_column(b: &mut Bench) {
    let point = |u: f32, v: f32| {
        let x = u * 2. - 1.;
        let width = 0.171 + 0.128 * (v * PI * 0.844).sin();
        vec3(
            x * width,
            0.314 + 0.618 * v - 0.068 * x * x * v.powi(6),
            0.323 + 0.257 * v + 0.122 * (v * PI).sin() - 0.099 * x * x,
        )
    };
    b.surface([19, 18], vec2(0.582, 0.676), Z, point, |_, _| PAINT);
    for u in [0., 1.] {
        let path = (0..=18)
            .map(|i| point(u, i as f32 / 18.))
            .collect::<Vec<_>>();
        b.tube(&path, 0.012, STEEL, 7);
    }
    for v in [0., 1.] {
        let path = (0..=19)
            .map(|i| point(i as f32 / 19., v))
            .collect::<Vec<_>>();
        b.tube(&path, 0.011, PALE, 7);
    }
    b.rod(
        vec3(0., 0.431, 0.541),
        vec3(0., 1.116, 0.439),
        0.081,
        PAINT,
        15,
    );
    b.block(
        vec3(0., 0.789, 0.596),
        vec3(0.141, 0.369, 0.167),
        0.061,
        PAINT,
    );
    for j in 0..4 {
        b.block(
            vec3(0., 0.728 + j as f32 * 0.031, 0.684),
            vec3(0.11, 0.013, 0.016),
            0.006,
            STEEL,
        );
    }
    b.disc(vec3(0., 0.884, 0.688), Z, 0.046, 0.016, FOAM);
    b.star(vec3(0., 0.884, 0.699), 0.031, 5, LIGHT);
    let p = vec3(0., 1.083, 0.451);
    b.ball(p, vec3(0.184, 0.139, 0.141), PAINT, 24);
    b.disc(p + Z * 0.084, Z, 0.116, 0.142, PAINT);
    light(b, p + Z * 0.161, Z, 0.107, PALE);
    b.tube(
        &[
            p + vec3(-0.364, 0., -0.087),
            p - X * 0.213,
            p + X * 0.213,
            p + vec3(0.364, 0., -0.087),
        ],
        0.026,
        STEEL,
        11,
    );
    for s in [-1., 1.] {
        let n = X * s;
        let handle = p + n * 0.239;
        b.rod(p + n * 0.214, p + n * 0.214 + Z * 0.062, 0.014, STEEL, 8);
        let end = p + vec3(s * 0.389, 0., -0.092);
        b.rod(handle, end, 0.035, BLACK, 12);
        b.pin(end, n, 0.033, STEEL);
        let mirror = p + n * 0.324 + Y * 0.232;
        b.tube(&[handle, handle + Y * 0.09, mirror], 0.011, STEEL, 8);
        b.at(mirror, ry(-s * 0.32), |b| {
            b.disc(O, Z, 0.076, 0.043, STEEL);
            b.disc(-Z * 0.023, Z, 0.067, 0.012, Finish(0x839ba2, Mat::Optic));
        });
        b.rod(
            p + n * 0.141 + Z * 0.048,
            p + n * 0.313 + Z * 0.084,
            0.011,
            STEEL,
            8,
        );
        light(
            b,
            vec3(0.184 * s, 0.853, 0.559),
            Z,
            0.037,
            Finish(0xff9718, Mat::Enamel),
        );
    }
}

fn carrier(b: &mut Bench) {
    let p = BOX;
    b.block(p - Y * 0.241, vec3(0.592, 0.067, 0.601), 0.033, IRON);
    b.block(p - Y * 0.198, vec3(0.561, 0.073, 0.557), 0.029, FOAM);
    for s in [-1., 1.] {
        b.block(p + Z * s * 0.252, vec3(0.549, 0.381, 0.057), 0.027, FOAM);
        b.block(p + X * s * 0.253, vec3(0.057, 0.381, 0.541), 0.028, FOAM);
        b.at(p + X * s * 0.281, ry(s * FRAC_PI_2), |b| {
            b.label(Y * 0.027 + Z * 0.003, "POST", 0.092, PALE);
            b.block(-Y * 0.068, vec3(0.531, 0.023, 0.011), 0.005, SEAM);
        });
    }
    b.at(p - Z * 0.281, ry(PI), |b| {
        b.block(O, vec3(0.301, 0.183, 0.016), 0.007, PALE);
        for s in [-1., 1.] {
            b.rod(
                Z * 0.011,
                X * 0.131 * s + Y * 0.067 + Z * 0.011,
                0.009,
                FOAM,
                6,
            );
            b.rod(
                X * 0.041 * s + Y * 0.011 + Z * 0.011,
                X * 0.128 * s - Y * 0.073 + Z * 0.011,
                0.009,
                FOAM,
                6,
            );
        }
    });
    for j in 0..4 {
        let q = p + Z * (j as f32 * 0.106 - 0.162);
        b.block(
            q,
            vec3(0.398, 0.302, 0.099),
            0.016,
            if j % 2 == 0 { OAK } else { IVORY },
        );
        b.block(q, vec3(0.039, 0.306, 0.107), 0.007, ROPE);
    }
    let hinge = p + Y * 0.194 + Z * 0.262;
    b.rod(hinge - X * 0.239, hinge + X * 0.239, 0.026, STEEL, 8);
    b.hinge(hinge, X, 1.796, |b| {
        let q = p + Y * 0.223;
        b.block(q, vec3(0.577, 0.079, 0.586), 0.037, PAINT);
        b.block(q + Y * 0.027, vec3(0.518, 0.039, 0.517), 0.019, PALE);
        b.block(
            q - Z * 0.299 - Y * 0.059,
            vec3(0.103, 0.109, 0.038),
            0.017,
            STEEL,
        );
        b.pin(q - Z * 0.321 - Y * 0.063, -Z, 0.027, DARK);
    });
}
pub(super) fn model() -> Model {
    Bench::exhibit("Postal scooter", 0.857, 0.207, |b| {
        scooter(b);
        steering_column(b);
        carrier(b);
    })
    .interactive(["Open post box", "Close box"])
}
