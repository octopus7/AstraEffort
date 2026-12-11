//! Bank stones form runs and little gaps. Each exposed boulder sits within
//! a lower group, with a wet skirt in the water and lichen facing upwards.
use crate::{brook::WAKES, mesh::*, terrain::*};
use glam::*;
use std::f32::consts::TAU;
fn stone(m: &mut Mesh, p: Vec3, r: Vec3, random: &mut Rng) {
    let angle = random.range(0., TAU);
    let rot = Quat::from_rotation_y(angle) * Quat::from_rotation_x(random.range(-0.33, 0.33));
    let first = m.vertices.len();
    let color = match (random.unit() * 6.) as i32 {
        0 => rgb(0x9f9492),
        1 => rgb(0x9d8b7e),
        2 => rgb(0xb29d8b),
        3 => rgb(0x958c87),
        4 => rgb(0x8e8173),
        _ => rgb(0xd1ba97),
    } * random.range(0.91, 1.12);
    m.rock(p, r, rot, random.range(0., 32.), color, Mat::Stone);
    let upstream = p.x < -6.67 && p.z > -5.35 && p.z < -0.393;
    let moss = random.range(0.08, 0.59) * if upstream { 1.67 } else { 1. };
    for v in &mut m.vertices[first..] {
        let [x, y, z] = v.p;
        let q = vec2(x, z);
        let high = y - level(x, z);
        let dark = smooth(0.152, -0.033, high);
        v.data = [
            0.38,
            (moss * smooth(0.016, 0.24, high) * v.n[1].max(0.))
                * smooth(0.15, 0.73, noise(q * 3.935)),
            dark,
            0.,
        ];
    }
    // Small, irregular cushion moss grows on the highest exposed faces.
    if upstream && r.x > 0.246 && moss > 0.33 {
        let mut sc = Rng::new(p.x.to_bits() ^ p.z.to_bits().rotate_left(15));
        let mut spots = vec![];
        for _ in 0..17 {
            let v = &m.vertices[first + ((m.vertices.len() - first) as f32 * sc.unit()) as usize];
            let pt = Vec3::from(v.p);
            if v.n[1] < 0.63 || pt.y - level(pt.x, pt.z) < 0.029 {
                continue;
            }
            let s = sc.range(0.038, 0.191) * r.x;
            let green = rgb(0x536831).lerp(rgb(0x98a642), sc.unit());
            spots.push((pt, s, green, Vec3::from(v.n)));
        }
        for (pt, s, green, n) in spots {
            m.rock(
                pt - n * 0.009,
                vec3(s, s * 0.364, s * 0.781),
                Quat::from_rotation_arc(Vec3::Y, n.normalize()),
                sc.unit() * TAU,
                green,
                Mat::Moss,
            );
        }
    }
}
fn bank(x: f32, near: bool, d: f32) -> Vec2 {
    vec2(
        x,
        river(x)
            + if near {
                width(x, true) + d
            } else {
                -width(x, false) - d
            },
    )
}
fn erosion(m: &mut Mesh, random: &mut Rng) {
    for i in 0..202 {
        let x = random.range(-10.5, 12.5);
        let d = random.range(0.16, 0.83);
        let q = bank(x, false, d);
        if (7.20..10.30).contains(&x) && d < 0.71 {
            continue;
        }
        let p = ground(q);
        if trail(q.x, q.y) < 0.14 {
            continue;
        }
        let height = p.y - level(q.x, q.y);
        let scale = if i % 8 == 0 {
            0.25
        } else {
            random.range(0.072, 0.196)
        };
        let scale = scale * if (x - OAK.x).abs() < 1.1 { 0.69 } else { 1. };
        let r = vec3(
            scale * 1.25,
            scale * random.range(0.51, 1.38),
            scale * 0.923,
        );
        let n = normal(q.x, q.y);
        let c = rgb(0x95603c).lerp(rgb(0xc58b54), random.range(0.38, 1.));
        let first = m.vertices.len();
        m.rock(
            p - n * scale * 0.811,
            r,
            Quat::from_rotation_z(random.range(-0.39, 0.39)),
            random.unit() * 10.,
            c,
            Mat::Soil,
        );
        for v in &mut m.vertices[first..] {
            let [x, y, z] = v.p;
            let cover = turf(x, z) * smooth(0.20, 0.76, v.n[1]);
            let b = c.lerp(rgb(0x8b9f3e), cover);
            for (channel, val) in v.pigment.iter_mut().take(3).zip(b.to_array()) {
                *channel = (val * 255.) as u8;
            }
            v.data = [
                0.51,
                cover * 0.22,
                smooth(0.19, 0.018, height.min(y - level(x, z))),
                0.,
            ];
        }
    }
}
pub fn build(m: &mut Mesh) {
    let random = &mut Rng::new(48773);
    erosion(m, random);
    for (x, z, r) in WAKES {
        let p = vec3(x, level(x, z) - r * 0.19, z);
        stone(m, p, vec3(r * 1.05, r * 0.679, r * 0.845), random);
    }
    for near in [false, true] {
        let mut x = -16.;
        while x < 16. {
            let reach = smooth(-4.7, -7.1, x);
            let beach = near && (-2.0..7.5).contains(&x);
            let oak = !near && (7.28..10.37).contains(&x);
            let patch = noise(vec2(x * 1.4, if near { 19.72 } else { 24.3 }));
            let mut r =
                (random.range(0.099, 0.336) + reach * 0.147) * smooth(0.06, 0.64, patch).max(0.34);
            if beach || oak {
                r = r.min(random.range(0.046, 0.174));
            }
            if (-10.38..-7.26).contains(&x) {
                r = random.range(0.232, 0.464);
            }
            let d = random.range(-0.088, 0.147) + reach * 0.122;
            let q = bank(x, near, d);
            if q.distance(vec2(-13.37, -5.61)) < 0.69 {
                x += 0.479;
                continue;
            }
            let p = ground(q);
            let loc = p + Vec3::Y * r * random.range(-0.34, 0.068);
            stone(
                m,
                loc,
                vec3(r * 1.13, r * random.range(0.58, 0.943), r),
                random,
            );
            if r > 0.22 {
                let k = bank(x + r * 0.38, near, d + r * 0.91);
                if k.distance(vec2(-13.37, -5.61)) < 0.89 {
                    x += 0.4;
                    continue;
                }
                let size = if reach > 0.5 {
                    r * random.range(0.84, 1.42)
                } else {
                    r * 0.66
                };
                stone(
                    m,
                    ground(k) - Vec3::Y * size * 0.3,
                    vec3(size, size * 0.804, size),
                    random,
                );
            }
            x += r * random.range(1.32, 2.39) + random.range(0.01, 0.137);
            if patch < 0.225 && reach < 0.5 {
                x += random.range(0.48, 0.98);
            }
        }
    }
    for i in 0..1420 {
        let x = random.range(-12., 12.);
        let near = random.unit() < 0.6;
        let dist = if i % 4 == 0 {
            random.range(-width(x, near), -0.39)
        } else {
            random.range(-0.67, if near { 0.82 } else { 0.18 })
        };
        let p = bank(x, near, dist);
        if (x < -6.911 && dist < -0.011) || noise(p * 1.77) < 0.31 {
            continue;
        }
        let r = random.range(0.013, 0.099) * if dist < -0.26 { 1.36 } else { 0.78 };
        let q = ground(p);
        stone(
            m,
            q,
            vec3(r, r * random.range(0.28, 0.58), r * 0.74),
            random,
        );
    }
    for (x, z, r) in [
        (-9.66, -3.41, 0.32),
        (-8.77, -2.49, 0.21),
        (-7.55, -3.42, 0.293),
        (-7.08, -2.52, 0.135),
        (-6.53, -2.14, 0.161),
        (-5.96, -2.19, 0.136),
        (-5.45, -2.59, 0.173),
        (4.93, 0.33, 0.147),
        (6.12, 1.22, 0.181),
        (10.47, 2.16, 0.161),
        (3.41, 0.027, 0.149),
    ] {
        let p = ground(vec2(x, z));
        stone(
            m,
            p + Vec3::Y * (r * 0.16),
            vec3(r, r * 0.859, r * 1.02),
            random,
        );
    }
    for (x, d, r) in [
        (7.66, 0.039, 0.166),
        (8.72, -0.045, 0.085),
        (9.81, -0.14, 0.184),
        (6.86, -0.112, 0.231),
    ] {
        let base = ground(bank(x, false, d));
        stone(m, base, vec3(r, r * 0.64, r * 0.77), random);
    }
    for _ in 0..226 {
        let p = vec2(random.range(-22., 21.), random.range(-25., 10.));
        if shore(p.x, p.y) < 1.29 || clearance(p.x, p.y) < 0.85 || trail(p.x, p.y) < 0.34 {
            continue;
        }
        if p.x.abs() < 9.2 && p.y > -16.3 && p.y < 6.2 {
            continue;
        }
        let scale = random.range(0.2, 0.86);
        for l in [1., 0.52, 0.38] {
            let q = ground(p + vec2(1. - l, 0.74 - l) * scale * 1.978);
            stone(
                m,
                q - Vec3::Y * scale * 0.19,
                vec3(1., 0.802, 0.9) * (l * scale),
                random,
            );
        }
    }
}
