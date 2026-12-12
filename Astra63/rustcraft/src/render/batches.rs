use crate::{
    gpu::Gpu,
    mesh::{self, Geometry, Vertex},
    world::{HALF, World},
};
use glam::{IVec2, Mat4, Vec3, Vec4, Vec4Swizzles};
use rayon::prelude::*;
use wgpu::{util::DeviceExt, *};

struct Batch {
    buffer: Buffer,
    solid: u32,
    water: u32,
    center: Vec3,
    extent: Vec3,
}

impl Batch {
    fn upload(gpu: &Gpu, old: Option<Self>, mut geo: Geometry) -> Option<Self> {
        let solid = geo.solid.len() as u32;
        let water = geo.water.len() as u32;
        if solid + water == 0 {
            return None;
        }
        geo.solid.append(&mut geo.water);
        let mut min = Vec3::splat(f32::INFINITY);
        let mut max = Vec3::splat(f32::NEG_INFINITY);
        for item in &geo.solid {
            let p = Vec3::from_array(item.pos);
            min = min.min(p);
            max = max.max(p);
        }
        let bytes = bytemuck::cast_slice::<Vertex, u8>(&geo.solid);
        let buffer = if let Some(batch) = old.filter(|b| b.buffer.size() >= bytes.len() as u64) {
            batch.buffer
        } else {
            gpu.device.create_buffer(&BufferDescriptor {
                label: Some("Island chunk geometry"),
                size: (bytes.len() as u64).next_multiple_of(16384),
                usage: BufferUsages::COPY_DST | BufferUsages::VERTEX,
                mapped_at_creation: false,
            })
        };
        gpu.queue.write_buffer(&buffer, 0, bytes);
        Some(Self {
            buffer,
            solid,
            water,
            center: (min + max) * 0.5,
            extent: (max - min) * 0.5 + Vec3::splat(0.25),
        })
    }

    fn visible(&self, planes: &[Vec4; 6]) -> bool {
        planes
            .iter()
            .all(|p| p.xyz().dot(self.center) + p.w + p.xyz().abs().dot(self.extent) >= 0.)
    }
}

pub struct Batches {
    chunks: Vec<Option<Batch>>,
    dynamic: Option<Batch>,
    indices: Buffer,
    capacity: u32,
}

fn index_buffer(d: &Device, capacity: u32) -> Buffer {
    let mut indices = Vec::with_capacity(capacity as usize * 6);
    for i in 0..capacity {
        let v = i * 4;
        indices.extend_from_slice(&[v, v + 1, v + 2, v + 2, v + 3, v]);
    }
    d.create_buffer_init(&util::BufferInitDescriptor {
        label: Some("Quad index table"),
        contents: bytemuck::cast_slice(&indices),
        usage: BufferUsages::INDEX,
    })
}

impl Batches {
    pub fn new(gpu: &Gpu) -> Self {
        let count = (2 * HALF / 16).pow(2) as usize;
        let mut chunks: Vec<_> = (0..count).map(|_| None).collect();
        chunks.push(Batch::upload(gpu, None, mesh::horizon()));
        let capacity = 16384;
        Self {
            chunks,
            dynamic: None,
            indices: index_buffer(&gpu.device, capacity),
            capacity,
        }
    }

    pub fn moving(&mut self, gpu: &Gpu, vertices: Vec<Vertex>) {
        debug_assert_eq!(vertices.len() % 4, 0);
        let quads = (vertices.len() / 4) as u32;
        if quads > self.capacity {
            self.capacity = quads.next_power_of_two();
            self.indices = index_buffer(&gpu.device, self.capacity);
        }
        self.dynamic = Batch::upload(
            gpu,
            self.dynamic.take(),
            Geometry {
                solid: vertices,
                water: vec![],
            },
        );
    }

    pub fn refresh(&mut self, gpu: &Gpu, world: &World, dirty: &[IVec2]) {
        let meshes: Vec<_> = dirty
            .par_iter()
            .map(|&p| (p, mesh::build(world, p)))
            .collect();
        for (p, geo) in meshes {
            let count = (geo.solid.len().max(geo.water.len()) / 4) as u32;
            if count > self.capacity {
                self.capacity = count.next_power_of_two();
                self.indices = index_buffer(&gpu.device, self.capacity);
            }
            let xy = p + IVec2::splat(HALF / 16);
            let slot = &mut self.chunks[(xy.y * (2 * HALF / 16) + xy.x) as usize];
            *slot = Batch::upload(gpu, slot.take(), geo);
        }
    }

    pub fn draw(&self, pass: &mut RenderPass, vp: Mat4, water: bool) {
        let (x, y, z, w) = (vp.row(0), vp.row(1), vp.row(2), vp.row(3));
        let planes = [w + x, w - x, w + y, w - y, z, w - z];
        pass.set_index_buffer(self.indices.slice(..), IndexFormat::Uint32);
        // The beach and the tall banks hide most of the opposite island.
        // Early depth rejection is particularly useful with caustics and PCF.
        let mut visible = Vec::with_capacity(self.chunks.len() + 1);
        for chunk in self.chunks.iter().flatten().chain(self.dynamic.iter()) {
            let (vertices, offset) = if water {
                (chunk.water, chunk.solid)
            } else {
                (chunk.solid, 0)
            };
            if vertices == 0 || !chunk.visible(&planes) {
                continue;
            }
            let nearest = z.xyz().dot(chunk.center) - z.xyz().abs().dot(chunk.extent);
            visible.push((nearest, chunk, vertices, offset));
        }
        visible.sort_unstable_by(|a, b| a.0.total_cmp(&b.0));
        for (_, chunk, vertices, offset) in visible {
            pass.set_vertex_buffer(0, chunk.buffer.slice(..));
            pass.draw_indexed(0..vertices / 4 * 6, offset as i32, 0..1);
        }
    }
}
