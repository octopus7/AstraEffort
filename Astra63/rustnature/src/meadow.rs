//! Blade tips and petals have individual rest positions. Correlated wind
//! affects their free ends while stems stay rooted on the sampled bank.
use crate::{catalog::Model, mesh::*, terrain::*};
use glam::*;
use std::f32::consts::TAU;
const Y: Vec3 = Vec3::Y;
fn dir(a: f32) -> Vec3 {
    vec3(a.cos(), 0., a.sin())
}
fn stem(m: &mut Mesh, foot: Vec3, tip: Vec3, r: f32, color: Vec3, drift: Vec4) {
    for v in [Vec3::X, Vec3::Z] {
        let n = Y.cross(v);
        let at = |u: f32, t: f32| {
            V::new(
                foot.lerp(tip, t) + v * ((2. * u - 1.) * r * (1. - 0.41 * t)),
                n,
                vec2(u, t),
                color,
                Mat::Blade,
            )
            .motion(vec4(-1., drift.y * t, drift.z, drift.w))
        };
        m.panel([at(0., 0.), at(1., 0.), at(1., 1.), at(0., 1.)]);
    }
}

pub fn tuft(m: &mut Mesh, q: Vec2, size: f32, broad: bool, rng: &mut Rng) {
    let p = ground(q) - Y * (size * 0.136 + 0.006);
    let phase = rng.unit() * TAU;
    let shade = noise(q * 0.73 + 3.2);
    let (light, shadow) = if broad {
        (rgb(0xb4ca44), rgb(0x455a20))
    } else {
        (rgb(0xc4d14b), rgb(0x647c30))
    };
    let color = rgb(0x79a03c).lerp(light, shade * 1.05);
    let dir_slope = if broad { normal(q.x, q.y) } else { Y };
    let pieces = if broad { 10 } else { 5 };
    for i in 0..pieces {
        let angle = phase + 2.4 * i as f32 + rng.range(-0.26, 0.26);
        let d = dir(angle);
        let side = d.cross(Y);
        let u = i as f32 / pieces as f32;
        let h = size * rng.range(0.76, 1.19) * (1. - 0.37 * u);
        let length = size * (0.17 + 0.69 * u);
        let w = h * if broad {
            rng.range(0.102, 0.205)
        } else {
            rng.range(0.066, 0.163)
        };
        let root = p + d * (size * 0.08 * u);
        let cl = color.lerp(light, rng.unit()) * rng.range(0.83, 1.07);
        let curl = rng.range(0.72, 1.18);
        let at = |s: f32, t: f32| {
            let axis = dir_slope.lerp(Y, 0.78).normalize();
            let fan = (1. - t) * (0.56 + 2.44 * t);
            let bend = (1.66 * t - 0.74 * t * t - curl * u * 0.56 * t.powi(3)) * h;
            let centre = root + axis * bend + d * length * t.powf(1.59) + side * t * t * h * 0.114;
            let n = (axis * 0.86 - d * (0.88 - 1.34 * t) + side * (s * 0.35)).normalize();
            let c = shadow.lerp(cl, smooth(0., 0.88, t) * 0.89 + 0.081);
            V::new(
                centre + side * s * fan * w,
                n,
                vec2(0.5 + s * 0.5, t),
                c,
                Mat::Blade,
            )
            .motion(vec4(-1., h * 0.163 * t * t, phase + u, 0.34))
        };
        let mut prev = [at(-1., 0.), at(1., 0.)];
        for t in if broad {
            &[0.31, 0.66, 0.843][..]
        } else {
            &[0.53]
        } {
            let next = [at(-1., *t), at(1., *t)];
            m.panel([prev[0], prev[1], next[1], next[0]]);
            prev = next;
        }
        m.tri(prev[0], prev[1], at(0., 1.));
    }
}
fn daisy(m: &mut Mesh, p: Vec3, size: f32, color: Vec3, rng: &mut Rng) {
    let a = rng.unit() * TAU;
    let top = p + Y * size + dir(a) * size * 0.14;
    let drift = vec4(-1., size * 0.182, a, 0.21);
    stem(m, p - Y * 0.026, top, 0.0045, rgb(0x6f8c31), drift);
    let n = (Y + dir(a) * 0.868 + Vec3::Z * 0.51).normalize();
    let (x, z) = n.any_orthonormal_pair();
    let petal = |p: Vec3, n: Vec3, c: Vec3| V::new(p, n, p.xz(), c, Mat::Flower).motion(drift);
    let r = size * rng.range(0.168, 0.26);
    for i in 0..7 {
        let (s, c) = (i as f32 / 7. * TAU).sin_cos();
        let v = x * c + z * s;
        let a = top + v * r * 0.603 + n * 0.047 * r;
        let w = v.cross(n) * r * 0.258;
        let mid = top + n * r * 0.226;
        let cap = rgb(0xffb329);
        m.panel([
            petal(top, n, color * 0.853),
            petal(a - w, n, color),
            petal(top + v * r + n * r * 0.194, n, color),
            petal(a + w, n, color),
        ]);
        m.tri(
            petal(mid, n, cap),
            petal(top + v * r * 0.246 - w * 0.55, n, cap),
            petal(top + v * r * 0.246 + w * 0.55, n, cap),
        );
    }
}
fn lupines(m: &mut Mesh, q: Vec2, rng: &mut Rng) {
    for _ in 0..5 {
        let a = rng.unit() * TAU;
        let foot = ground(q + dir(a).xz() * rng.range(0., 0.149));
        let h = rng.range(0.39, 0.688);
        let top = foot + Y * h + dir(a) * h * 0.238;
        let drift = vec4(-1., h * 0.119, a, 0.21);
        stem(m, foot - Y * 0.035, top, 0.007, rgb(0x5d8036), drift);
        for j in 0..24 {
            let t = j as f32 / 24.;
            let v = dir(a + j as f32 * 2.4);
            let u = 0.394 + t * 0.606;
            let o = foot.lerp(top, u);
            let size = h * (0.081 - 0.061 * t * t);
            let c = rgb(0x7c53ae).lerp(rgb(0xedb4ff), t * 0.95);
            let side = v.cross(Y) * size * 0.574;
            let at = |p: Vec3| {
                V::new(p, (v + Y).normalize(), p.xy(), c, Mat::Flower).motion(vec4(
                    -1.,
                    drift.y * u,
                    a,
                    drift.w,
                ))
            };
            let b = o + v * size * 0.56 + Y * size * 0.66;
            m.panel([
                at(o),
                at(b + side),
                at(o + v * size + Y * 1.37 * size),
                at(b - side),
            ]);
        }
    }
}
fn cushion(m: &mut Mesh, q: Vec2, r: f32, rng: &mut Rng) {
    let base = ground(q) - Y * r * 0.16;
    let green = rgb(0x436739).lerp(rgb(0x738e24), rng.unit());
    for (i, (scale, angle)) in [(1., 1.6), (0.75, 3.72), (0.61, 0.04)]
        .into_iter()
        .enumerate()
    {
        let p = base + dir(angle) * r * if i > 0 { 0.78 } else { 0. } + Y * r * 0.25;
        let s = r * scale;
        m.rock(
            p,
            vec3(0.78, 0.78, 0.73) * s,
            Quat::IDENTITY,
            angle,
            green * 0.739,
            Mat::Moss,
        );
        for j in 0..58 {
            let a = j as f32 * 2.4;
            let e = rng.range(-0.18, 1.52);
            let d = dir(a);
            let n = Y * e.sin() + d * e.cos();
            let center = p + s * 0.805 * n;
            let tangent = d * e.sin() - Y * e.cos();
            let w = d.cross(Y) * s * rng.range(0.148, 0.198);
            let c =
                green.lerp(rgb(0xd3dc46), smooth(0.23, 1., n.y) * 0.77) * rng.range(0.88, 1.135);
            let v = |p: Vec3, u: f32, t: f32| {
                V::new(p, n.lerp(Y, 0.37).normalize(), vec2(u, t), c, Mat::Leaf).motion(vec4(
                    -1.,
                    s * t * 0.035,
                    angle,
                    0.22,
                ))
            };
            let a = center - tangent * 0.148 * s;
            let b = center + 0.363 * s * tangent + 0.051 * s * n;
            let mid = center + 0.097 * s * n + tangent * 0.16 * s;
            let left = v(mid - w, 0., 0.49);
            let right = v(mid + w, 1., 0.49);
            let lo = v(a, 0.5, 0.);
            let tip = v(b, 0.5, 1.);
            let vein = v(mid + n * 0.072 * s, 0.5, 0.49);
            for (sign, edge) in [(-1., left), (1., right)] {
                let shoulder = v(
                    mid + w * sign * 0.739 + tangent * 0.133 * s,
                    0.5 + sign * 0.373,
                    0.773,
                );
                m.tri(lo, edge, vein);
                m.tri(edge, shoulder, vein);
                m.tri(vein, shoulder, tip);
            }
        }
    }
}
fn beds(details: &mut Vec<Model>) -> Vec<Model> {
    let mut out = Vec::new();
    let rng = &mut Rng::new(612);
    let ax = dir(-0.17);
    let az = ax.cross(Y);
    let origin = Vec3::ZERO;
    for row in [-1., 1.] {
        let mut m = Mesh::default();
        let rot = Quat::from_rotation_y(0.17);
        let point = |x: f32, z: f32| origin + ax * x + az * z;
        m.block(
            origin - Y * 0.23,
            vec3(1.55, 0.466, 1.33),
            rot,
            rgb(0x74462b),
            Mat::Soil,
        );
        for s in [-1., 1.] {
            for y in [-0.17, 0.015] {
                let p = Y * y;
                m.beam(
                    point(-0.83, s * 0.68) + p,
                    point(0.83, s * 0.68) + p,
                    0.06,
                    0.18,
                    rgb(0xad7844),
                    Mat::Wood,
                );
                m.beam(
                    point(s * 0.79, -0.666) + p,
                    point(s * 0.79, 0.666) + p,
                    0.06,
                    0.18,
                    rgb(0xbb8957),
                    Mat::Wood,
                );
            }
            for a in [-1., 0., 1.] {
                let p = point(a * 0.811, s * 0.706);
                m.beam(
                    p - Y * 0.36,
                    p + Y * 0.149,
                    0.074,
                    0.078,
                    rgb(0xcf9861),
                    Mat::Wood,
                );
            }
        }
        for iz in -1..=1 {
            for ix in -1..=1 {
                let p = point(ix as f32 * 0.471, iz as f32 * 0.401);
                let start = m.vertices.len();
                if row < 0. {
                    let s = rng.range(0.132, 0.164);
                    m.rock(
                        p + Y * s * 0.85,
                        Vec3::splat(s * 0.751),
                        rot,
                        rng.range(0., 9.),
                        rgb(0xa3cb48),
                        Mat::Moss,
                    );
                    for i in 0..13 {
                        let d = dir(i as f32 * 2.4);
                        let t = i as f32 / 13.;
                        let c = rgb(0x477b37).lerp(rgb(0xc4de64), t);
                        let surface = |u: f32, v: f32| {
                            let w = d.cross(Y) * s * 0.528 * u;
                            let mid = p
                                + Y * s * (0.136 + v * (0.9 + t))
                                + d * s * (0.37 + v * 1.49 * (1. - t) - v * v * (0.53 - 0.26 * t));
                            V::new(
                                mid + w * (0.54 + 0.48 * v),
                                (d + Y * (0.22 + v)).normalize(),
                                vec2(u * 0.5 + 0.5, v),
                                c,
                                Mat::Leaf,
                            )
                        };
                        m.panel([
                            surface(-1., 0.),
                            surface(1., 0.),
                            surface(1., 0.66),
                            surface(-1., 0.66),
                        ]);
                        m.tri(surface(-1., 0.66), surface(1., 0.66), surface(0., 1.));
                    }
                } else {
                    m.cylinder(p, p + Y * 0.706, 0.018, 0.014, 6, rgb(0xa87745), Mat::Wood);
                    for j in 0..8 {
                        let o = p + Y * rng.range(0.147, 0.552);
                        let d = dir(j as f32 * 2.4);
                        let b = o + d * rng.range(0.095, 0.188) + Y * 0.061;
                        m.cylinder(o, b, 0.008, 0.005, 5, rgb(0x578734), Mat::Moss);
                        let side = d.cross(Y) * 0.052;
                        m.quad(
                            b - d * 0.05,
                            b + side,
                            b + d * 0.082 - Y * 0.023,
                            b - side,
                            rgb(0x638c30),
                            Mat::Leaf,
                        );
                        if j % 2 == 0 {
                            let color = rgb(0xe54b22).lerp(rgb(0xffb727), rng.unit() * 0.492);
                            m.rock(
                                b - Y * 0.069,
                                Vec3::splat(0.06),
                                rot,
                                j as f32,
                                color,
                                Mat::Flower,
                            );
                        }
                    }
                }
                if ix == 0 && iz == 0 {
                    let name = if row < 0. { "Cabbage" } else { "Tomato vine" };
                    details.push(Model::sample(name, &m, start).ground(0.).view(-0.38, 0.46));
                }
            }
        }
        let name = if row < 0. {
            "Cabbage bed"
        } else {
            "Tomato bed"
        };
        out.push(Model::new(name, m).ground(-0.29).view(-0.38, 0.48));
    }
    out
}

pub fn flowers(details: &mut Vec<Model>) -> Vec<Model> {
    let mut garden = Vec::new();
    let q = WELL + vec2(0.77, 0.13);
    let floor = height(q.x, q.y);
    let mut rng = Rng::new(612);
    for (name, broad) in [("Meadow grass", false), ("Broadleaf tuft", true)] {
        let mut m = Mesh::default();
        for i in 0..if broad { 3 } else { 34 } {
            let off =
                dir(i as f32 * 2.4).xz() * (i as f32).sqrt() * if broad { 0.163 } else { 0.047 };
            let size = if broad {
                0.42 - 0.065 * i as f32
            } else {
                rng.range(0.12, 0.29)
            };
            tuft(&mut m, q + off, size, broad, &mut rng);
        }
        garden.push(Model::new(name, m).ground(floor));
    }
    for (name, hue) in [
        ("Wild lupines", 0),
        ("Field daisies", 0xfffdee),
        ("Golden daisies", 0xffca39),
    ] {
        let mut m = Mesh::default();
        if hue == 0 {
            tuft(&mut m, q, 0.38, true, &mut rng);
            lupines(&mut m, q, &mut rng);
            let mut leaves = Rng::new(6645);
            for (x, z, h) in [
                (-0.12, 0.05, 0.21),
                (0.13, -0.09, 0.23),
                (0.065, 0.11, 0.16),
            ] {
                tuft(&mut m, q + vec2(x, z), h, true, &mut leaves);
            }
        } else {
            for i in 0..11 {
                let foot = q + dir(i as f32 * 2.4).xz() * (i as f32).sqrt() * 0.059;
                let h = rng.range(0.16, 0.295);
                let tint = if i % 4 == 1 && hue == 0xfffdee {
                    0xfaa59b
                } else {
                    hue
                };
                let start = m.vertices.len();
                daisy(&mut m, ground(foot), h, rgb(tint), &mut rng);
                tuft(&mut m, foot, 0.124, i % 3 == 0, &mut rng);
                if i == 1 && hue == 0xfffdee {
                    details.push(
                        Model::sample("Pink daisy", &m, start)
                            .ground(floor)
                            .view(0.3, 0.74),
                    );
                }
            }
        }
        let pitch = if hue == 0 { 0.32 } else { 0.53 };
        garden.push(Model::new(name, m).ground(floor).view(-0.27, pitch));
    }
    {
        let mut m = Mesh::default();
        cushion(&mut m, q, 0.66, &mut rng);
        garden.push(
            Model::new("Cushion bush", m)
                .ground(floor - 0.04)
                .view(0.36, 0.35),
        );
    }
    garden.extend(beds(details));
    garden
}
