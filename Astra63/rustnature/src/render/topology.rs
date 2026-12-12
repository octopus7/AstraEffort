//! Index the finished faces without losing the three wireframe coordinates.
//! The shader derives its barycentric basis from vertex_index % 3. Each face
//! needs all three residues, but their order does not matter for edge distance.
//! Keeping the *index stream* in authored order also preserves the exact vertex
//! ranges for shadows, glass, instanced draws and the ground receiver.
use crate::mesh::Packed;
use bytemuck::{bytes_of, cast_slice};
use wgpu::{
    Buffer, BufferUsages, Device, IndexFormat, RenderPass,
    util::{BufferInitDescriptor, DeviceExt},
};

const BUCKETS: usize = 4096;
const NONE: u32 = u32::MAX;
fn bucket(v: &Packed) -> usize {
    let [x, y, z] = v.p.map(f32::to_bits);
    let bits = x ^ y.rotate_left(11) ^ z.rotate_left(22);
    (bits.wrapping_mul(0x9e3779b9) >> (32 - BUCKETS.ilog2())) as usize
}

struct Topology {
    vertices: Vec<Packed>,
    indices: Vec<u32>,
}
impl Topology {
    fn build(source: &[Packed]) -> Self {
        let (triangles, tail) = source.as_chunks::<3>();
        assert!(tail.is_empty());
        let mut vertices = Vec::with_capacity(source.len() / 2);
        let mut indices = vec![NONE; source.len()];
        // Fixed work space. Collisions only reduce reuse. Normals, UV seams,
        // material, skinning and shader data must all be bit-identical.
        let mut cache = vec![[NONE; 3]; BUCKETS];
        let mut next = [0u32, 1, 2];
        let mut first = 0;
        while first < triangles.len() {
            // A panel is emitted as ABC, ACD. Its previous neighbour shares
            // AD. Colour ACD first so B can inherit D's lane without a copy.
            let panel = first + 1 < triangles.len()
                && bytes_of(&triangles[first][0]) == bytes_of(&triangles[first + 1][0])
                && bytes_of(&triangles[first][2]) == bytes_of(&triangles[first + 1][1]);
            let end = first + 1 + usize::from(panel);
            for face_id in (first..end).rev() {
                let tri = &triangles[face_id];
                let keys = tri.each_ref().map(bucket);
                let mut face = [NONE; 3];
                let mut taken = [false; 3];
                for j in 0..3 {
                    for (lane, &id) in cache[keys[j]].iter().enumerate() {
                        if !taken[lane]
                            && id != NONE
                            && bytes_of(&vertices[id as usize]) == bytes_of(&tri[j])
                        {
                            face[j] = id;
                            taken[lane] = true;
                            break;
                        }
                    }
                }
                // Fill the shortest free lane first to limit holes at the tail.
                for j in 0..3 {
                    if face[j] != NONE {
                        continue;
                    }
                    let lane = (0..3)
                        .filter(|&k| !taken[k])
                        .min_by_key(|&k| next[k])
                        .unwrap();
                    let id = next[lane];
                    taken[lane] = true;
                    next[lane] += 3;
                    if id as usize >= vertices.len() {
                        vertices.resize(id as usize + 1, tri[j]);
                    } else {
                        vertices[id as usize] = tri[j];
                    }
                    cache[keys[j]][lane] = id;
                    face[j] = id;
                }
                indices[3 * face_id..3 * face_id + 3].copy_from_slice(&face);
            }
            first = end;
        }
        Self { vertices, indices }
    }
}

pub(super) struct Geometry {
    vertices: Buffer,
    indices: Buffer,
    format: IndexFormat,
}
impl Geometry {
    pub(super) fn upload(device: &Device, label: &str, source: &[Packed]) -> Self {
        let data = Topology::build(source);
        let buffer = |contents: &[u8], usage| {
            device.create_buffer_init(&BufferInitDescriptor {
                label: Some(label),
                contents,
                usage,
            })
        };
        let vertices = buffer(cast_slice(&data.vertices), BufferUsages::VERTEX);
        let (indices, format) = if data.vertices.len() <= u16::MAX as usize {
            let small = data
                .indices
                .into_iter()
                .map(|i| i as u16)
                .collect::<Vec<_>>();
            (
                buffer(cast_slice(&small), BufferUsages::INDEX),
                IndexFormat::Uint16,
            )
        } else {
            (
                buffer(cast_slice(&data.indices), BufferUsages::INDEX),
                IndexFormat::Uint32,
            )
        };
        Self {
            vertices,
            indices,
            format,
        }
    }
    pub(super) fn bind(&self, pass: &mut RenderPass<'_>) {
        pass.set_vertex_buffer(0, self.vertices.slice(..));
        pass.set_index_buffer(self.indices.slice(..), self.format);
    }
    pub(super) fn bytes(&self) -> u64 {
        self.vertices.size() + self.indices.size()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use bytemuck::Zeroable;
    fn check(corners: &[Packed]) -> Topology {
        let mesh = Topology::build(corners);
        assert_eq!(mesh.indices.len(), corners.len());
        for (&id, original) in mesh.indices.iter().zip(corners) {
            assert_eq!(bytes_of(&mesh.vertices[id as usize]), bytes_of(original));
        }
        for tri in mesh.indices.as_chunks::<3>().0 {
            let mut residues = tri.map(|i| i % 3);
            residues.sort_unstable();
            assert_eq!(residues, [0, 1, 2]);
        }
        mesh
    }
    #[test]
    fn shares_corners_and_preserves_wireframe_edges() {
        let vertex = |x: f32, y: f32| Packed {
            p: [x, y, 0.],
            ..Packed::zeroed()
        };
        let mut source = vec![];
        for i in 0..100 {
            let x = i as f32;
            let [a, b, c, d] = [
                vertex(x, 0.),
                vertex(x + 1., 0.),
                vertex(x + 1., 1.),
                vertex(x, 1.),
            ];
            source.extend_from_slice(&[a, b, c, a, c, d]);
        }
        let mesh = check(&source);
        assert!(
            mesh.vertices.len() <= 204,
            "{} vertices",
            mesh.vertices.len()
        );
    }
    #[test]
    fn seams_and_motion_with_the_same_position_survive_collisions() {
        let mut corners = [Packed::zeroed(); 30];
        for i in 0..10 {
            corners[3 * i].n[0] = i as f32;
            corners[3 * i + 1].data[1] = f32::from_bits(i as u32);
            corners[3 * i + 2].motion[2] = i as f32;
        }
        corners[6].uv[0] = 1.;
        corners[12].pigment[0] = 173;
        check(&corners);
    }
}
