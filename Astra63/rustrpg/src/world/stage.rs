//! Preview-only beveled stone plinth. The upper surface is exactly at the
//! animation root, keeping the feet, contact shadows and inlay on one plane.
use super::*;

const EDGE: [u8; 4] = [110, 148, 169, 255];
const STONE: [u8; 4] = [201, 225, 222, 255];
const BLUE: [u8; 4] = [37, 73, 107, 255];
const BRASS: [u8; 4] = [242, 188, 93, 255];

pub(super) fn model() -> (Vec<Vertex>, Vec<u32>) {
    let mut vertices = Vec::new();
    let mut indices = Vec::new();
    let mut last = (0., 0.);
    for (radius, height, col) in [
        (0.61, 0., STONE),
        (0.621, 0., BRASS),
        (0.694, 0., BLUE),
        (0.712, 0., BRASS),
        (0.769, 0., STONE),
        (0.786, -0.012, BRASS),
        (0.786, -0.033, BRASS),
        (0.756, -0.045, BLUE),
        (0.756, -0.09, BLUE),
        (0.803, -0.102, BRASS),
        (0.835, -0.117, STONE),
        (0.849, -0.135, EDGE),
        (0.849, -0.24, EDGE),
    ] {
        let start = vertices.len() as u32;
        for i in 0..=96 {
            let d = forward(i as f32 * TAU / 96.);
            let n = (d * (last.1 - height) + Vec3::Y * (radius - last.0)).normalize();
            for (r, y) in [last, (radius, height)] {
                vertices.push(Vertex::new(d * r + Vec3::Y * y, n, col));
            }
            if i > 0 {
                let k = start + 2 * (i - 1);
                if last.0 > 0. {
                    indices.extend([k, k + 2, k + 1]);
                }
                indices.extend([k + 2, k + 3, k + 1]);
            }
        }
        last = (radius, height);
    }
    (vertices, indices)
}
