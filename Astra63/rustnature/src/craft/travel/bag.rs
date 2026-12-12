//! Canvas pack with leather harness, bound pockets and a rolled wool blanket.
use super::*;
const GOLDEN: Finish = Finish(0xc98434, Mat::Canvas);
const MOSS: Finish = Finish(0x3b7562, Mat::Canvas);
const FLAP: Finish = Finish(0xa6522b, Mat::Leather);
const TRIM: Finish = Finish(0x603320, Mat::Leather);

/// A sack expands behind the tight leather bands and puckers at the seam.
/// Keep the angular parameter continuous so the piping traces the same edge.
fn sack(center: Vec3, size: Vec3, a: f32, t: f32) -> Vec3 {
    let softness = (0.09 + 0.91 * (t * PI).sin().max(0.).powf(0.183)).min(1.);
    let (s, c) = a.sin_cos();
    let curve = |v: f32| v.signum() * v.abs().powf(0.52);
    let fold = (5. * a + 17.42 * t).sin() * 0.014 + (8. * a - 13.2 * t).sin() * 0.023;
    let pinch = fold * (0.39 + 0.66 * (t * TAU).cos().abs());
    let x = curve(c) * (1. - 0.086 * t + pinch) * softness;
    let z = curve(s) * (1. + 0.061 * t + pinch) * softness;
    center + 0.5 * size * vec3(x, 2. * t - 1., z)
}
fn pouch(b: &mut Bench, center: Vec3, size: Vec3, col: Finish) {
    let n = 36;
    let k = 16;
    let row = |j: usize| {
        let t = j as f32 / k as f32;
        (0..=n)
            .map(|i| {
                let a = TAU * (i % n) as f32 / n as f32;
                let here = |a, t| sack(center, size, a, t);
                let da = here(a + 0.008, t) - here(a - 0.008, t);
                let dt = here(a, (t + 0.012).min(1.)) - here(a, (t - 0.012).max(0.));
                let normal = dt.cross(da).normalize();
                let uv = vec2(
                    TAU * (size.x + size.z) * 0.25 * i as f32 / n as f32,
                    t * size.y,
                );
                let edge = 0.83 + 0.21 * (t * PI).sin() + 0.018 * (a * 7. + t * 9.32).sin();
                let tint = col.tint(edge);
                tint.vertex(here(a, t), normal, uv)
            })
            .collect::<Vec<_>>()
    };
    let mut prev = row(0);
    for j in 1..=k {
        let next = row(j);
        for i in 0..n {
            b.m.panel([prev[i], next[i], next[i + 1], prev[i + 1]]);
            if j == 1 || j == k {
                let r = if j == 1 { &prev } else { &next };
                let sign = if j == 1 { -1. } else { 1. };
                b.m.face(
                    center + Y * 0.5 * size.y * sign,
                    r[i].p,
                    r[i + 1].p,
                    col.color(),
                    col.1,
                );
            }
        }
        prev = next;
    }
    for t in [0.127, 0.828] {
        let path = (0..=n)
            .map(|i| sack(center, size, TAU * (i % n) as f32 / n as f32, t))
            .collect::<Vec<_>>();
        b.tube(&path, 0.00273, col.tint(0.64), 6);
    }
}

fn buckle(b: &mut Bench, p: Vec3, width: f32) {
    let h = width * 0.89;
    b.at(p, Quat::IDENTITY, |b| {
        for s in [-1., 1.] {
            b.rod(
                vec3(-width, h * s, 0.),
                vec3(width, s * h, 0.),
                width * 0.176,
                BRASS,
                8,
            );
            b.rod(
                vec3(s * width, -h, 0.),
                vec3(s * width, h, 0.),
                width * 0.157,
                BRASS,
                8,
            );
            for t in [-1., 1.] {
                b.ball(
                    vec3(s * width, t * h, 0.),
                    Vec3::splat(width * 0.195),
                    BRASS,
                    8,
                );
            }
        }
        b.rod(
            vec3(-width, 0., -0.004),
            vec3(width, 0., -0.004),
            width * 0.14,
            AGED,
            8,
        );
        b.rod(
            vec3(0., 0., 0.),
            vec3(0., h * 1.14, 0.005),
            width * 0.105,
            LIGHT,
            7,
        );
    });
}

fn fastening(b: &mut Bench, width: f32, height: f32) {
    let bottom = -height;
    let points = [
        vec2(-width, height * 0.38),
        vec2(width, height * 0.38),
        vec2(width, bottom + width * 0.91),
        vec2(0., bottom),
        vec2(-width, bottom + width * 0.91),
    ];
    b.plate(O, &points, 0.007, 0.0017, LEATHER);
    for i in 0..3 {
        b.pin(
            vec3(0., bottom * (0.39 + 0.17 * i as f32), 0.0034),
            Z,
            0.00168,
            EDGE,
        );
    }
    for s in [-1., 1.] {
        b.stitch(
            vec3(width * 0.72 * s, height * 0.33, 0.00365),
            vec3(width * 0.72 * s, bottom + width, 0.00365),
            0.007,
            THREAD,
        );
    }
    buckle(b, vec3(0., 0., 0.007), width * 1.33);
}
fn patch(b: &mut Bench) {
    // Stitched mountain badge, made from a stamped border and two cloth peaks.
    b.disc(O, Z, 0.043, 0.006, TRIM);
    b.disc(Z * 0.0035, Z, 0.0374, 0.003, MOSS.tint(0.7));
    b.ring(Z * 0.006, Z, 0.0364, 0.00175, THREAD);
    let point = |x, y| vec3(x, y, 0.0064);
    b.m.face(
        point(-0.028, -0.016),
        point(-0.01, 0.018),
        point(0.01, -0.016),
        IVORY.color(),
        IVORY.1,
    );
    b.m.face(
        point(-0.004, -0.016),
        point(0.013, 0.009),
        point(0.026, -0.016),
        GOLDEN.color(),
        GOLDEN.1,
    );
    b.disc(vec3(0.011, 0.018, 0.006), Z, 0.0053, 0.0015, RED);
}

fn blanket(b: &mut Bench) {
    let moss = Finish(0x497869, Mat::Canvas);
    b.turn(
        O,
        X,
        &[
            (0., -0.303),
            (0.062, -0.303),
            (0.074, -0.298),
            (0.08, -0.278),
            (0.078, -0.178),
            (0.081, 0.),
            (0.078, 0.178),
            (0.080, 0.278),
            (0.074, 0.298),
            (0.062, 0.303),
            (0., 0.303),
        ],
        moss,
        32,
    );
    for side in [-1., 1.] {
        let path = (0..=124)
            .map(|i| {
                let t = i as f32 / 124.;
                let a = t * TAU * 3.15;
                let dir = Y * a.cos() + Z * a.sin();
                X * side * 0.303 + dir * (0.005 + 0.063 * t)
            })
            .collect::<Vec<_>>();
        b.tube(&path, 0.0051, moss.tint(0.67), 6);
        for (offset, span, tint) in [
            (0.237, 0.017, IVORY),
            (0.258, 0.007, GOLDEN),
            (0.269, 0.004, IVORY),
        ] {
            b.disc(X * offset * side, X, 0.0805, span, tint);
        }
        let x = side * 0.136;
        b.turn(
            X * x,
            X,
            &[
                (0.076, -0.021),
                (0.083, -0.021),
                (0.084, 0.021),
                (0.076, 0.021),
            ],
            TRIM,
            32,
        );
        b.turn(
            X * x,
            X,
            &[
                (0.083, -0.015),
                (0.085, -0.015),
                (0.085, 0.015),
                (0.083, 0.015),
            ],
            LEATHER,
            32,
        );
        b.pin(
            vec3(x, 0.062, 0.059),
            vec3(0., 0.73, 0.683).normalize(),
            0.0064,
            BRASS,
        );
    }
}

fn flask(b: &mut Bench) {
    let blue = Finish(0x276582, Mat::Enamel);
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.05, 0.),
            (0.068, 0.014),
            (0.071, 0.034),
            (0.071, 0.205),
            (0.065, 0.22),
            (0.034, 0.241),
            (0.034, 0.261),
            (0., 0.261),
        ],
        blue,
        24,
    );
    b.disc(Y * 0.258, Y, 0.041, 0.024, BRASS);
    b.disc(Y * 0.279, Y, 0.033, 0.019, WALNUT);
    b.ring(Y * 0.298, Z, 0.019, 0.004, AGED);
    b.disc(Y * 0.101, Y, 0.0734, 0.084, TRIM);
    for height in [0.074, 0.132] {
        b.ring(Y * height, Y, 0.073, 0.002, THREAD);
    }
}
pub(super) fn make(b: &mut Bench) {
    let center = vec3(0., 0.295, 0.);
    let size = vec3(0.478, 0.573, 0.313);
    pouch(b, center, size, GOLDEN);
    pouch(b, vec3(0., 0.075, 0.), vec3(0.478, 0.15, 0.325), TRIM);
    // The two broad shoulder loops trace the curved rear of the pack.
    for s in [-1., 1.] {
        let x = 0.127 * s;
        let path = [
            (0.115, -0.117),
            (0.138, -0.188),
            (0.215, -0.263),
            (0.344, -0.291),
            (0.426, -0.265),
            (0.484, -0.209),
            (0.51, -0.164),
            (0.519, -0.112),
        ]
        .map(|(y, z)| vec3(x * (0.84 + 0.56 * (y - 0.2)), y, z));
        b.band(&path, X, 0.067, 0.024, TRIM);
        b.band(&path.map(|p| p - 0.011 * Z), X, 0.051, 0.011, MOSS);
        for (a, z) in [(0.103, -0.18), (0.135, -0.215)] {
            b.block(
                vec3(s * a, if a < 0.11 { 0.137 } else { 0.48 }, z),
                vec3(0.08, 0.047, 0.037),
                0.008,
                TRIM,
            );
            b.pin(
                vec3(s * a, if a < 0.11 { 0.137 } else { 0.48 }, z - 0.019),
                -Z,
                0.009,
                BRASS,
            );
        }
    }
    b.at(vec3(0., 0.617, -0.039), ry(0.028), blanket);
    // Overhanging leather flap, followed by the reinforced front panel.
    let flap = [
        (0.479, -0.145),
        (0.536, -0.139),
        (0.577, -0.095),
        (0.582, 0.029),
        (0.564, 0.11),
        (0.533, 0.145),
        (0.471, 0.167),
        (0.391, 0.171),
    ]
    .map(|(y, z)| vec3(0., y, z));
    b.band(&flap, X, 0.413, 0.019, FLAP);
    for s in [-1., 1.] {
        b.tube(&flap.map(|p| p + X * 0.203 * s), 0.0062, TRIM, 7);
        let points = [
            (0.396, 0.1863),
            (0.452, 0.1863),
            (0.46, 0.1776),
            (0.472, 0.17665),
            (0.535, 0.1546),
            (0.57, 0.116),
            (0.5916, 0.031),
        ]
        .map(|(y, z)| vec3(0.186 * s, y, z));
        for pair in points.windows(2) {
            b.stitch(pair[0], pair[1], 0.009, THREAD);
        }
    }
    b.at(vec3(0., 0.417, 0.179), Quat::IDENTITY, |b| {
        let rim = [
            (-0.206, 0.042),
            (0.206, 0.042),
            (0.201, -0.032),
            (0.163, -0.049),
            (0., -0.066),
            (-0.163, -0.049),
            (-0.201, -0.032),
        ]
        .map(|(x, y)| vec2(x, y));
        b.plate(O, &rim, 0.014, 0.004, FLAP);
        for pair in rim[2..].windows(2) {
            let a = pair[0].extend(0.0072) + Y * 0.009;
            let d = pair[1].extend(0.0072) + Y * 0.009;
            b.stitch(a, d, 0.01, THREAD);
        }
    });
    b.at(vec3(0., 0.435, 0.188), Quat::IDENTITY, patch);
    for s in [-1., 1.] {
        let x = 0.136 * s;
        let path = [
            (0.602, 0.045),
            (0.554, 0.151),
            (0.52, 0.175),
            (0.455, 0.192),
            (0.368, 0.194),
        ]
        .map(|(y, z)| vec3(x, y, z));
        b.band(&path, X, 0.04, 0.008, TRIM);
        b.at(vec3(x, 0.386, 0.198), Quat::IDENTITY, |b| {
            fastening(b, 0.018, 0.089)
        });
    }
    // Gusseted exterior cargo pocket and an enamel canteen.
    pouch(
        b,
        vec3(0., 0.197, 0.182),
        vec3(0.307, 0.211, 0.134),
        GOLDEN.tint(0.89),
    );
    b.block(
        vec3(0., 0.274, 0.227),
        vec3(0.286, 0.085, 0.053),
        0.018,
        LEATHER,
    );
    b.stitch(
        vec3(-0.126, 0.249, 0.254),
        vec3(0.126, 0.249, 0.254),
        0.011,
        THREAD,
    );
    b.at(vec3(0., 0.235, 0.261), Quat::IDENTITY, |b| {
        fastening(b, 0.021, 0.094)
    });
    b.at(vec3(0.278, 0.141, 0.013), rz(-0.098), flask);
    b.block(
        vec3(0.219, 0.222, 0.),
        vec3(0.034, 0.136, 0.092),
        0.009,
        TRIM,
    );
    b.at(vec3(-0.244, 0.236, 0.), ry(-FRAC_PI_2), |b| {
        pouch(b, O, vec3(0.198, 0.264, 0.128), MOSS);
        b.block(
            vec3(0., 0.081, 0.049),
            vec3(0.174, 0.075, 0.053),
            0.019,
            FLAP,
        );
        b.at(vec3(0., 0.04, 0.079), Quat::IDENTITY, |b| {
            fastening(b, 0.016, 0.084)
        });
    });
}
