//! Public telephone with a coiled receiver, coin return and a hinged door.
//! Local +Z looks out of the booth.
use super::*;
const CARMINE: Finish = Finish(0xb92323, Mat::Enamel);
const SHADE: Finish = Finish(0x891822, Mat::Enamel);
const GLAZING: Finish = Finish(0x81b5c4, Mat::ClearGlass);
const PHONE: Finish = Finish(0x263038, Mat::Enamel);
const BELLS: Finish = Finish(0x141925, Mat::Enamel);

pub(super) fn lamp(_: f32, _: f32) -> (Vec4, Vec4) {
    (vec4(0., 2.106, -0.174, 0.457), vec4(1.89, 1.18, 0.487, 0.))
}

fn receiver(b: &mut Bench) {
    let hand = [
        vec3(0., -0.147, -0.027),
        vec3(0., -0.121, -0.003),
        vec3(0., -0.067, 0.01),
        vec3(0., 0.067, 0.01),
        vec3(0., 0.119, -0.003),
        vec3(0., 0.147, -0.027),
    ];
    b.tube(&hand, 0.024, BELLS, 12);
    for s in [-1., 1.] {
        b.at(Y * 0.15 * s, rx(-0.22 * s), |b| {
            b.turn(
                O,
                Z,
                &[
                    (0., -0.092),
                    (0.043, -0.092),
                    (0.047, -0.086),
                    (0.047, -0.074),
                    (0.04, -0.069),
                    (0.041, -0.034),
                    (0.029, -0.009),
                    (0., -0.004),
                ],
                BELLS,
                20,
            );
            b.ring(-Z * 0.076, Z, 0.045, 0.0032, NI);
            for i in 0..7 {
                b.pin(
                    -Z * 0.092 + 0.024 * around(Z, i as f32 * TAU / 7.),
                    -Z,
                    0.0044,
                    BLACK,
                );
            }
        });
    }
    let cable: Vec<_> = (0..=308)
        .map(|i| {
            let u = i as f32 / 308.;
            let bottom = u * 2. - 1.;
            let center = vec3(
                0.078 * u,
                -0.167 - 1.01 * u * (1. - u),
                -0.029 + 0.091 * u * (1. - u) - 0.121 * u * u,
            );
            let direction = vec3(0.078, 1.01 * bottom, 0.091 - 0.424 * u).normalize();
            let right = direction.cross(X).normalize();
            let t = u * TAU * 34.;
            center + 0.012 * (t.cos() * right + t.sin() * right.cross(direction))
        })
        .collect();
    b.tube(&cable, 0.0045, BLACK, 6);
}

fn phone(b: &mut Bench) {
    b.block(O, vec3(0.407, 0.708, 0.167), 0.042, PHONE);
    b.block(
        vec3(0.05, 0.081, 0.084),
        vec3(0.252, 0.428, 0.028),
        0.014,
        NI,
    );
    b.block(
        vec3(0.05, 0.187, 0.102),
        vec3(0.208, 0.079, 0.012),
        0.005,
        BLACK,
    );
    b.label(vec3(0.05, 0.189, 0.11), "LOCAL", 0.029, MINT);
    for i in 0..12 {
        let p = vec3(
            -0.008 + 0.058 * (i % 3) as f32,
            0.086 - 0.051 * (i / 3) as f32,
            0.101,
        );
        b.block(
            p,
            vec3(0.046, 0.038, 0.021),
            0.007,
            if i == 9 { CARMINE } else { BLACK },
        );
        if i < 9 || i == 10 {
            b.label(
                p + Z * 0.011,
                ["1", "2", "3", "4", "5", "6", "7", "8", "9", "-", "0", "-"][i],
                0.016,
                MILK,
            )
        } else {
            b.star(p + Z * 0.013, 0.011, 5, MILK);
        }
    }
    b.block(
        vec3(0.046, -0.223, 0.084),
        vec3(0.194, 0.11, 0.031),
        0.011,
        NI,
    );
    b.block(
        vec3(0.046, -0.233, 0.1),
        vec3(0.13, 0.047, 0.007),
        0.003,
        BLACK,
    );
    b.disc(vec3(-0.136, 0.24, 0.085), Z, 0.041, 0.033, BRASS);
    b.block(
        vec3(-0.136, 0.24, 0.101),
        vec3(0.009, 0.052, 0.009),
        0.002,
        BLACK,
    );
    b.block(
        vec3(-0.125, -0.023, 0.119),
        vec3(0.081, 0.043, 0.1),
        0.014,
        NI,
    );
    b.at(vec3(-0.137, -0.025, 0.182), ry(-0.15), receiver);
}

fn window(b: &mut Bench, door: bool) {
    let c = if door { CARMINE.tint(1.08) } else { CARMINE };
    for s in [-1., 1.] {
        b.block(
            vec3(s * 0.358, 1.098, 0.),
            vec3(0.071, 1.984, 0.067),
            0.009,
            c,
        );
        b.block(
            vec3(s * 0.109, 1.244, 0.),
            vec3(0.024, 1.585, 0.041),
            0.004,
            c,
        );
    }
    for i in 0..=6 {
        let p = vec3(0., 0.449 + 0.266 * i as f32, 0.);
        let outer = i == 0 || i == 6;
        b.block(
            p,
            vec3(
                0.662,
                if outer { 0.078 } else { 0.025 },
                if outer { 0.062 } else { 0.042 },
            ),
            0.007,
            c,
        );
    }
    b.glass(if door { 0.071 } else { 0.116 }, |b| {
        b.block(Y * 1.245, vec3(0.651, 1.54, 0.009), 0.002, GLAZING)
    });
    b.block(Y * 0.274, vec3(0.668, 0.347, 0.06), 0.009, c);
    b.block(
        vec3(0., 0.277, 0.032),
        vec3(0.587, 0.208, 0.023),
        0.011,
        SHADE,
    );
    b.block(vec3(0., 0.277, 0.047), vec3(0.538, 0.159, 0.021), 0.01, c);
    if door {
        let axis = vec3(0.362, 1.079, 0.038);
        b.block(axis, vec3(0.054, 0.41, 0.022), 0.011, AGED);
        b.tube(
            &[
                axis + Y * 0.155,
                axis + vec3(0., 0.127, 0.058),
                axis + vec3(0., -0.127, 0.058),
                axis - Y * 0.155,
            ],
            0.015,
            BRASS,
            10,
        );
        for s in [-1., 1.] {
            b.pin(axis + Y * 0.17 * s + Z * 0.009, Z, 0.011, LIGHT);
        }
    }
}

fn crown(b: &mut Bench) {
    b.block(Y * 2.221, vec3(0.965, 0.241, 0.965), 0.027, SHADE);
    for i in 0..4 {
        b.at(O, ry(i as f32 * FRAC_PI_2), |b| {
            b.block(
                vec3(0., 2.214, 0.481),
                vec3(0.908, 0.21, 0.062),
                0.03,
                CARMINE,
            );
            b.block(
                vec3(0., 2.214, 0.513),
                vec3(0.829, 0.148, 0.024),
                0.011,
                MILK,
            );
            b.label(vec3(0., 2.214, 0.527), "TELEPHONE", 0.071, PHONE);
        });
    }
    for (h, w) in [(2.091, 1.024), (2.345, 1.055)] {
        b.block(Y * h, vec3(w, 0.065, w), 0.021, CARMINE);
    }
    b.block(Y * 2.384, vec3(0.989, 0.05, 0.989), 0.02, SHADE);
    let cap = |u: f32, v: f32| {
        let x = 2. * u - 1.;
        let z = 2. * v - 1.;
        vec3(
            x * 0.491,
            2.402 + 0.161 * (1. - x * x) * (1. - z * z),
            z * 0.491,
        )
    };
    b.surface([22, 22], Vec2::splat(1.), Y, cap, |_, _| CARMINE);
    for i in [0.12, 0.278, 0.414, 0.586, 0.722, 0.88] {
        let path: Vec<_> = (0..=24).map(|j| cap(i, j as f32 / 24.)).collect();
        b.tube(&path, 0.009, CARMINE.tint(0.9), 7);
    }
    b.disc(vec3(0., 2.099, -0.174), Y, 0.178, 0.042, BRASS);
    b.disc(
        vec3(0., 2.061, -0.174),
        Y,
        0.146,
        0.036,
        Finish(0xffdfa3, Mat::Beacon),
    );
}
pub(super) fn make(b: &mut Bench) {
    b.block(Y * 0.052, vec3(1.054, 0.104, 1.054), 0.018, BLACK);
    b.block(Y * 0.098, vec3(0.978, 0.016, 0.978), 0.006, NI.tint(0.62));
    for j in 0..8 {
        b.block(
            vec3(0., 0.106, 0.094 * j as f32 - 0.271),
            vec3(0.765, 0.005, 0.034),
            0.002,
            BLACK,
        );
    }
    for s in [-1., 1.] {
        for d in [-1., 1.] {
            let p = vec3(s * 0.448, 0., d * 0.448);
            b.block(p + Y * 1.105, vec3(0.103, 2.038, 0.103), 0.019, CARMINE);
            b.block(p + Y * 0.205, vec3(0.127, 0.213, 0.127), 0.014, SHADE);
            b.block(p + Y * 2.021, vec3(0.124, 0.126, 0.124), 0.012, SHADE);
        }
        b.at(X * s * 0.448, ry(s * FRAC_PI_2), |b| window(b, false));
    }
    b.block(
        vec3(0., 1.081, -0.452),
        vec3(0.804, 1.973, 0.076),
        0.009,
        CARMINE,
    );
    for i in 0..6 {
        b.block(
            vec3(i as f32 * 0.13 - 0.325, 1.091, -0.408),
            vec3(0.126, 1.958, 0.027),
            0.008,
            WALNUT.tint(1.125 + 0.067 * (i % 3) as f32),
        )
    }
    b.at(vec3(0.042, 1.434, -0.302), ry(0.), phone);
    b.block(
        vec3(0., 0.864, -0.245),
        vec3(0.789, 0.052, 0.344),
        0.012,
        OAK,
    );
    b.block(
        vec3(0.119, 0.923, -0.193),
        vec3(0.319, 0.067, 0.209),
        0.01,
        IVORY,
    );
    for s in [-1., 1.] {
        b.block(
            vec3(0.119, 0.923 + s * 0.031, -0.193),
            vec3(0.326, 0.009, 0.217),
            0.004,
            SEAFOAM,
        );
    }
    let axis = vec3(-0.392, 0., 0.481);
    for y in [0.426, 1.068, 1.857] {
        b.disc(axis + Y * y, Y, 0.018, 0.134, BRASS);
    }
    b.hinge(axis, Y, -1.86, |b| {
        b.at(Z * 0.448, ry(0.), |b| window(b, true))
    });
    crown(b);
}
