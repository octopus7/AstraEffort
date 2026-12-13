//! Small clusters on the actual crown surface, shared by the near tree instances.
//! Branch color separates the woody skeleton from the original canopy mesh.
use super::{Rng, Vertex};
use glam::Vec3;
use std::f32::consts::TAU;

fn tint(rgb: Vec3, light: f32, flex: u8) -> [u8; 4] {
    let c = (rgb * light).clamp(Vec3::ZERO, Vec3::splat(255.));
    [c.x as u8, c.y as u8, c.z as u8, flex]
}
fn rgb(v: Vertex) -> Vec3 {
    Vec3::new(v.color[0] as f32, v.color[1] as f32, v.color[2] as f32)
}

pub fn twigs(verts: &[Vertex], indices: &[u32], bush: bool) -> (Vec<Vertex>, Vec<u32>) {
    let mut rng = Rng(170_661);
    let mut out = vec![];
    let mut faces = vec![];
    let scale = if bush { 0.51 } else { 1. };
    for face in indices.as_chunks::<3>().0 {
        let [a, b, c] = [face[0], face[1], face[2]].map(|i| verts[i as usize]);
        if a.color[1] < a.color[0] {
            continue;
        }
        let [va, vb, vc] = [a, b, c].map(|v| Vec3::from_array(v.pos));
        let area = (vb - va).cross(vc - va).length() * 0.5;
        let count = (area * 6.9 / (scale * scale) + rng.value()) as u32;
        for _ in 0..count {
            let u = rng.value().sqrt();
            let v = rng.value();
            let blend = |x: Vec3, y: Vec3, z: Vec3| x.lerp(y.lerp(z, v), u);
            let n = blend(a.normal.into(), b.normal.into(), c.normal.into()).normalize_or(Vec3::Y);
            let root = blend(va, vb, vc) - n * 0.019 * scale;
            let base = blend(rgb(a), rgb(b), rgb(c));
            let s = n.any_orthonormal_vector();
            let t = n.cross(s);
            let phase = rng.value() * TAU;
            let size = scale * rng.range(0.108, 0.242);
            let light = rng.range(0.91, 1.17);
            for i in 0..3 {
                let theta = phase + i as f32 * 2.09 + rng.range(-0.44, 0.44);
                let tangent = s * theta.cos() + t * theta.sin();
                let axis =
                    tangent * 0.71 + n * rng.range(0.48, 0.91) + Vec3::Y * rng.range(-0.34, 0.13);
                let stem = axis * size * rng.range(0.68, 1.26);
                let mid = root + stem * 0.58 + n * size * 0.16;
                let side = n.cross(tangent) * size * rng.range(0.27, 0.41);
                let normal = (n + tangent * 0.37 + Vec3::Y * 0.26).normalize();
                let color = base * light;
                let offset = out.len() as u32;
                out.push(Vertex::new(root, n, tint(color, 0.80, 0)));
                out.push(Vertex::new(mid - side, normal, tint(color, 0.95, 130)));
                out.push(Vertex::new(root + stem, normal, tint(color, 1.12, 255)));
                out.push(Vertex::new(mid + side, normal, tint(color, 1.02, 130)));
                faces.extend([
                    offset,
                    offset + 1,
                    offset + 2,
                    offset,
                    offset + 2,
                    offset + 3,
                ]);
            }
        }
    }
    (out, faces)
}
