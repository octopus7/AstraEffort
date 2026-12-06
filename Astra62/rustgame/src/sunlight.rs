use crate::{geometry::Geometry, terrain::height};
use macroquad::prelude::*;
mod sky;
pub use sky::{SKY_VOLUME, bake_sky_occlusion};

pub const SIDE: usize = 1536;
const CONTACT: usize = 512;
const SPAN: f32 = 32.;

fn raster(
    points: [Vec3; 3],
    project: impl Fn(Vec3) -> Vec2,
    side: usize,
    mut visit: impl FnMut(usize, f32),
) {
    let [pa, pb, pc] = points.map(project);
    let u = pb - pa;
    let v = pc - pa;
    let area = u.perp_dot(v);
    if area.abs() < 0.012 {
        return;
    }
    let min = pa.min(pb).min(pc).floor().max(Vec2::ZERO);
    let max = pa
        .max(pb)
        .max(pc)
        .ceil()
        .min(Vec2::splat((side - 1) as f32));
    if min.x > max.x || min.y > max.y {
        return;
    }
    let [a, b, c] = points;
    let inv = 1. / area;
    for y in min.y as usize..=max.y as usize {
        for x in min.x as usize..=max.x as usize {
            let d = vec2(x as f32 + 0.5, y as f32 + 0.5) - pa;
            let wb = d.perp_dot(v) * inv;
            let wc = u.perp_dot(d) * inv;
            if wb.min(wc) >= 0. && wb + wc <= 1. {
                visit(y * side + x, a.y + wb * (b.y - a.y) + wc * (c.y - a.y));
            }
        }
    }
}
fn contact_horizon(ground: &[f32], surface: &[f32]) -> Vec<Vec2> {
    let at = |x: i32, z: i32| {
        z.clamp(0, CONTACT as i32 - 1) as usize * CONTACT + x.clamp(0, CONTACT as i32 - 1) as usize
    };
    let pixel = SPAN / CONTACT as f32;
    (0..surface.len())
        .map(|i| {
            let x = (i % CONTACT) as i32;
            let z = (i / CONTACT) as i32;
            let gx = (ground[at(x + 1, z)] - ground[at(x - 1, z)]) * 0.5;
            let gz = (ground[at(x, z + 1)] - ground[at(x, z - 1)]) * 0.5;
            let mut amount = 0.;
            for (dx, dz) in [
                (1, 0),
                (1, 1),
                (0, 1),
                (-1, 1),
                (-1, 0),
                (-1, -1),
                (0, -1),
                (1, -1),
            ] {
                let radial = pixel
                    * if dx == 0 || dz == 0 {
                        1.
                    } else {
                        std::f32::consts::SQRT_2
                    };
                let tangent = gx * dx as f32 + gz * dz as f32;
                let mut blocked = 0.0_f32;
                for range in [1, 3, 7, 13] {
                    let t = range as f32;
                    let rise = surface[at(x + dx * range, z + dz * range)]
                        - (ground[i] + t * tangent)
                        - 0.025;
                    let slope = (rise / (radial * t)).max(0.);
                    blocked = blocked.max(slope / (1. + slope) * (1. - t * 0.021));
                }
                amount += blocked;
            }
            vec2(amount * 0.125, ((ground[i] + 1.5) / 5.).clamp(0., 1.))
        })
        .collect()
}

// R/G are the highest surface along the sunlight ray. B/A store a local
// ground-contact horizon and the receiving terrain elevation in a top-down atlas.
pub fn bake(scene: &Geometry) -> Texture2D {
    let mut sun = vec![0u16; SIDE * SIDE];
    let ground: Vec<f32> = (0..CONTACT * CONTACT)
        .map(|i| {
            let p = (vec2((i % CONTACT) as f32, (i / CONTACT) as f32) + 0.5)
                * (SPAN / CONTACT as f32)
                - SPAN * 0.5;
            height(p.x, p.y)
        })
        .collect();
    let mut surface = ground.clone();
    let top = |p: Vec3| (vec2(p.x, p.z) / SPAN + 0.5) * CONTACT as f32;
    let light = |p: Vec3| (vec2(p.x + 0.64 * p.y, p.z - 0.38 * p.y) / SPAN + 0.5) * SIDE as f32;
    for mesh in scene.meshes() {
        for indices in mesh.indices.as_chunks::<3>().0 {
            let vertices = indices.map(|i| mesh.vertices[i as usize]);
            let pts = vertices.map(|v| v.position);
            raster(pts, light, SIDE, |idx, h| {
                sun[idx] = sun[idx].max(((h + 2.) * 1024.).round().clamp(0., 65535.) as u16);
            });
            if vertices[0].normal.x < 0.5 && pts.iter().any(|p| p.y - height(p.x, p.z) < 1.06) {
                raster(pts, top, CONTACT, |idx, h| {
                    if h - ground[idx] < 1.06 {
                        surface[idx] = surface[idx].max(h);
                    }
                });
            }
        }
    }
    let contact = contact_horizon(&ground, &surface);
    let sample = |x: usize, y: usize| {
        let p = ((vec2(x as f32, y as f32) + 0.5) * (CONTACT as f32 / SIDE as f32) - 0.5)
            .clamp(Vec2::ZERO, Vec2::splat((CONTACT - 1) as f32));
        let lo = p.floor().as_uvec2();
        let hi = (lo + UVec2::ONE).min(UVec2::splat((CONTACT - 1) as u32));
        let f = p - p.floor();
        let q = |x: u32, z: u32| contact[z as usize * CONTACT + x as usize];
        let v = q(lo.x, lo.y)
            .lerp(q(hi.x, lo.y), f.x)
            .lerp(q(lo.x, hi.y).lerp(q(hi.x, hi.y), f.x), f.y);
        [(v.x * 255.).round() as u8, (v.y * 255.).round() as u8]
    };
    let pixels: Vec<u8> = sun
        .into_iter()
        .enumerate()
        .flat_map(|(i, d)| {
            let [hi, lo] = d.to_be_bytes();
            let [occlusion, elevation] = sample(i % SIDE, i / SIDE);
            [hi, lo, occlusion, elevation]
        })
        .collect();
    let texture = Texture2D::from_rgba8(SIDE as u16, SIDE as u16, &pixels);
    texture.set_filter(FilterMode::Nearest);
    texture
}
