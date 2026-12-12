//! Pocket compass. The dial is drawn in XY before the instrument is laid flat.
use super::*;
const INK: Finish = Finish(0x163938, Mat::Enamel);
const GOLD: Finish = Finish(0xb58034, Mat::Brass);
const FACE: Finish = Finish(0xf5d693, Mat::Cloth);
const NEEDLE: Finish = Finish(0xde3822, Mat::Enamel);
const HINGE: Vec3 = vec3(0., 0.051, 0.021);
const SWING: f32 = 2.032;

fn compass_rose(b: &mut Bench, r: f32, ink: Finish, light: Finish) {
    for i in 0..16 {
        let q = rz(TAU * i as f32 / 16.);
        let dir = q * Y;
        let right = q * X;
        let major = i % 2 == 0;
        let len = match i % 4 {
            0 => r,
            2 => r * 0.751,
            _ => r * 0.574,
        };
        let width = r * if major { 0.12 } else { 0.069 };
        let depth = if major { 0.00031 } else { 0. };
        let root = Z * depth;
        let tip = root + dir * len;
        let c = root + dir * (r * 0.307);
        for s in [-1., 1.] {
            let color = if s > 0. { ink } else { light };
            let p = c + right * width * s;
            b.m.tri(
                color.vertex(root, Z, root.xy()),
                color.vertex(tip, Z, tip.xy()),
                color.vertex(p, Z, p.xy()),
            );
        }
    }
}

fn cardinal(b: &mut Bench, index: usize) {
    // Stroke lettering keeps the dial legible in the wireframe view too.
    let paths: &[&[(f32, f32)]] = match index {
        0 => &[&[(-0.69, -1.), (-0.69, 1.), (0.69, -1.), (0.69, 1.)]],
        1 => &[
            &[(0.72, 1.), (-0.63, 1.), (-0.63, -1.), (0.72, -1.)],
            &[(-0.61, 0.), (0.49, 0.)],
        ],
        2 => &[&[
            (0.6, 0.72),
            (0.32, 1.),
            (-0.28, 1.),
            (-0.63, 0.68),
            (-0.62, 0.24),
            (0.61, -0.24),
            (0.61, -0.68),
            (0.27, -1.),
            (-0.33, -1.),
            (-0.61, -0.76),
        ]],
        _ => &[&[(-1., 1.), (-0.48, -1.), (0., 0.31), (0.48, -1.), (1., 1.)]],
    };
    for path in paths {
        let points = path
            .iter()
            .map(|&(x, y)| vec3(x, y, 0.) * 0.0034)
            .collect::<Vec<_>>();
        b.tube(&points, 0.00055, if index == 0 { NEEDLE } else { INK }, 6);
    }
}

fn dial(b: &mut Bench) {
    b.disc(Z * 0.0095, Z, 0.048, 0.002, FACE);
    for (r, color) in [(0.0145, GOLD), (0.026, GOLD), (0.0367, INK), (0.0425, INK)] {
        b.ring(Z * 0.0106, Z, r, 0.000253, color);
    }
    for i in 0..72 {
        let q = rz(i as f32 * TAU / 72.);
        let (len, w, c) = if i % 9 == 0 {
            (0.0054, 0.0012, NEEDLE)
        } else if i % 3 == 0 {
            (0.0044, 0.00089, INK)
        } else {
            (0.0027, 0.00054, INK)
        };
        b.at(Z * 0.01072 + q * Y * (0.0426 - 0.5 * len), q, |b| {
            b.block(O, vec3(w, len, 0.00026), 0.00005, c);
        });
    }
    for i in 0..4 {
        let a = -(i as f32) * FRAC_PI_2;
        let pos = Z * 0.01067 + rz(a) * Y * 0.0316;
        b.at(pos, Quat::IDENTITY, |b| cardinal(b, i));
    }
    b.at(Z * 0.01091, Quat::IDENTITY, |b| {
        compass_rose(b, 0.0265, INK, GOLD)
    });
    b.disc(Z * 0.012, Z, 0.0052, 0.0021, AGED);
    b.at(Z * 0.0138, rz(-0.438), |b| {
        for (side, col) in [(1., NEEDLE), (-1., INK)] {
            let point = Y * 0.0361 * side;
            let root = Y * side * 0.0003;
            let heel = Z * 0.0017 + root;
            for s in [-1., 1.] {
                let lip = root + X * s * 0.0047;
                b.m.face(heel, lip, point, col.tint(0.95 - 0.137 * s).color(), col.1);
                b.m.face(lip, root, point, col.color(), col.1);
            }
        }
        b.disc(Z * 0.0021, Z, 0.0046, 0.002, BRASS);
        b.pin(Z * 0.0032, Z, 0.00225, INK);
    });
}

fn lid(b: &mut Bench) {
    // The inner medallion sits above the pivot pin with the case closed.
    b.turn(
        O,
        Z,
        &[
            (0.0483, 0.021),
            (0.0511, 0.021),
            (0.052, 0.022),
            (0.052, 0.026),
            (0.0503, 0.027),
            (0.047, 0.028),
            (0., 0.028),
        ],
        BRASS,
        64,
    );
    b.turn(
        O,
        Z,
        &[
            (0., 0.0253),
            (0.041, 0.0253),
            (0.044, 0.024),
            (0.048, 0.021),
            (0.0487, 0.021),
        ],
        AGED,
        64,
    );
    b.disc(Z * 0.0249, Z, 0.041, 0.00125, INK);
    for (r, depth, wire) in [
        (0.0473, 0.0215, 0.0012),
        (0.042, 0.023, 0.0013),
        (0.0352, 0.024, 0.00054),
        (0.0327, 0.024, 0.00028),
    ] {
        b.ring(Z * depth, Z, r, wire, LIGHT);
    }
    b.at(Z * 0.0241, rx(PI), |b| {
        // Engraved mountain horizon and a small constellation above it.
        for (x, y, w, h, d, c) in [
            (-0.011, -0.012, 0.017, 0.026, 0., BRASS),
            (0.011, -0.012, 0.0175, 0.021, 0.0004, LIGHT),
            (-0.011, -0.012, 0.0116, 0.016, 0.0006, INK),
        ] {
            b.m.tri(
                c.vertex(vec3(x - w, y, d), Z, Vec2::ZERO),
                c.vertex(vec3(x + w, y, d), Z, Vec2::X * 0.02),
                c.vertex(vec3(x, y + h, d), Z, Vec2::Y * 0.02),
            );
        }
        for (i, w) in [0.017, 0.012, 0.007].into_iter().enumerate() {
            let y = -0.016 - i as f32 * 0.0033;
            b.rod(vec3(-w, y, 0.), vec3(w, y, 0.), 0.00058, BRASS, 6);
        }
        b.star(vec3(0.004, 0.018, 0.), 0.0084, 4, LIGHT);
        for (x, y, r) in [
            (0.017, 0.015, 0.0012),
            (-0.015, 0.019, 0.001),
            (-0.022, 0.009, 0.0014),
        ] {
            b.pin(vec3(x, y, 0.), Z, r, LIGHT);
        }
    });
    b.disc(Z * 0.028, Z, 0.0437, 0.0029, INK);
    b.ring(Z * 0.0291, Z, 0.0405, 0.00087, GOLD);
    b.at(Z * 0.0297, Quat::IDENTITY, |b| {
        compass_rose(b, 0.036, LIGHT, AGED)
    });
    b.pin(Z * 0.0304, Z, 0.0046, LIGHT);
    for i in 0..8 {
        let p = rz(PI * (i as f32 + 0.5) * 0.25) * Y * 0.034;
        b.pin(p + Z * 0.02955, Z, 0.00153, BRASS);
    }
    b.block(
        vec3(0., -0.052, 0.023),
        vec3(0.022, 0.008, 0.005),
        0.0019,
        AGED,
    );
}

pub(super) fn make(b: &mut Bench) {
    b.at(O, rx(-FRAC_PI_2), |b| {
        b.turn(
            O,
            Z,
            &[
                (0., 0.),
                (0.042, 0.),
                (0.047, 0.001),
                (0.0514, 0.004),
                (0.052, 0.006),
                (0.052, 0.017),
                (0.051, 0.0198),
                (0.047, 0.0198),
                (0.0463, 0.019),
                (0.044, 0.012),
                (0.044, 0.009),
                (0., 0.009),
            ],
            BRASS,
            64,
        );
        b.turn(
            O,
            Z,
            &[
                (0.0515, 0.007),
                (0.0524, 0.0072),
                (0.0524, 0.0152),
                (0.0515, 0.0154),
            ],
            EDGE,
            64,
        );
        for (r, h, c) in [
            (0.0521, 0.006, LIGHT),
            (0.0521, 0.016, LIGHT),
            (0.047, 0.0193, GOLD),
            (0.0447, 0.0128, AGED),
        ] {
            b.ring(Z * h, Z, r, 0.00094, c);
        }
        for i in 0..48 {
            let q = rz(TAU * i as f32 / 48.);
            b.pin(q * Y * 0.0524 + Z * 0.011, q * Y, 0.00141, BRASS);
        }
        dial(b);
        b.disc(HINGE, X, 0.0041, 0.034, GOLD);
        for s in [-1., 1.] {
            b.disc(HINGE + X * 0.013 * s, X, 0.0044, 0.008, LIGHT);
            b.disc(HINGE + X * 0.017 * s, X, 0.0032, 0.002, INK);
        }
        let q = rx(-SWING);
        b.hinge(HINGE, X, SWING, |b| b.at(HINGE - q * HINGE, q, lid));
        let crown = vec3(0., -0.055, 0.011);
        b.disc(crown, Y, 0.0065, 0.013, AGED);
        b.disc(crown - Y * 0.0063, Y, 0.0076, 0.004, BRASS);
        b.ring(crown - Y * 0.0192, Z, 0.017, 0.00245, BRASS);
    });
}
