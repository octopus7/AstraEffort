//! Distant, low-detail silhouettes. Only visible beyond the fully rigged
//! groves. Height- and aspect-dependent colours simulate clustered foliage.
use crate::{mesh::*, terrain::*};
use glam::*;
use std::f32::consts::TAU;
fn dome(m: &mut Mesh, p: Vec3, r: Vec3, green: Vec3, top: Vec3, k: f32) {
    const N: usize = 12;
    let at = |i: usize, t: f32| {
        let a = TAU * (i % N) as f32 / N as f32 + 0.213 * k + t * 0.19;
        let (y, w) = ((t - 0.48) * 3.021).sin_cos();
        let normal = vec3(a.cos() * w, y, a.sin() * w);
        let rim = 1. + 0.119 * (a * 3. + k).sin() + 0.053 * (a * 5. - k + 2.59 * t).cos();
        let q = p + normal * r * rim;
        let light = (y * 0.64 + 0.36 + 0.153 * (a * 4. - t * 2.3 + k).sin()).clamp(0., 1.);
        V::new(q, normal, q.xz(), green.lerp(top, light), Mat::Moss)
    };
    for i in 0..N {
        for j in 0..4 {
            let f = j as f32 / 4.;
            let g = f + 0.25;
            m.panel([at(i, f), at(i, g), at(i + 1, g), at(i + 1, f)]);
        }
        let tip = V::new(p + Vec3::Y * r.y, Vec3::Y, p.xz(), top, Mat::Moss);
        m.tri(at(i, 1.), at(i + 1, 1.), tip);
    }
}

pub fn samples(items: &mut Vec<crate::catalog::Model>) {
    let rng = &mut Rng::new(37321);
    for ring in 0..3 {
        let count = match ring {
            0 => 60,
            1 => 77,
            2 => 94,
            _ => 136,
        };
        for i in 0..count {
            let angle = TAU * (i as f32 + rng.unit() * 0.68) / count as f32;
            let mut radius = match ring {
                0 => 23.,
                1 => 28.,
                2 => 35.,
                _ => 47.,
            };
            radius += rng.range(-1.8, 2.8);
            let q = vec2(angle.cos() * 1.02, angle.sin()) * radius + vec2(0., -7.9);
            if shore(q.x, q.y) < 2.35 || q.y > 6. && q.x.abs() < 27. {
                continue;
            }
            let mut m = Mesh::default();
            let scale = rng.range(0.63, 1.19) + ring as f32 * 0.073;
            let p = ground(q) - Vec3::Y * 0.59;
            let high = p + Vec3::Y * scale * rng.range(3.135, 4.23);
            let shade = rgb(0x285043).lerp(rgb(0x457465), rng.unit());
            let gold = rgb(0x78ab48).lerp(rgb(0xb1bf50), rng.unit());
            let light = gold.lerp(rgb(0x519884), ring as f32 * 0.201);
            m.cylinder(
                p,
                high,
                0.283 * scale,
                0.195 * scale,
                7,
                rgb(0x7f6544),
                Mat::Bark,
            );
            for j in 0..4 {
                let a = i as f32 * 0.26 + j as f32 * 2.094;
                let size = scale * rng.range(0.98, 1.403);
                let o = if j == 3 {
                    high + Vec3::Y * scale * 1.33
                } else {
                    high + vec3(a.cos(), rng.range(-0.42, 0.41), a.sin()) * scale
                };
                dome(&mut m, o, vec3(1.1, 0.827, 1.13) * size, shade, light, a);
                if ring < 2 {
                    for k in 0..5 {
                        let phi = a + k as f32 * 1.257;
                        let axis = vec3(phi.cos(), 0.18 + 0.31 * (4.1 * phi).sin(), phi.sin());
                        let p = o + axis * (0.91 * size);
                        let s = 0.389 + 0.099 * (k as f32 * 2.2 + a).sin();
                        dome(
                            &mut m,
                            p,
                            vec3(s, s * 0.898, s) * size,
                            shade,
                            light * 0.907,
                            a + 1.76 * k as f32,
                        );
                    }
                }
            }
            if ring < 2 {
                let o = p + vec3(rng.range(-1., 1.), 0.75, rng.range(-1., 1.));
                dome(
                    &mut m,
                    o,
                    vec3(1.77, 1.11, 1.51) * scale,
                    shade,
                    light,
                    angle,
                );
            }
            let mut item = crate::catalog::Model::new(format!("Hillside {:02}", ring + 1), m);
            item.floor = Some(p.y + 0.58);
            items.push(item);
            break;
        }
    }
}
