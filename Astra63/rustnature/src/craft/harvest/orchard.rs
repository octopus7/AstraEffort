//! A dwarf orchard and a two-part apple. The flesh terminates on the
//! same meridians as the skin so a sliced half keeps its pinched ends.
use super::*;
const R: f32 = 0.046;
const BARK: Finish = Finish(0x795039, Mat::Bark);
fn contour(a: f32, t: f32) -> Vec2 {
    let (s, c) = ((t - 0.5) * PI).sin_cos();
    let lobe = (a * 5. + 0.8 * t).cos();
    let r = c.max(0.).powf(0.84) * (0.961 + 0.127 * s + 0.021 * lobe);
    let h = 0.985 * s - 0.237 * s.powi(11) + 0.066 * c * s * lobe;
    vec2(r, h) * R
}
fn blush(a: f32, t: f32) -> Finish {
    let strip = 0.16 * (a * 19. + 3. * t).sin() + 0.106 * (a * 37. - 4. * t).sin();
    let light = (0.471 + 0.423 * (a - 0.311).cos() + strip) * 0.49 + 0.828 * (2. * t - 1.).powi(6);
    Finish(0xb41231, Mat::Fruit)
        .mix(0xff5930, light.min(1.))
        .mix(0xffcd5b, smooth(0.644, 1.31, light))
}
fn study(b: &mut Bench) {
    for sign in [-1., 1.] {
        let a = if sign > 0. { FRAC_PI_2 } else { 3. * FRAC_PI_2 };
        b.hinge(-Z * R * 1.02, Y, sign * 1.304, |b| {
            b.surface(
                [84, 68],
                vec2(0.5, 1.),
                O,
                |u, t| {
                    let azimuth = a - PI * u;
                    let ry = contour(azimuth, t);
                    dir(azimuth) * ry.x + Y * ry.y
                },
                |u, t| blush(a - PI * u, t),
            );

            let flesh = |u: f32, t: f32| {
                // Radial strips keep both concavities around the stem and
                // blossom. Horizontal strips would bridge the indentations.
                let (side, v) = if u < 0.5 {
                    (1., 2. * u)
                } else {
                    (-1., 2. - 2. * u)
                };
                let p = contour(side * FRAC_PI_2, v) * t;
                let (z, h) = (side * p.x, p.y);
                let waist = z / (R * 0.156);
                let axis = h / (R * 0.257);
                let pit = (1. - ((waist.abs() - 1.).powi(2) + axis * axis)).max(0.);
                vec3(sign * R * pit * pit * 0.065, h, z)
            };
            let start = b.m.vertices.len();
            b.surface([136, 46], Vec2::ONE, -X * sign, flesh, |u, t| {
                let q = flesh(u, t) / R;
                let core = 1. - smooth(0.188, 0.332, q.z.abs() + q.y * q.y * 1.97);
                let edge = t.powi(74);
                Finish(0xfff1bf, Mat::Fruit)
                    .mix(0xe7b36d, 0.68 * core)
                    .mix(0xa35a27, (q.x.abs() * 15.).min(1.))
                    .mix(0xea7d3c, edge)
            });
            // Planar UVs keep grain continuous on the two sides of the core.
            for v in &mut b.m.vertices[start..] {
                if v.uv[1] == 0. {
                    v.n = (-sign * X).to_array();
                }
                v.uv = [0.5 + v.p[2] / (2. * R), 0.5 + v.p[1] / (2. * R)];
            }
            for hand in [-1., 1.] {
                b.at(
                    vec3(sign * 0.00103, 0., hand * 0.0071),
                    rx(-hand * 0.312),
                    |b| {
                        fruit(
                            b,
                            O,
                            24,
                            |_, v| {
                                let (s, c) = ((v - 0.5) * PI).sin_cos();
                                vec2(c * (0.00252 - 0.00092 * s), s * 0.0051)
                            },
                            |_, v| Finish(0x512119, Mat::Fruit).mix(0xac6335, v.powi(3)),
                        );
                    },
                );
            }
            if sign > 0. {
                let stem = bend(
                    vec3(0.002, 0.032, 0.),
                    vec3(0.001, 0.043, -0.001),
                    vec3(0.012, 0.060, -0.004),
                );
                b.tube(&stem, 0.00184, BARK, 12);
                b.disc(stem[14], stem[14] - stem[13], 0.0018, 0.00027, OAK);
                let leaf = stem[10] + vec3(0.008, 0.003, 0.001);
                b.rod(stem[10], leaf, 0.0009, STEM, 8);
                b.at(leaf, rx(0.826), |b| {
                    Leaf {
                        base: O,
                        span: vec3(0.054, 0.019, 0.008),
                        width: 0.016,
                        arch: 0.007,
                        color: rgb(0x518532),
                    }
                    .form(&mut b.m, 36, -0.24, 0.071, Mat::Leaf);
                });
            }
        })
    }
}

fn sprig(b: &mut Bench, id: usize) {
    let mut rng = Rng::new(66021 + id as u32 * 189);
    let tips = bend(O, vec3(0.066, 0.103, -0.039), vec3(0.144, 0.171, -0.076));
    b.tube(&tips, 0.0051, BARK, 5);
    for k in 0..14 {
        let a = k as f32 * 2.402 + id as f32;
        let span = dir(a) * rng.range(0.091, 0.17) + Y * rng.range(-0.101, 0.082);
        let color = rgb([0x91af2a, 0x54842b, 0x467129, 0x699635, 0x5b862c][(k + id) % 5]);
        Leaf {
            base: tips[1 + k],
            span,
            width: span.length() * 0.294,
            arch: rng.range(0.027, 0.064),
            color,
        }
        .broad(&mut b.m, 6, rng.range(-0.85, 0.85));
    }
    if id > 0 {
        let p = tips[5] + vec3(0.027, -0.074, 0.047);
        b.rod(tips[5], p, 0.0025, BARK, 5);
        fruit(b, p, 16, contour, |a, t| {
            blush(a, t).mix(0xffbe27, if id == 3 { 0.49 } else { 0. })
        });
    }
}
pub(super) fn models() -> (Model, Model) {
    let plot = Plot::bed(4.69, 2.027, 1, 0.136, 0.329, 0.992);
    let mut rng = Rng::new(87582);
    let mut base = Bench {
        m: plot.soil(&mut rng),
    };
    let mut sprigs: Vec<_> = (0..4)
        .map(|id| seedling(0.36, 0.124, |b| sprig(b, id)))
        .collect();
    for row in 0..3 {
        let root = plot.site(
            (row as f32 - 1.) * 0.307,
            if row == 1 { -0.14 } else { 0.061 },
        );
        let h = rng.range(1.34, 1.63);
        let stem = bend(
            root - Y * 0.054,
            root + vec3(rng.range(-0.156, 0.162), h * 0.49, -0.137),
            root + vec3(0.031, h, 0.026),
        );
        for j in 0..14 {
            base.rod(stem[j], stem[j + 1], 0.069 - 0.00391 * j as f32, BARK, 10);
        }
        for i in 0..7 {
            let d = dir(i as f32 * TAU / 7.);
            base.rod(
                root + Y * 0.17,
                root + d * 0.237 - Y * 0.054,
                0.035,
                BARK,
                8,
            );
        }
        for j in 0..13 {
            let d = dir(j as f32 * 2.399 + row as f32);
            let p = stem[5 + 9 * j / 13];
            let size = 0.438 - 0.264 * (j as f32 / 12.).powi(2);
            let tip = p + Y * rng.range(0.261, 0.38) + d * size;
            let arm = bend(p, p + d * size * 0.825 + Y * 0.072, tip);
            base.tube(&arm, 0.0146, BARK, 7);
            for k in 0..5 {
                let front = k % 2 == 0;
                let s = if front { 1. } else { -1. };
                let fork = arm[6 + k * 2];
                let offset = d.cross(Y) * s * rng.range(0.094, 0.16);
                let q = fork + offset + Y * rng.range(0.022, 0.113);
                base.rod(fork, q, 0.0061, BARK, 5);
                let id = if (k + j) % 4 == 0 {
                    0
                } else {
                    1 + (j + row * k + 2 * k) % 3
                };
                let twist =
                    ry(rng.range(-0.54, 0.54)) * Quat::from_rotation_arc(X, offset.normalize());
                plant(&mut sprigs[id], q, twist, rng.range(0.854, 1.259), &mut rng)
            }
        }
    }
    (
        bed("Apple orchard", base, sprigs, 0.538, 0.305),
        Bench::exhibit("Orchard apple", 0.185, 0.197, study)
            .interactive(["Split apple", "Close apple"]),
    )
}
