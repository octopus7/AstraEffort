//! A container lemon tree on hand-painted blue ceramic. Curved limbs
//! carry leaves, ripe and unripe fruit and new flower clusters.
use super::*;
fn lemon(b: &mut Bench, p: Vec3, n: Vec3, scale: f32, ripe: bool) {
    let c = if ripe {
        Finish(0xffc51c, Mat::Fruit)
    } else {
        Finish(0xacc932, Mat::Fruit)
    };
    let tip = p + n * 0.026;
    b.rod(p, tip, 0.0028, STEM, 6);
    b.at(tip, Quat::from_rotation_arc(-Y, n), |b| {
        // Smooth elliptical body and a short narrow blossom tip.
        b.surface(
            [24, 20],
            Vec2::ONE,
            O,
            |u, v| {
                let a = PI * v;
                let r = 0.0349 * a.sin().max(0.).powf(0.846) * (1. + 0.018 * (TAU * 7. * u).sin());
                let tip = 0.0068 * smooth(0.85, 1., v) - 0.0036 * smooth(0.69, 0.917, v);
                let y = 0.0442 * (1. - a.cos()) + tip;
                (dir(u * TAU) * r - Y * y) * scale
            },
            |_, v| {
                c.mix(
                    0xffe72d,
                    if ripe {
                        0.43 + 0.23 * (v * PI).sin()
                    } else {
                        0.141
                    },
                )
            },
        );
        b.ball(O, vec3(0.009, 0.004, 0.009) * scale, STEM, 10);
        for j in 0..5 {
            let d = dir(j as f32 * TAU / 5.);
            b.m.face(
                O - d.cross(Y) * 0.002,
                Y * (-0.01) + d * 0.018,
                O + d.cross(Y) * 0.002,
                rgb(0x708532),
                Mat::Blade,
            );
        }
    });
}
fn blossom(b: &mut Bench, p: Vec3, n: Vec3) {
    b.at(p, Quat::from_rotation_arc(Y, n), |b| {
        for i in 0..5 {
            b.at(O, ry(TAU * i as f32 / 5.) * rz(0.306), |b| {
                b.ball(
                    X * 0.011,
                    vec3(0.012, 0.0029, 0.0067),
                    Finish(0xfff4dd, Mat::Flower),
                    8,
                );
            })
        }
        b.ball(
            Y * 0.003,
            vec3(0.0051, 0.006, 0.0051),
            Finish(0xffb624, Mat::Flower),
            10,
        );
    });
}
pub(super) fn make(b: &mut Bench) {
    planter(b, 0.284, 0.204, Finish(0x225078, Mat::Enamel), CHINA);
    for j in 0..2 {
        let path = (0..=200)
            .map(|i| {
                let a = i as f32 * TAU / 200.;
                let t = 0.508 + 0.172 * (a * 9. + j as f32 * PI).sin();
                dir(a) * 0.204 * (0.72 + 0.15 * (t - 0.133) / 0.586) + Y * 0.284 * t
            })
            .collect::<Vec<_>>();
        b.tube(&path, 0.0042, CHINA, 6);
    }
    let mut rng = Rng::new(65171);
    for i in 0..12 {
        let p = dir(TAU * i as f32 / 12.) * rng.range(0.068, 0.12) + Y * 0.282;
        b.ball(
            p,
            vec3(0.047, 0.019, 0.038),
            MOSS.tint(rng.range(0.69, 1.13)),
            10,
        );
    }
    let base = vec3(-0.012, 0.274, 0.);
    let limb = curve(base, vec3(0.071, 0.493, -0.044), vec3(-0.046, 0.696, 0.004));
    let first = b.m.vertices.len();
    b.tube(&limb, 0.023, BARK, 12);
    for i in 0..9 {
        let p = limb[(i + 6).min(14)];
        let d = dir(0.87 + i as f32 * 2.4);
        let height = 0.14 + 0.033 * i as f32;
        let width = if i == 8 {
            0.066
        } else {
            rng.range(0.237, 0.334)
        };
        let path = curve(
            p,
            p + d * width + Y * height * 0.151,
            p + d * width + Y * height,
        );
        b.tube(&path, 0.012, BARK, 9);
        for k in 0..4 {
            let end = dir(k as f32 * 1.61 + i as f32) * 0.097 + Y * rng.range(0.043, 0.112);
            leaf(b, path[14], end, 0.035, 0.023, 0x779f31, 0.72);
        }
        for j in 0..6 {
            let base = path[3 + 2 * j];
            let outward = (d * 0.67 + dir(2.37 * j as f32 + i as f32)).normalize();
            let mid = base + outward * rng.range(0.078, 0.186) + Y * rng.range(0.012, 0.092);
            let tip = mid + outward * 0.066 + Y * rng.range(-0.044, 0.082);
            let twig = curve(base, mid, tip);
            b.tube(&twig, 0.0041, BARK, 6);
            for k in 0..7 {
                let leafdir = dir(k as f32 * 2.39 + 1.85 * j as f32 + i as f32);
                let d = leafdir * rng.range(0.091, 0.158) + Y * rng.range(-0.056, 0.083);
                let color = [0x2d682a, 0x588630, 0x186036, 0x7eab39, 0x478f48][(k + 7 * j + i) % 5];
                leaf(
                    b,
                    twig[2 + 2 * k],
                    d,
                    rng.range(0.026, 0.047),
                    rng.range(0.021, 0.047),
                    color,
                    rng.range(-0.639, 0.671),
                );
            }
            if (i + j * 2) % 5 < 2 {
                lemon(
                    b,
                    twig[11],
                    (-Y + outward * 0.419).normalize(),
                    rng.range(0.9, 1.24),
                    (i + j) % 4 != 0,
                );
            } else if j % 2 == 0 {
                for k in 0..3 {
                    let d = dir(k as f32 * 2.097 + i as f32);
                    let end = tip + d * 0.017 + Y * rng.range(0.018, 0.032);
                    b.rod(tip, end, 0.00151, STEM, 5);
                    blossom(b, end, (Y * 0.61 + d).normalize());
                }
            }
        }
    }
    windy(b, first, 1.1, 0.047, 0.);
}
