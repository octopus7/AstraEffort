//! Blade tips and petals have individual rest positions. Correlated wind
//! affects their free ends while stems stay rooted on the sampled bank.
use crate::{mesh::*, terrain::*};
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

fn tuft(m: &mut Mesh, q: Vec2, size: f32, broad: bool, rng: &mut Rng) {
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
pub fn garden(m: &mut Mesh, rng: &mut Rng, study: bool) {
    let ax = dir(-0.17);
    let az = ax.cross(Y);
    let center = vec2(8.50, -9.42);
    for row in [-1., 1.] {
        let c = center + ax.xz() * row * 0.91;
        let y = height(c.x, c.y) + 0.113;
        if study && row > 0. {
            return;
        }
        let origin = if study {
            vec3(9.37, 1.90, -13.26) + Quat::from_rotation_y(-0.73) * vec3(1.37, 0.118, 2.71)
        } else {
            vec3(c.x, y, c.y)
        };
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
            }
        }
    }
}
pub fn build(m: &mut Mesh) {
    let rng = &mut Rng::new(612);
    garden(m, rng, false);
    for _ in 0..14400 {
        let q = vec2(rng.range(-15., 15.), rng.range(-20.6, 8.85));
        if turf(q.x, q.y) < 0.41 || clearance(q.x, q.y) < 0.055 || in_garden(q) {
            continue;
        }
        let amount = noise(q * 0.846);
        if amount < 0.46 && rng.unit() > 0.24 {
            continue;
        }
        let scale = (0.042 + amount * 0.158) * rng.range(0.59, 1.32);
        tuft(m, q, scale, false, rng);
    }
    for near in [false, true] {
        for _ in 0..520 {
            let x = rng.range(-13., 13.);
            let across = if near {
                rng.range(0.77, 2.21)
            } else {
                rng.range(0.67, 1.13)
            };
            let z = river(x) + (if near { 1. } else { -1. }) * (width(x, near) + across);
            let q = vec2(x, z);
            if trail(x, z) < 0.04 || clearance(x, z) < 0.04 || q.distance(OAK) < 0.44 {
                continue;
            }
            let broad = rng.unit() < 0.236;
            if noise(q * 1.86) < 0.37 {
                continue;
            }
            let s = if broad {
                rng.range(0.199, 0.47)
            } else {
                rng.range(0.087, 0.243)
            };
            tuft(m, q, s, broad, rng);
        }
    }
    for (x, z, r) in [
        (-6.74, -7.62, 0.66),
        (-2.59, -8.23, 0.47),
        (-2.61, -8.85, 0.32),
        (1.58, -4.61, 0.542),
        (7.59, -4.01, 0.48),
        (7.54, -3.39, 0.65),
        (7.11, -5.68, 0.433),
        (10.35, -1.32, 0.483),
        (4.42, -1.19, 0.375),
        (3.76, -1.26, 0.279),
        (-6.54, -4.12, 0.49),
        (-7.12, -4.52, 0.41),
        (-10.73, -0.82, 0.337),
        (-6.53, -0.26, 0.322),
        (-4.01, 1.43, 0.38),
        (-8.98, 0.66, 0.528),
        (-11.97, -12.36, 0.63),
        (-5.32, -14.01, 0.61),
        (-3.11, -15.72, 0.543),
        (3.12, -16.75, 0.59),
        (4.13, -12.63, 0.69),
        (5.07, -11.83, 0.436),
        (13.21, -10.25, 0.414),
        (-9.7, 3.52, 0.49),
        (-5.45, 4.65, 0.627),
        (11.51, 1.008, 0.434),
        (2.86, 7.69, 0.77),
        (-0.46, 5.01, 0.437),
    ] {
        cushion(m, vec2(x, z), r, rng);
    }
    for _ in 0..134 {
        let q = vec2(rng.range(-22., 22.), rng.range(-24., 10.));
        if q.distance(OAK) < 2.31 || in_garden(q) || q.distance(vec2(-9.3, -1.05)) < 2.2 {
            continue;
        }
        if q.x.abs() < 10. && q.y > -16. && q.y < 6.2 {
            continue;
        }
        if trail(q.x, q.y) < 0.53 || shore(q.x, q.y) < 1.11 || clearance(q.x, q.y) < 0.6 {
            continue;
        }
        let r = rng.range(0.381, 1.1);
        cushion(m, q, r, rng);
    }
    for (x, z) in [
        (-6.31, -4.48),
        (-7.82, -1.18),
        (-8.97, 2.61),
        (-2.45, 2.03),
        (-0.87, 3.93),
        (1.49, 5.67),
        (7.82, -0.123),
        (10.2, 0.145),
        (1.29, -4.36),
        (-6.421, -6.12),
        (-3.41, -11.56),
        (3.49, -11.92),
        (10.58, -8.579),
    ] {
        let q = vec2(x, z);
        tuft(m, q, 0.38, true, rng);
        lupines(m, q, rng);
    }
    let mut bank_rng = Rng::new(6645);
    for near in [true, false] {
        for _ in 0..107 {
            let x = bank_rng.range(-12.53, -6.95);
            let gap = bank_rng.range(0.31, 0.794);
            let z = river(x)
                + if near {
                    width(x, true) + gap
                } else {
                    -width(x, false) - gap
                };
            if noise(vec2(x * 1.66, z * 0.805)) > 0.29 {
                let h = bank_rng.range(0.179, 0.41);
                tuft(m, vec2(x, z), h, true, &mut bank_rng);
            }
        }
    }
    for _ in 0..480 {
        let center = vec2(rng.range(-13., 13.), rng.range(-18., 7.891));
        if turf(center.x, center.y) < 0.714
            || clearance(center.x, center.y) < 0.12
            || in_garden(center)
        {
            continue;
        }
        let hue = match (rng.unit() * 9.) as usize {
            0 => rgb(0xffca39),
            1 => rgb(0xfaa59b),
            _ => rgb(0xfffdee),
        };
        let n = if center.x.abs() < 10. { 8 } else { 4 };
        for _ in 0..n {
            let q = center + dir(rng.unit() * TAU).xz() * rng.range(0., 0.319);
            if turf(q.x, q.y) < 0.31 || in_garden(q) {
                continue;
            }
            let h = rng.range(0.115, 0.283);
            daisy(m, ground(q), h, hue, rng);
        }
        tuft(m, center, rng.range(0.169, 0.28), true, rng);
    }
}
fn in_garden(q: Vec2) -> bool {
    let p = Mat2::from_angle(0.17) * (q - vec2(8.50, -9.42));
    p.x.abs() < 1.82 && p.y.abs() < 0.76
}
