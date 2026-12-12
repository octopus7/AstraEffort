//! Altazimuth refractor with paired tripod legs and concentric draw tubes.
use super::*;
const INDIGO: Finish = Finish(0x234366, Mat::Enamel);
const MAHOGANY: Finish = Finish(0x8f4121, Mat::Wood);
const AXLE: Vec3 = vec3(0., 1.365, 0.);
const ANGLE: f32 = 0.289;

fn leg(b: &mut Bench) {
    let top = vec3(0., 0.947, 0.081);
    let tip = vec3(0., 0.061, 0.566);
    let axis = top - tip;
    let length = axis.length();
    b.at(tip, Quat::from_rotation_arc(Y, axis / length), |b| {
        b.block(
            Y * length * 0.369,
            vec3(0.055, length * 0.731, 0.047),
            0.0077,
            OAK,
        );
        b.disc(O, Y, 0.037, 0.097, IRON);
        b.disc(Y * 0.046, Y, 0.038, 0.018, BRASS);
        for s in [-1., 1.] {
            b.block(
                vec3(0.047 * s, 0.663 * length, 0.),
                vec3(0.035, 0.685 * length, 0.053),
                0.007,
                MAHOGANY,
            );
            b.disc(vec3(0.055 * s, length, 0.), X, 0.044, 0.032, AGED);
        }
        for (t, c) in [(0.33, BRASS), (0.371, IRON), (0.676, BRASS), (0.893, IRON)] {
            let p = Y * length * t;
            b.block(p, vec3(0.144, 0.037, 0.069), 0.006, c);
            b.pin(p + Z * 0.034, Z, 0.0106, LIGHT);
        }
        for i in 0..11 {
            let p = Z * 0.024 + Y * (0.133 + i as f32 * 0.014);
            b.rod(
                p - X * 0.018,
                p + X * if i % 5 == 0 { 0.013 } else { -0.005 },
                0.00176,
                EDGE,
                4,
            );
        }
        b.disc(Y * 0.382 * length + Z * 0.043, Z, 0.013, 0.042, IRON);
        b.disc(Y * 0.382 * length + Z * 0.066, Z, 0.021, 0.013, BRASS);
    });
    b.disc(top, X, 0.035, 0.173, IRON);
    for s in [-1., 1.] {
        b.pin(top + X * s * 0.087, X * s, 0.016, LIGHT);
    }
    let socket = tip.lerp(top, 0.571);
    b.rail(socket, vec3(0., socket.y, 0.11), 0.045, 0.022, 0.004, AGED);
}
fn mount(b: &mut Bench) {
    for i in 0..3 {
        b.at(O, ry(i as f32 * TAU / 3. + 0.017), leg);
    }
    b.disc(Y * 0.568, Y, 0.143, 0.018, IRON);
    b.ring(Y * 0.58, Y, 0.139, 0.009, BRASS);
    b.turn(
        O,
        Y,
        &[
            (0., 0.889),
            (0.064, 0.889),
            (0.069, 0.91),
            (0.106, 0.924),
            (0.106, 0.969),
            (0.13, 0.981),
            (0.13, 1.003),
            (0.114, 1.016),
            (0., 1.016),
        ],
        IRON,
        36,
    );
    b.ring(Y * 0.999, Y, 0.129, 0.011, BRASS);
    b.disc(Y * 1.029, Y, 0.108, 0.026, AGED);
    for side in [-1., 1.] {
        let path = [
            (0.064, 1.021),
            (0.127, 1.041),
            (0.153, 1.068),
            (0.158, 1.216),
            (0.158, 1.363),
        ]
        .map(|(x, y)| vec3(side * x, y, 0.));
        b.band(&path, Z, 0.086, 0.034, INDIGO);
        let p = AXLE + X * 0.154 * side;
        b.disc(p, X, 0.066, 0.042, BRASS);
        b.disc(p + X * side * 0.023, X, 0.056, 0.016, INDIGO);
        b.disc(AXLE + X * side * 0.15, X, 0.021, 0.129, IRON);
        b.disc(AXLE + X * side * 0.198, X, 0.034, 0.029, AGED);
        b.pin(AXLE + X * side * 0.218, X * side, 0.023, LIGHT);
        for i in 0..12 {
            let r = rx(i as f32 * TAU / 12.) * Y;
            b.pin(p + X * side * 0.031 + r * 0.046, X * side, 0.0038, LIGHT);
        }
    }
}

fn optics(b: &mut Bench) {
    b.turn(
        O,
        Z,
        &[
            (0., -0.532),
            (0.042, -0.532),
            (0.046, -0.479),
            (0.076, -0.409),
            (0.079, -0.303),
            (0.093, -0.283),
            (0.098, 0.492),
            (0.112, 0.525),
            (0.113, 0.653),
            (0.121, 0.68),
            (0.124, 0.732),
            (0.12, 0.752),
            (0.109, 0.752),
            (0.104, 0.744),
            (0.099, 0.681),
            (0., 0.681),
        ],
        BRASS,
        48,
    );
    for (a, h, r, c) in [
        (-0.355, 0.118, 0.080, TRIM),
        (-0.174, 0.211, 0.097, INDIGO),
        (0.209, 0.372, 0.101, INDIGO),
        (0.586, 0.123, 0.116, TRIM),
        (0.693, 0.025, 0.125, AGED),
    ] {
        b.disc(Z * a, Z, r, h, c);
        for s in [-1., 1.] {
            b.ring(Z * (a + h * 0.5 * s), Z, r, 0.0062, LIGHT);
        }
    }
    b.disc(O, Z, 0.113, 0.083, AGED);
    for r in [-0.027, 0.027] {
        b.ring(Z * r, Z, 0.112, 0.006, BRASS);
    }
    b.ring(Z * 0.749, Z, 0.114, 0.008, LIGHT);
    // The multilayer objective sits back from its brushed brass bezel.
    b.disc(Z * 0.699, Z, 0.104, 0.033, DARK);
    b.ring(Z * 0.719, Z, 0.101, 0.008, IRON);
    b.ball(
        Z * 0.718,
        vec3(0.098, 0.098, 0.016),
        Finish(0x173a56, Mat::Optic),
        40,
    );
    b.glass(0.186, |b| {
        b.ball(
            Z * 0.723,
            vec3(0.098, 0.098, 0.0167),
            Finish(0x488bbc, Mat::ClearGlass),
            40,
        );
    });
    for side in [-1., 1.] {
        let p = Z * 0.175 + X * side * 0.101;
        b.at(p, ry(side * FRAC_PI_2), |b| {
            b.star(O, 0.041, 8, LIGHT);
            b.pin(Z * 0.002, Z, 0.009, AGED);
            for i in [-1., 1.] {
                for j in 0..3 {
                    let size = 0.009 - j as f32 * 0.0017;
                    b.star(
                        vec3(
                            i * (0.061 + 0.027 * j as f32),
                            0.023 * (j as f32 * 3.).cos(),
                            0.,
                        ),
                        size,
                        4,
                        BRASS,
                    );
                }
            }
        });
    }
    // A small guide scope sits in two raised collars.
    for z in [-0.248, -0.073] {
        b.block(vec3(0., 0.104, z), vec3(0.033, 0.05, 0.026), 0.005, IRON);
        b.disc(vec3(0., 0.144, z), Z, 0.031, 0.026, BRASS);
    }
    b.disc(vec3(0., 0.144, -0.17), Z, 0.024, 0.302, INDIGO);
    b.disc(vec3(0., 0.144, -0.03), Z, 0.031, 0.052, BRASS);
    b.disc(vec3(0., 0.144, -0.003), Z, 0.024, 0.006, DARK);
    b.disc(vec3(0., 0.144, -0.336), Z, 0.013, 0.048, IRON);
    for (z, len, r, c) in [
        (-0.509, 0.102, 0.044, INDIGO),
        (-0.558, 0.018, 0.051, BRASS),
        (-0.595, 0.071, 0.029, AGED),
        (-0.637, 0.042, 0.04, IRON),
        (-0.658, 0.015, 0.043, TRIM),
    ] {
        b.disc(Z * z, Z, r, len, c);
    }
    b.disc(vec3(0., -0.031, -0.49), X, 0.011, 0.157, STEEL);
    for side in [-1., 1.] {
        let p = vec3(0.078 * side, -0.031, -0.49);
        b.disc(p, X, 0.03, 0.019, BRASS);
        b.pin(p + X * 0.01 * side, X * side, 0.021, INDIGO);
    }
}
const TRIM: Finish = Finish(0x462f2e, Mat::Leather);
const STEEL: Finish = Finish(0x51505a, Mat::Metal);

pub(super) fn make(b: &mut Bench) {
    mount(b);
    b.hinge(AXLE, X, -0.603, |b| b.at(AXLE, rx(-ANGLE), optics));
}
