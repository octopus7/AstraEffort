use crate::geometry::Geometry;
use macroquad::prelude::*;
pub const SIDE: usize = 1536;

// Store the highest solid surface along each sun ray. The scene is stationary;
// wind displacement is small enough for a soft, rest-pose shadow to follow it.
pub fn bake(scene: &Geometry) -> Texture2D {
    let mut heights = vec![0u16; SIDE * SIDE];
    let project =
        |p: Vec3| (vec2(p.x + 0.64 * p.y, p.z - 0.38 * p.y) / 32. + Vec2::splat(0.5)) * SIDE as f32;
    for mesh in scene.meshes() {
        for indices in mesh.indices.as_chunks::<3>().0 {
            let [a, b, c] = indices.map(|i| mesh.vertices[i as usize].position);
            let [pa, pb, pc] = [project(a), project(b), project(c)];
            let u = pb - pa;
            let v = pc - pa;
            let area = u.perp_dot(v);
            if area.abs() < 0.02 {
                continue;
            }
            let lo = pa.min(pb).min(pc).floor().max(Vec2::ZERO).as_uvec2();
            let hi = pa
                .max(pb)
                .max(pc)
                .ceil()
                .min(Vec2::splat((SIDE - 1) as f32))
                .as_uvec2();
            for y in lo.y..=hi.y {
                for x in lo.x..=hi.x {
                    let d = vec2(x as f32 + 0.5, y as f32 + 0.5) - pa;
                    let wb = d.perp_dot(v) / area;
                    let wc = u.perp_dot(d) / area;
                    if wb.min(wc) < 0. || wb + wc > 1. {
                        continue;
                    }
                    let h = a.y + wb * (b.y - a.y) + wc * (c.y - a.y);
                    let idx = y as usize * SIDE + x as usize;
                    heights[idx] =
                        heights[idx].max(((h + 2.) * 1024.).round().clamp(0., 65535.) as u16);
                }
            }
        }
    }
    let pixels: Vec<u8> = heights
        .into_iter()
        .flat_map(|d| {
            let [hi, lo] = d.to_be_bytes();
            [hi, lo, 0, 255]
        })
        .collect();
    let texture = Texture2D::from_rgba8(SIDE as u16, SIDE as u16, &pixels);
    texture.set_filter(FilterMode::Nearest);
    texture
}
