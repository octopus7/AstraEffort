//! Lily basin. Three articulated fish follow independent paths, with a
//! travelling bend along each spine and linear weights between vertebrae.
use super::*;
const LEVEL: f32 = 0.301;
const DEPTH: f32 = 0.209;
const BONES: usize = 10;
const STEP: f32 = 0.041;
const FIN: Finish = Finish(0xffdfaa, Mat::Petal);
fn skin(b: &mut Bench, index: usize) {
    let start = b.m.vertices.len();
    let red = Finish([0xf45623, 0xf9a11a, 0xfd5326][index], Mat::Fruit);
    let white = Finish(0xfff0d8, Mat::Fruit);
    let dark = Finish(0x1a2938, Mat::Fruit);
    let p = Y * DEPTH;
    b.surface(
        [32, 36],
        Vec2::ONE,
        O,
        |u, t| {
            let a = -u * TAU;
            let w = (PI * t).sin().max(0.).powf(0.72) * (1.47 - 0.944 * t);
            p + vec3(a.cos() * w * 0.052, a.sin() * w * 0.053, 0.149 - t * 0.313)
        },
        |u, t| {
            let a = -TAU * u;
            let s = (t * 19. + a.cos() * 1.58 + index as f32).sin()
                + (8.3 * a + 6.32 * t).sin() * 0.231;
            let pale = if index == 1 {
                red.mix(0xffdb44, 0.56)
            } else {
                white
            };
            let paint = if s > 0. || t < 0.126 {
                red
            } else if s < -0.838 && index != 0 {
                dark
            } else {
                pale
            };
            paint.mix(0xffe4c9, 0.3176 * (1. - a.sin()))
        },
    );
    for s in [-1., 1.] {
        let eye = p + vec3(s * 0.038, 0.013, 0.105);
        b.ball(eye, Vec3::splat(0.009), BRASS, 12);
        b.ball(
            eye + vec3(s * 0.003, 0.004, 0.003),
            Vec3::splat(0.0064),
            dark,
            12,
        );
        b.ball(
            eye + vec3(s * 0.003, 0.009, 0.005),
            Vec3::splat(0.0028),
            white,
            8,
        );
        b.surface(
            [6, 8],
            Vec2::ONE,
            Y,
            |u, v| {
                let d = vec3(
                    s * (0.04 + 0.064 * v),
                    -0.009 - 0.012 * v,
                    0.049 - v * (0.061 + 0.052 * u),
                );
                p + d + Y * (0.009 * (u * 4.).sin() + 0.003 * (u * 31.).cos() * v)
            },
            |_, v| red.mix(0xffe7b3, v),
        );
        // A forked, slightly splayed caudal fin.
        b.surface(
            [8, 8],
            Vec2::ONE,
            X * s,
            |u, v| {
                p + vec3(
                    0.011 * s * u * v,
                    0.084 * s * u * v + 0.003 * (16. * u).sin() * v,
                    -0.124 - v * (0.066 + 0.045 * u - 0.026 * u.powi(6)),
                )
            },
            |_, v| red.mix(0xffe2b5, v),
        );
    }
    b.surface(
        [15, 2],
        Vec2::ONE,
        X,
        |u, v| {
            p + vec3(
                v * 0.008,
                0.019 + (0.036 + v * 0.014) * (PI * u).sin(),
                0.069 - 0.176 * u,
            )
        },
        |_, _| FIN,
    );
    for v in &mut b.m.vertices[start..] {
        let f = ((0.149 - v.p[2]) / STEP).clamp(0., (BONES - 1) as f32);
        let slot = (index * BONES) as f32 + f.floor();
        v.motion = [-8., slot, slot + 1., f.fract()];
    }
}
fn spine(t: f32, i: usize, out: &mut Vec<Mat4>) {
    let a = 1.167 + t * 0.434 + TAU * i as f32 / 3. + 0.171 * (t * 0.618 + i as f32 * 1.92).sin();
    let r = 0.313 + 0.079 * (1.21 * a + 3.914 * i as f32).sin();
    let mut origin = dir(a) * r + Y * (DEPTH + 0.013 * (1.9 * t + i as f32).cos());
    let phase = t * 4.72 + 2.7 * i as f32;
    for j in 0..BONES {
        let u = j as f32 / (BONES - 1) as f32;
        let bend = (0.048 + 0.597 * u.powi(2)) * (phase - 7.7 * u).sin();
        let yaw = ry(-a + u * 0.852 + bend);
        let p = vec3(0., DEPTH, 0.149 - j as f32 * STEP);
        out.push(Mat4::from_rotation_translation(yaw, origin - yaw * p));
        origin -= yaw * Z * STEP;
    }
}
pub(super) fn pose(t: f32, _a: f32, out: &mut Vec<Mat4>) {
    for i in 0..3 {
        spine(t, i, out);
    }
}

fn bloom(b: &mut Bench, p: Vec3, scale: f32) {
    let yellow = Finish(0xffad0a, Mat::Flower);
    b.ball(p, vec3(0.019, 0.026, 0.019) * scale, yellow, 18);
    for i in 0..22 {
        let d = dir(TAU * i as f32 / 22.);
        let end = p + scale * (d * 0.022 + Y * (0.032 + 0.006 * (i % 2) as f32));
        b.rod(p, end, 0.0018 * scale, CHINA, 5);
        b.ball(end, Vec3::splat(0.0032 * scale), yellow, 7);
    }
    for j in 0..3 {
        let layer = j as f32;
        for i in 0..9 {
            let d = dir(TAU * (i as f32 + layer * 0.5) / 9.);
            let tangent = Y.cross(d);
            let anchor = p + d * (0.026 - layer * 0.006) * scale;
            let rise = 0.196 + layer * 0.419;
            b.hinge(anchor, -tangent, 1.05 - 0.354 * layer, |b| {
                b.surface(
                    [6, 10],
                    Vec2::ONE,
                    Y,
                    |u, v| {
                        let x = (u - 0.5) * 2.;
                        let w = (PI * v).sin().max(0.).powf(0.691);
                        anchor
                            + scale
                                * (tangent * x * w * 0.028
                                    + d * (0.092 * v * rise.cos())
                                    + Y * (0.092 * v * rise.sin() - 0.009 * w
                                        + 0.018 * v * v
                                        + 0.009 * x * x * w))
                    },
                    |_, v| Finish(0xfff5dd, Mat::Petal).mix(0xf05990, v * v),
                );
            });
        }
    }
}
fn pad(b: &mut Bench, p: Vec3, r: f32, theta: f32) {
    let paint = Finish(0x4d873f, Mat::Blade);
    let point = |u: f32, v: f32| {
        let a = theta + u * (TAU - 0.273);
        let wave = 0.032 * (11. * a).sin();
        p + dir(a) * (r * (1. + wave) * v) + Y * r * (0.017 + 0.054 * v * v + wave * v)
    };
    b.surface([39, 6], Vec2::ONE, Y, point, |u, v| {
        paint.mix(0xbcd753, (1. - v) * 0.35 + 0.11 * (u * 12.).sin())
    });
    for i in 0..14 {
        let u = i as f32 / 14.;
        b.tube(
            &(0..7).map(|j| point(u, j as f32 / 7.)).collect::<Vec<_>>(),
            0.008 * r,
            paint.mix(0xadd85e, 0.561),
            5,
        );
    }
}
pub(super) fn make(b: &mut Bench) {
    let glaze = Finish(0x204e57, Mat::Enamel);
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.402, 0.),
            (0.42, 0.021),
            (0.441, 0.048),
            (0.562, 0.143),
            (0.607, 0.282),
            (0.609, 0.341),
            (0.572, 0.341),
            (0.568, 0.28),
            (0.526, 0.162),
            (0.413, 0.065),
            (0., 0.065),
        ],
        glaze,
        72,
    );
    b.ring(Y * 0.335, Y, 0.592, 0.022, glaze.mix(0xffffcc, 0.13));
    for (h, r) in [(0.034, 0.426), (0.257, 0.599), (0.309, 0.61)] {
        b.ring(Y * h, Y, r, 0.006, BRASS);
    }
    let mut rng = Rng::new(10117);
    b.disc(Y * 0.062, Y, 0.427, 0.017, Finish(0x416a6b, Mat::Stone));
    for i in 0..144 {
        let d = dir(i as f32 * 2.4);
        let r = (i as f32 / 144.).sqrt() * 0.427;
        let pos = d * r + Y * 0.071;
        let color = [0x447071, 0x345965, 0x52807a, 0x75918a, 0x435563][i % 5];
        b.m.rock(
            pos,
            vec3(0.046, 0.023, 0.051) * rng.range(0.779, 1.161),
            ry(i as f32),
            i as f32,
            rgb(color),
            Mat::Stone,
        );
    }
    for i in 0..3 {
        skin(b, i);
    }
    let start = b.m.vertices.len();
    b.surface(
        [92, 8],
        Vec2::ONE,
        Y,
        |u, v| dir(u * TAU) * 0.575 * v + Y * LEVEL,
        |_, _| Finish(0x84e4d6, Mat::ClearGlass),
    );
    for v in &mut b.m.vertices[start..] {
        v.data = [3., 0., 0., 0.28];
    }
    for (i, (x, z, r)) in [
        (-0.211, -0.213, 0.157),
        (-0.358, 0.003, 0.138),
        (-0.371, -0.264, 0.092),
        (-0.171, -0.406, 0.101),
        (0.03, -0.382, 0.073),
        (0.33, 0.176, 0.125),
        (0.154, 0.298, 0.096),
        (0.271, 0.343, 0.068),
    ]
    .into_iter()
    .enumerate()
    {
        pad(
            b,
            vec3(x, LEVEL + 0.003 * i as f32, z),
            r,
            i as f32 * 2.1 + 0.87,
        );
    }
    bloom(b, vec3(-0.248, LEVEL + 0.038, -0.14), 1.23);
    bloom(b, vec3(0.282, LEVEL + 0.042, 0.228), 0.78);
}

#[test]
fn spines_remain_submerged_and_connected() {
    let mut joints = Vec::new();
    for k in 0..1000 {
        joints.clear();
        pose(k as f32 * 0.064, 0., &mut joints);
        for chain in joints.as_chunks::<BONES>().0 {
            for (j, link) in chain.windows(2).enumerate() {
                let pivot = vec3(0., DEPTH, 0.149 - (j + 1) as f32 * STEP);
                let p = link[0].transform_point3(pivot);
                assert!(p.distance(link[1].transform_point3(pivot)) < 1e-5);
                assert!(p.xz().length() < 0.507 && p.y + 0.068 < LEVEL);
            }
        }
    }
}
