//! An arched garden trellis with twining woody stems, pinnate leaves
//! and pendent racemes. Instanced flowers sway from the suspension point.
use super::*;
use crate::instances::{Batch, Placement};
const BACK: f32 = 0.327;
const FRAME: Finish = Finish(0x417470, Mat::Metal);
fn arch(t: f32, z: f32) -> Vec3 {
    let a = t * PI;
    vec3(-1.061 * a.cos(), 1.978 + 0.694 * a.sin(), z)
}
fn rack(b: &mut Bench) {
    for s in [-1., 1.] {
        for z in [-BACK, BACK] {
            let a = vec3(1.061 * s, 0., z);
            b.block(
                a + Y * 0.112,
                vec3(0.163, 0.224, 0.163),
                0.016,
                Finish(0xa68160, Mat::Stone),
            );
            b.disc(a + Y * 0.224, Y, 0.082, 0.027, AGED);
            b.rod(a + Y * 0.223, a + Y * 1.981, 0.048, FRAME, 12);
            for y in [0.34, 1.784, 1.932] {
                b.ring(a + Y * y, Y, 0.051, 0.008, BRASS);
            }
        }
        for i in 0..6 {
            let q = vec3(1.061 * s, 0.343 + 0.293 * i as f32, 0.);
            b.rod(q - Z * BACK, q + Z * BACK, 0.018, FRAME, 8);
            if i < 5 {
                for sign in [-1., 1.] {
                    b.rod(
                        q - sign * Z * BACK,
                        q + sign * Z * BACK + Y * 0.293,
                        0.01,
                        FRAME,
                        7,
                    );
                }
            }
        }
    }
    for z in [-BACK, 0., BACK] {
        b.tube(
            &(0..=46)
                .map(|i| arch(i as f32 / 46., z))
                .collect::<Vec<_>>(),
            0.037,
            FRAME,
            10,
        );
    }
    for i in 0..17 {
        let t = i as f32 / 16.;
        let tangent = arch(t + 0.006, 0.) - arch(t - 0.006, 0.);
        let a = arch(t, 0.) + tangent.cross(-Z).normalize() * 0.048;
        b.at(a, rz(tangent.y.atan2(tangent.x)), |b| {
            b.block(O, vec3(0.09, 0.06, 0.936), 0.012, OAK)
        });
    }
}
fn foliage(b: &mut Bench, p: Vec3, d: Vec3, rng: &mut Rng) {
    let a = p + d * rng.range(0.211, 0.483) + Y * rng.range(-0.246, 0.161);
    let path = curve(p, p + d * 0.198 + Y * 0.151, a);
    b.tube(&path, 0.0053, STEM, 5);
    for (i, &q) in path.iter().enumerate().take(14).skip(2).step_by(3) {
        for s in [-1., 1.] {
            let span = (d * 0.068 + s * d.cross(Y) * 0.091) * rng.range(0.88, 1.412)
                + Y * rng.range(-0.069, 0.035);
            let c = [0x2b633c, 0x579640, 0x9ebe40, 0x408142][(i + 1) % 4];
            leaf(b, q, span, 0.038, 0.024, c, rng.range(-0.61, 0.86));
        }
    }
    leaf(b, a, d * 0.11 - Y * 0.051, 0.041, 0.034, 0x88a737, 0.42);
}
pub(super) fn make(b: &mut Bench) {
    rack(b);
    let mut rng = Rng::new(61138);
    for i in 0..4 {
        let s = if i % 2 == 0 { 1. } else { -1. };
        let z = if i < 2 { BACK } else { -BACK };
        let path = (0..=56)
            .map(|j| {
                let u = j as f32 / 56.;
                vec3(1.061 * s, 0.196 + 1.801 * u, z)
                    + dir(TAU * (4. * u + i as f32 * 0.53)) * 0.058
            })
            .collect::<Vec<_>>();
        b.tube(&path, 0.026, BARK, 8);
        for j in 0..12 {
            let d = dir(rng.unit() * TAU);
            foliage(b, path[8 + 4 * j], d, &mut rng);
        }
    }
    for j in 0..5 {
        let branch = |u: f32| {
            arch(
                u,
                -BACK + BACK * 0.5 * j as f32 + 0.086 * (16. * u + 0.68 * j as f32).sin(),
            ) + Y * 0.092
        };
        b.tube(
            &(0..=40).map(|i| branch(i as f32 / 40.)).collect::<Vec<_>>(),
            0.025,
            BARK,
            7,
        );
        for i in 0..28 {
            let u = (i as f32 + rng.unit()) / 28.;
            let d = dir(rng.unit() * TAU);
            foliage(b, branch(u), d, &mut rng);
        }
    }
}

fn pendant(seed: u32) -> Batch {
    let mut b = Bench::default();
    let mut rng = Rng::new(seed);
    let path = curve(O, vec3(0.059, 0.207, 0.043), vec3(-0.029, 0.721, 0.008));
    b.tube(&path, 0.0047, STEM, 6);
    for i in 0..38 {
        let t = i as f32 / 38.;
        let f = t * 14.;
        let j = f.floor() as usize;
        let p = path[j].lerp(path[j + 1], f.fract());
        let q = ry(i as f32 * 2.4 + rng.range(-0.141, 0.213));
        let s = (1. - 0.549 * t) * rng.range(0.82, 1.139);
        let color = Finish(0x6c42ac, Mat::Flower).mix(0xdec7fb, rng.range(0.14, 0.352) + 0.437 * t);
        b.at(p, q, |b| {
            b.rod(O, vec3(0.043, 0.027, 0.) * s, 0.0034, STEM, 4);
            b.at(vec3(0.049, 0.042, 0.) * s, rz(0.539), |b| {
                b.ball(O, vec3(0.036, 0.049, 0.043) * s, color, 7);
                b.ball(
                    vec3(0.023, 0.019, 0.) * s,
                    vec3(0.019, 0.028, 0.043) * s,
                    color.mix(0xfff3ff, 0.23),
                    6,
                );
            });
        });
    }
    windy(&mut b, 0, 0.72, 0.173, 0.41);
    Batch {
        mesh: b.m,
        copies: vec![],
    }
}
pub(super) fn flowered(mut m: Model) -> Model {
    let mut rng = Rng::new(12412);
    m.batches = (0..3).map(|i| pendant(93761 + 291 * i)).collect();
    for j in 0..5 {
        for i in 0..16 {
            if rng.unit() < 0.091 {
                continue;
            }
            let u = (i as f32 + rng.unit()) / 16.;
            let point = arch(
                u,
                -BACK + BACK * 0.5 * j as f32 + 0.086 * (16. * u + 0.68 * j as f32).sin(),
            ) + Y * 0.092;
            let scale = rng.range(0.691, 1.211) * (1.071 + 0.148 * (TAU * u).cos());
            let tint = vec4(
                rng.range(0.887, 1.24),
                rng.range(0.739, 1.151),
                rng.range(0.917, 1.141),
                rng.unit() * TAU,
            );
            let rotation = ry(rng.unit() * TAU) * rz(PI + rng.range(-0.198, 0.198));
            m.batches[(i + j) % 3].copies.push(Placement {
                origin_scale: point.extend(scale),
                rotation,
                tint,
            });
        }
    }
    m
}
