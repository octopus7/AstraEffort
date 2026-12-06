use crate::geometry::Geometry;
use macroquad::prelude::*;

// Store the highest solid surface along each sun ray. The scene is stationary;
// wind displacement is small enough for a soft, rest-pose shadow to follow it.
pub fn bake(scene: &Geometry) -> Texture2D {
    const SIDE: usize = 768;
    let mut pixels = vec![0u8; SIDE * SIDE * 4];
    let project =
        |p: Vec3| (vec2(p.x + 0.64 * p.y, p.z - 0.38 * p.y) / 32. + Vec2::splat(0.5)) * SIDE as f32;
    for mesh in scene.meshes() {
        for tri in mesh.vertices.as_chunks::<3>().0 {
            let [a, b, c] = [tri[0].position, tri[1].position, tri[2].position];
            let [pa, pb, pc] = [project(a), project(b), project(c)];
            let u = pb - pa;
            let v = pc - pa;
            let area = u.perp_dot(v);
            if area.abs() < 0.2 {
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
                    let idx = 4 * (y as usize * SIDE + x as usize);
                    pixels[idx] = pixels[idx].max(((h + 1.) * 28.).clamp(0., 255.) as u8);
                    pixels[idx + 3] = 255;
                }
            }
        }
    }
    let texture = Texture2D::from_rgba8(SIDE as u16, SIDE as u16, &pixels);
    texture.set_filter(FilterMode::Linear);
    texture
}
