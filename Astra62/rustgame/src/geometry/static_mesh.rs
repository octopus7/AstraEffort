use super::Geometry;
use macroquad::{camera::Camera, prelude::*};
use std::collections::{BTreeMap, HashMap};

#[derive(Default)]
struct Tile {
    vertices: Vec<Vertex>,
    indices: Vec<u16>,
    lookup: HashMap<[u32; 10], u16>,
}
fn attributes(v: Vertex) -> [u32; 10] {
    [
        v.position.x.to_bits(),
        v.position.y.to_bits(),
        v.position.z.to_bits(),
        v.uv.x.to_bits(),
        v.uv.y.to_bits(),
        u32::from_le_bytes(v.color),
        v.normal.x.to_bits(),
        v.normal.y.to_bits(),
        v.normal.z.to_bits(),
        v.normal.w.to_bits(),
    ]
}
impl Tile {
    fn push(&mut self, tri: [Vertex; 3]) {
        for v in tri {
            let index = self.lookup.entry(attributes(v)).or_insert_with(|| {
                self.vertices.push(v);
                (self.vertices.len() - 1) as u16
            });
            self.indices.push(*index);
        }
    }
    fn finish(&mut self, model: &mut StaticModel) {
        if self.indices.is_empty() {
            return;
        }
        let mut low = Vec3::splat(f32::MAX);
        let mut high = Vec3::splat(f32::MIN);
        let mut gust = 0.0_f32;
        for v in &self.vertices {
            low = low.min(v.position);
            high = high.max(v.position);
            gust = gust.max(v.normal.w.abs());
        }
        model.bounds.push((
            (high + low) * 0.5,
            (high - low) * 0.5 + Vec3::splat(gust + 0.025),
        ));
        model.parts.push(Mesh {
            vertices: std::mem::take(&mut self.vertices),
            indices: std::mem::take(&mut self.indices),
            texture: None,
        });
        self.lookup.clear();
    }
}

// Only immutable opaque scenery is regrouped. The stream keeps its single
// ordered draw for refraction. Attribute seams and per-vertex wind survive welding.
pub struct StaticModel {
    parts: Vec<Mesh>,
    bounds: Vec<(Vec3, Vec3)>,
}
impl StaticModel {
    pub fn new(geometry: Geometry, cell: f32) -> Self {
        let mut tiles: BTreeMap<(i32, i32), Tile> = BTreeMap::new();
        let mut model = Self {
            parts: Vec::new(),
            bounds: Vec::new(),
        };
        for mesh in geometry.parts {
            for face in mesh.indices.as_chunks::<3>().0 {
                let tri = face.map(|i| mesh.vertices[i as usize]);
                let p = (tri[0].position + tri[1].position + tri[2].position) / (3. * cell);
                let tile = tiles
                    .entry((p.x.floor() as i32, p.z.floor() as i32))
                    .or_default();
                if tile.indices.len() + 3 > 30000 {
                    tile.finish(&mut model);
                }
                tile.push(tri);
            }
        }
        for tile in tiles.values_mut() {
            tile.finish(&mut model);
        }
        model
    }
    pub fn meshes(&self) -> &[Mesh] {
        &self.parts
    }
    pub fn draw(&self, camera: &Camera3D) {
        let m = camera.matrix().transpose();
        let planes = [
            m.w_axis + m.x_axis,
            m.w_axis - m.x_axis,
            m.w_axis + m.y_axis,
            m.w_axis - m.y_axis,
            m.w_axis + m.z_axis,
            m.w_axis - m.z_axis,
        ];
        for (mesh, &(center, extent)) in self.meshes().iter().zip(&self.bounds) {
            if planes.iter().all(|p| {
                let n = p.truncate();
                n.dot(center) + p.w + n.abs().dot(extent) >= 0.
            }) {
                draw_mesh(mesh);
            }
        }
    }
}
