//! Hinged map book. Coordinates lie in the XY spread until final placement.
use super::*;
const HIDE: Finish = Finish(0x275e50, Mat::Leather);
const INNER: Finish = Finish(0x60311f, Mat::Leather);
const STOCK: Finish = Finish(0xe8c992, Mat::Cloth);
const CHART: Finish = Finish(0xffe7af, Mat::Chart);
const W: f32 = 0.149;
const H: f32 = 0.103;
const PIN: Vec3 = vec3(0., 0., 0.022);

fn pencil(b: &mut Bench) {
    let cedar = Finish(0xe4aa68, Mat::Wood);
    let lacquer = Finish(0xe7912e, Mat::Wood);
    b.turn(
        O,
        Y,
        &[(0.0041, -0.071), (0.0041, 0.074), (0., 0.074)],
        lacquer,
        6,
    );
    b.turn(O, Y, &[(0.0012, -0.084), (0.0041, -0.071)], cedar, 6);
    b.turn(O, Y, &[(0.00025, -0.088), (0.0013, -0.083)], DARK, 9);
    b.disc(Y * 0.069, Y, 0.00435, 0.016, AGED);
    for h in [0.063, 0.066, 0.071, 0.074] {
        b.ring(Y * h, Y, 0.00429, 0.00041, BRASS);
    }
    b.disc(Y * 0.081, Y, 0.00393, 0.009, Finish(0xd86943, Mat::Cloth));
    for h in [-0.052, 0.049] {
        b.disc(Y * h, Y, 0.0054, 0.023, LEATHER);
        b.block(
            vec3(-0.006, h, -0.0024),
            vec3(0.011, 0.023, 0.006),
            0.0013,
            INNER,
        );
        for d in [-0.008, 0.008] {
            b.ring(Y * (h + d), Y, 0.00531, 0.00044, THREAD);
        }
    }
}

fn foil(b: &mut Bench) {
    // The sun, a laurel border, and the eight-point route star are embossed
    // into the front. This face is underneath the book in its open state.
    for (inset, r, c) in [(0.009, 0.00108, BRASS), (0.014, 0.0004, LIGHT)] {
        let half = vec2(W * 0.5, H) - inset;
        let path = [
            (-0.89, -1.),
            (0.89, -1.),
            (1., -0.92),
            (1., 0.92),
            (0.89, 1.),
            (-0.89, 1.),
            (-1., 0.92),
            (-1., -0.92),
            (-0.89, -1.),
        ]
        .map(|(x, y)| (vec2(x, y) * half).extend(0.));
        b.tube(&path, r, c, 6);
    }
    b.disc(O, Z, 0.042, 0.002, INNER);
    b.disc(0.00087 * Z, Z, 0.0396, 0.0012, HIDE.tint(0.71));
    b.ring(Z * 0.0013, Z, 0.0401, 0.00113, LIGHT);
    b.ring(Z * 0.00155, Z, 0.0363, 0.00052, BRASS);
    for i in 0..32 {
        let a = i as f32 * TAU / 32.;
        let dir = rz(a) * Y;
        b.rod(
            dir * 0.034 + Z * 0.00153,
            dir * if i % 2 == 0 { 0.027 } else { 0.031 } + Z * 0.00153,
            0.00068,
            GOLD,
            6,
        );
    }
    b.star(Z * 0.00185, 0.0257, 8, BRASS);
    b.star(Z * 0.0031, 0.019, 4, LIGHT);
    b.pin(Z * 0.00396, Z, 0.005, AGED);
    for side in [-1., 1.] {
        let branch = |t: f32| vec3(side * 0.047 * t, -0.073 + 0.039 * t * t, 0.0005);
        let arc = (0..=12).map(|i| branch(i as f32 / 12.)).collect::<Vec<_>>();
        b.tube(&arc, 0.00094, BRASS, 6);
        for i in 1..=6 {
            let t = i as f32 / 6.;
            for sign in [-1., 1.] {
                let p = branch(t);
                let q = rz(side * (0.969 * t - 1.53 + sign * 0.773));
                b.at(p + q * Y * 0.005, q, |b| {
                    b.ball(O, vec3(0.00246, 0.0074, 0.0006), LIGHT, 8)
                });
            }
        }
    }
    for (x, y, r) in [
        (-0.033, 0.061, 0.005),
        (0., 0.069, 0.011),
        (0.034, 0.061, 0.005),
    ] {
        b.star(vec3(x, y, 0.0006), r, 4, LIGHT);
    }
}
const GOLD: Finish = Finish(0xd29542, Mat::Brass);
fn leaf(b: &mut Bench, s: f32) {
    // Each binding strip travels with its own page block, all the way to
    // the shared brass pin. The end paper hides the seam when shut.
    let edge = vec3(0.00238 * s, 0., 0.0119);
    b.block(edge, vec3(0.0049, 0.2047, 0.0205), 0.0023, HIDE);
    for h in [-0.093, -0.077, 0.077, 0.093] {
        b.block(edge + Y * h, vec3(0.006, 0.0043, 0.0208), 0.001, LEATHER);
    }
    let center = X * (s * W * 0.5);
    b.block(
        center + Z * 0.0051,
        vec3(W - 0.0008, 2. * H, 0.0068),
        0.0031,
        HIDE,
    );
    b.block(
        center + Z * 0.0086,
        vec3(W - 0.003, 2. * H - 0.004, 0.0018),
        0.0008,
        INNER,
    );
    for y in [-1., 1.] {
        let p = vec3(s * (W - 0.011), y * (H - 0.011), 0.0056);
        let shape = [
            (-0.014, 0.011),
            (0.011, 0.011),
            (0.011, -0.014),
            (-0.002, -0.002),
        ]
        .map(|(x, y1)| vec2(s * x, y * y1));
        b.plate(p, &shape, 0.0098, 0.00086, BRASS);
        b.pin(
            p + Z * 0.0051 + vec3(s * 0.005, y * 0.005, 0.),
            Z,
            0.00193,
            AGED,
        );
    }
    let mut rng = Rng::new(if s > 0. { 91 } else { 816 });
    for i in 0..10 {
        let y = 0.01 + i as f32 * 0.000879;
        b.block(
            X * s * 0.073 + Z * y,
            vec3(
                0.141 + rng.range(-0.001, 0.001),
                0.193 + rng.range(-0.001, 0.001),
                0.00092,
            ),
            0.000178,
            STOCK.tint(rng.range(0.817, 1.03)),
        );
    }
    let point = |u: f32, v: f32| {
        let z = 0.01895 + 0.00261 * smooth(0., 0.43, u) + 0.00023 * (13.32 * u - 7.26 * v).sin();
        vec3(s * (0.00143 + u * 0.1421), (v - 0.5) * 0.194, z)
    };
    // Expose the edges of the top few sheets where the page stack curls
    // out of the gutter. The two fore-edges almost meet in the closed pose.
    for i in 0..4 {
        let col = STOCK.tint(if i % 2 == 0 { 0.81 } else { 0.952 });
        let edge = |p: Vec3, t: f32| p.with_z(0.0182).lerp(p, (i as f32 + t) * 0.25);
        for v in [0., 1.] {
            b.surface(
                [36, 1],
                vec2(0.1421, 0.0008),
                Y * (v * 2. - 1.),
                |u, t| edge(point(u, v), t),
                |_, _| col,
            );
        }
        b.surface(
            [12, 1],
            vec2(0.194, 0.0008),
            X * s,
            |v, t| edge(point(1., v), t),
            |_, _| col,
        );
    }
    let start = b.m.vertices.len();
    b.surface([36, 12], Vec2::ONE, Z, point, |_, _| CHART);
    for p in &mut b.m.vertices[start..] {
        p.uv[0] = 0.5 + s * 0.5 * p.uv[0];
    }
}

pub(super) fn make(b: &mut Bench) {
    b.at(O, rx(-FRAC_PI_2), |b| {
        leaf(b, 1.);
        b.at(vec3(W + 0.008, -0.0064, 0.012), Quat::IDENTITY, pencil);
        // The thin red ribbon exits underneath the leaves, clear of the pivot.
        let ribbon = [
            (0.087, 0.013),
            (-0.096, 0.013),
            (-0.106, 0.011),
            (-0.111, 0.005),
            (-0.119, 0.002),
            (-0.139, 0.002),
        ]
        .map(|(y, z)| vec3(0.028 + 0.088 * y, y, z));
        b.band(&ribbon, X, 0.012, 0.001, Finish(0xbc3923, Mat::Canvas));
        for y in [-0.133, -0.136] {
            b.rod(
                vec3(0.011, y, 0.0025),
                vec3(0.021, y, 0.0025),
                0.00046,
                THREAD,
                6,
            );
        }
        b.disc(PIN, Y, 0.00183, 0.206, HIDE);
        for y in [-0.093, -0.077, 0.077, 0.093] {
            b.disc(PIN + Y * y, Y, 0.0023, 0.0045, BRASS);
        }
        b.hinge(PIN, Y, PI, |b| {
            leaf(b, -1.);
            b.at(vec3(-W * 0.5, 0., 0.00166), ry(PI), |b| {
                let start = b.m.vertices.len();
                foil(b);
                // The relief is a thin embossing in the leather.
                for v in &mut b.m.vertices[start..] {
                    v.p[2] *= 0.21;
                    v.n[2] /= 0.21;
                    v.n = Vec3::from(v.n).normalize().to_array();
                }
            });
        });
    });
}
