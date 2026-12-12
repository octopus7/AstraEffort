//! CPU extraction of visible voxel faces. Every vertex carries compact, flat
//! material data. Near a chunk seam all samples come from the world, including
//! shared water corners and ambient occlusion.
use bytemuck::{Pod, Zeroable};
use glam::{IVec2, IVec3, Vec3};

use crate::{
    block::Block,
    game::{flow_at, water_corner},
    world::{HALF, HEIGHT, World},
};

#[derive(Clone, Copy, Debug, Pod, Zeroable)]
#[repr(C)]
pub struct Vertex {
    pub pos: [f32; 3],
    pub attr: u32,
    pub extra: u32,
}

impl Vertex {
    pub const LAYOUT: wgpu::VertexBufferLayout<'static> = wgpu::VertexBufferLayout {
        array_stride: size_of::<Vertex>() as u64,
        step_mode: wgpu::VertexStepMode::Vertex,
        attributes: &wgpu::vertex_attr_array![0 => Float32x3, 1 => Uint32, 2 => Uint32],
    };
}

#[derive(Default)]
pub struct Geometry {
    pub solid: Vec<Vertex>,
    pub water: Vec<Vertex>,
}

// Outward, right on the tile, up on the tile. Faces have CCW winding from outside.
const X: IVec3 = IVec3::X;
const Y: IVec3 = IVec3::Y;
const Z: IVec3 = IVec3::Z;
const FACES: [(IVec3, IVec3, IVec3); 6] = [
    (X, IVec3::NEG_Z, Y),
    (IVec3::NEG_X, Z, Y),
    (Y, X, IVec3::NEG_Z),
    (IVec3::NEG_Y, X, Z),
    (Z, X, Y),
    (IVec3::NEG_Z, IVec3::NEG_X, Y),
];
const CORNERS: [(i32, i32); 4] = [(-1, 1), (-1, -1), (1, -1), (1, 1)];

pub fn build(world: &World, coord: IVec2) -> Geometry {
    let mut geo = Geometry::default();
    let origin = coord * 16;
    let mut tops = WaterTops::new(origin);
    for y in 0..HEIGHT {
        for z in origin.y..origin.y + 16 {
            for x in origin.x..origin.x + 16 {
                let p = IVec3::new(x, y, z);
                let block = world.get(p);
                if block == Block::Air {
                    continue;
                }
                if block.is_plant() {
                    plant(&mut geo.solid, p, block);
                    if block != Block::Kelp {
                        continue;
                    }
                }
                if wet(block) {
                    liquid(&mut geo.water, world, p, block, &mut tops);
                } else {
                    cube(&mut geo.solid, world, p, block);
                }
            }
        }
    }
    geo
}

#[inline]
fn wet(block: Block) -> bool {
    block.is_water() || block == Block::Kelp
}

#[inline]
fn jitter(p: IVec3) -> u32 {
    let n = (p.x as u32).wrapping_mul(73856093)
        ^ (p.y as u32).wrapping_mul(19349663)
        ^ (p.z as u32).wrapping_mul(83492791);
    (n ^ (n >> 12)).wrapping_mul(2246822519) >> 24
}

fn cube(out: &mut Vec<Vertex>, world: &World, p: IVec3, block: Block) {
    let base = block as u32 | (jitter(p) << 16) | ((block.is_leaf() as u32) << 24);
    for (face, (normal, right, up)) in FACES.into_iter().enumerate() {
        let q = p + normal;
        let b = world.get(q);
        if b.is_solid() && (!b.is_leaf() || block.is_leaf()) {
            continue;
        }
        if !World::in_bounds(q) && q.y < HEIGHT {
            continue;
        }
        let attr = base | ((face as u32) << 8);
        let mut quad = [Vertex::zeroed(); 4];
        let mut values = [0u8; 4];
        for (corner, (sx, sy)) in CORNERS.into_iter().enumerate() {
            let a = right * sx;
            let b = up * sy;
            let side_a = world.get(q + a).is_solid() as u32;
            let side_b = world.get(q + b).is_solid() as u32;
            let diagonal = world.get(q + a + b).is_solid() as u32;
            let ao = if side_a + side_b == 2 {
                3
            } else {
                side_a + side_b + diagonal
            };
            values[corner] = (ao * 85) as u8;
            quad[corner] = Vertex {
                pos: (p + (IVec3::ONE + normal + a + b) / 2).as_vec3().to_array(),
                attr: attr | ((corner as u32) << 11),
                extra: 0,
            };
        }
        // Carry all four corners across both triangles. Bilinear evaluation
        // in the pixel shader then has no preference for either diagonal.
        for v in &mut quad {
            v.extra = u32::from_le_bytes(values);
        }
        out.extend_from_slice(&quad);
    }
}

fn plant(out: &mut Vec<Vertex>, p: IVec3, block: Block) {
    let variation = jitter(p);
    let offset = Vec3::new(
        (variation & 15) as f32 / 100.0 - 0.075,
        0.,
        (variation >> 4) as f32 / 100.0 - 0.075,
    );
    let center = p.as_vec3() + Vec3::new(0.5, 0., 0.5) + offset;
    let height = if matches!(block, Block::Reed | Block::Kelp) {
        1.0
    } else {
        0.8 + 0.2 * variation as f32 / 255.
    };
    let base = block as u32 | (variation << 16) | (1 << 25);
    for f in [1., -1.] {
        let right = Vec3::new(0.425, 0., f * 0.425);
        for (corner, (sx, sy)) in CORNERS.into_iter().enumerate() {
            let pos = center + right * sx as f32 + Vec3::Y * if sy > 0 { height } else { 0. };
            out.push(Vertex {
                pos: pos.to_array(),
                attr: base | ((corner as u32) << 11) | (((sy < 0) as u32) << 13),
                extra: 0,
            });
        }
    }
}

// unpack4x8snorm(extra).yzw gives the horizontal vector followed by the drop.
// The low byte remains available for shoreline and displacement flags.
fn pack_flow(flow: Vec3) -> u32 {
    let snorm = |v: f32| (v * 127.).round() as i8 as u8;
    u32::from_le_bytes([0, snorm(flow.x), snorm(flow.z), snorm(flow.y)])
}

/// Only top faces meeting at this world-space corner contribute. A fixed
/// order makes split chunks agree down to the signed byte. Still neighbours
/// and opposing currents naturally soften the flow without renormalizing.
fn corner_flow(world: &World, v: IVec3) -> Vec3 {
    let mut flow = Vec3::ZERO;
    let mut count = 0;
    for offset in [IVec3::ZERO, X, Z, X + Z] {
        let p = v - offset;
        if !wet(world.get(p)) {
            continue;
        }
        let above = world.get(p + Y);
        if !wet(above) && !above.is_solid() {
            flow += flow_at(world, p);
            count += 1;
        }
    }
    flow / count.max(1) as f32
}

fn water_vertex(world: &World, v: IVec3) -> (f32, u32) {
    let (height, shore) = water_corner(world, v);
    (height, (shore as u32) | (((height < 0.999) as u32) << 1))
}

// A chunk has 17 x 17 top vertices per layer. The build visits increasing Y,
// so one layer with a height tag per entry suffices even for stacked pools.
struct WaterTops {
    origin: IVec2,
    corners: [(i32, f32, u32); 17 * 17],
}

impl WaterTops {
    fn new(origin: IVec2) -> Self {
        Self {
            origin,
            corners: [(-1, 0., 0); 17 * 17],
        }
    }

    fn sample(&mut self, world: &World, v: IVec3) -> (f32, u32) {
        let i = (v.z - self.origin.y) * 17 + v.x - self.origin.x;
        let entry = &mut self.corners[i as usize];
        if entry.0 != v.y {
            let (height, flags) = water_vertex(world, v);
            *entry = (v.y, height, flags | pack_flow(corner_flow(world, v)));
        }
        (entry.1, entry.2)
    }
}

fn liquid(out: &mut Vec<Vertex>, world: &World, p: IVec3, block: Block, tops: &mut WaterTops) {
    let covered = wet(world.get(p + Y));
    for (face, (n, right, up)) in FACES.into_iter().enumerate() {
        let q = p + n;
        let b = world.get(q);
        if b.is_solid() || wet(b) || (!World::in_bounds(q) && q.y < HEIGHT) {
            continue;
        }
        let attr = block as u32 | ((face as u32) << 8);
        // A pool surface is slightly lower than the top of the block below
        // a cascade. Extend the last curtain to the actual shared wave edge.
        let skirt = block == Block::Falling
            && n.y == 0
            && world.get(p - Y).is_solid()
            && wet(world.get(q - Y));
        let current = if n == Y {
            0
        } else {
            pack_flow(flow_at(world, p))
        };
        for (corner, (sx, sy)) in CORNERS.into_iter().enumerate() {
            let off = (IVec3::ONE + n + right * sx + up * sy) / 2;
            let mut point = (p + off).as_vec3();
            let mut extra = current;
            if (off.y != 0 && !covered) || (off.y == 0 && skirt) {
                let v = p + off - Y;
                let (height, flags) = if n == Y {
                    tops.sample(world, v)
                } else {
                    water_vertex(world, v)
                };
                point.y = (p.y + off.y - 1) as f32 + height;
                if off.y == 0 {
                    // Keep this thin overhang in front of the supporting rock.
                    point += n.as_vec3() * 0.004;
                }
                extra |= flags;
            }
            out.push(Vertex {
                pos: point.to_array(),
                attr: attr | ((corner as u32) << 11),
                extra,
            });
        }
    }
}

/// Continue the sea past the playable edge, with a coarse grid far from shore.
pub fn horizon() -> Geometry {
    let mut water = Vec::new();
    let y = crate::world::SEA as f32 - 0.1;
    let span = HALF + 288;
    for x in (-span..span).step_by(8) {
        for z in (-span..span).step_by(8) {
            if (-HALF..HALF).contains(&x) && (-HALF..HALF).contains(&z) {
                continue;
            }
            for (corner, (sx, sy)) in CORNERS.into_iter().enumerate() {
                water.push(Vertex {
                    pos: [(x + (sx + 1) * 4) as f32, y, (z + (1 - sy) * 4) as f32],
                    attr: Block::Water as u32 | (2 << 8) | ((corner as u32) << 11),
                    extra: 2,
                });
            }
        }
    }
    Geometry {
        solid: vec![],
        water,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn face_tangent_basis_points_outward() {
        for (n, r, up) in FACES {
            assert_eq!(r.cross(up), n);
        }
    }

    #[test]
    fn ambient_occlusion_keeps_all_corners_on_both_triangles() {
        let mut w =
            World::from_blocks(618, vec![Block::Air; (4 * HALF * HALF * HEIGHT) as usize]).unwrap();
        let p = IVec3::new(15, 35, -1);
        w.set(p, Block::Stone);
        // The overhang wraps two edges of a face at a four-chunk junction.
        w.set(p + X + Y, Block::Stone);
        w.set(p + Z + Y, Block::Stone);
        let mut vertices = vec![];
        cube(&mut vertices, &w, p, Block::Stone);
        let top = vertices
            .iter()
            .filter(|v| (v.attr >> 8) & 7 == 2)
            .collect::<Vec<_>>();
        assert_eq!(top.len(), 4);
        for (i, corner) in top.iter().enumerate() {
            assert_eq!(corner.extra.to_le_bytes(), [0, 85, 255, 85]);
            assert_eq!((corner.attr >> 11) & 3, i as u32);
        }
    }

    #[test]
    fn waterfall_skirt_tracks_the_pool_crest_without_extending_into_dry_ground() {
        let mut w =
            World::from_blocks(618, vec![Block::Air; (4 * HALF * HALF * HEIGHT) as usize]).unwrap();
        let p = IVec3::new(0, 32, 0);
        w.set(p, Block::Falling);
        w.set(p - X, Block::Water);
        w.set(p - Y, Block::Slate);
        w.set(p + Z - Y, Block::Water);
        let mut water = vec![];
        liquid(
            &mut water,
            &w,
            p,
            Block::Falling,
            &mut WaterTops::new(IVec2::ZERO),
        );
        let sheet = pack_flow(flow_at(&w, p));
        assert!(
            water
                .iter()
                .filter(|v| (v.attr >> 8) & 7 != 2)
                .all(|v| v.extra & !255 == sheet)
        );
        assert!(water.iter().any(|v| v.extra & !255 != sheet));
        for side in [4, 5] {
            let lower = water
                .iter()
                .find(|v| (v.attr >> 8) & 7 == side && (v.attr >> 11) & 3 == 1)
                .unwrap();
            if side == 4 {
                assert_eq!(lower.pos[1], 31.9);
                assert!(lower.pos[2] > 1.);
                assert_eq!(lower.extra & 3, 3);
            } else {
                assert_eq!(lower.pos[1], 32.);
                assert_eq!(lower.extra & 3, 0);
            }
        }
    }

    #[test]
    fn voxel_faces_and_liquid_seams() {
        let mut world =
            World::from_blocks(618, vec![Block::Air; (4 * HALF * HALF * HEIGHT) as usize]).unwrap();
        let p = IVec3::new(15, 30, 3);
        world.set(p, Block::Stone);
        world.set(p - X, Block::Stone);
        assert_eq!(build(&world, IVec2::ZERO).solid.len(), 10 * 4);
        world.set(p, Block::Water);
        world.set(p + X, Block::Flow1);
        let left = build(&world, IVec2::ZERO);
        let right = build(&world, IVec2::X);
        let shared = |g: &Geometry| {
            g.water
                .iter()
                .filter(|v| v.pos[0] == 16. && ((v.attr >> 8) & 7) == 2)
                .map(|v| (v.pos[1], v.extra.to_le_bytes()))
                .collect::<Vec<_>>()
        };
        assert_eq!(shared(&left).len(), 2);
        assert_eq!(shared(&left), shared(&right));
        assert_eq!(shared(&left)[0].1, [2, 127, 0, 0]);
    }

    #[test]
    fn four_chunk_corner_matches_signed_mean_and_excludes_covered_tops() {
        let mut w =
            World::from_blocks(618, vec![Block::Air; (4 * HALF * HALF * HEIGHT) as usize]).unwrap();
        let v = IVec3::new(0, 22, 0);
        w.set(v, Block::Flow3);
        w.set(v - X, Block::Flow1);
        w.set(v - Z, Block::Flow3);
        w.set(v - X - Z, Block::Falling);
        // The four streams meet at a corner with both signs and a vertical
        // component. Keep the reduced speed produced by their cancellation.
        let average = [v, v - X, v - Z, v - X - Z]
            .map(|p| flow_at(&w, p))
            .into_iter()
            .sum::<Vec3>()
            * 0.25;
        assert_eq!(corner_flow(&w, v), average);
        for chunk in [IVec2::ZERO, -IVec2::X, -IVec2::Y, -IVec2::ONE] {
            let mesh = build(&w, chunk);
            let top = mesh
                .water
                .iter()
                .find(|u| u.pos[0] == 0. && u.pos[2] == 0. && (u.attr >> 8) & 7 == 2)
                .unwrap();
            assert_eq!(top.extra.to_le_bytes().map(|x| x as i8), [2, 9, -35, -26]);
        }
        w.set(v + Y, Block::Water);
        w.set(v - X + Y, Block::Slate);
        assert_eq!(
            corner_flow(&w, v),
            (flow_at(&w, v - Z) + flow_at(&w, v - X - Z)) * 0.5
        );
    }

    #[test]
    fn opposed_streams_cancel_at_the_seam_and_do_not_leak_between_layers() {
        let mut w =
            World::from_blocks(618, vec![Block::Air; (4 * HALF * HALF * HEIGHT) as usize]).unwrap();
        let p = IVec3::new(15, 30, 5);
        w.set(p - X, Block::Water);
        w.set(p, Block::Flow3);
        w.set(p + X, Block::Flow3);
        w.set(p + X * 2, Block::Water);
        w.set(p + Y * 3, Block::Kelp);
        assert_eq!(corner_flow(&w, p), Vec3::X);
        assert_eq!(corner_flow(&w, p + X), Vec3::ZERO);
        assert_eq!(corner_flow(&w, p + X * 2), Vec3::NEG_X);
        let mut grid = WaterTops::new(IVec2::ZERO);
        assert_eq!(grid.sample(&w, p).1 >> 8, 127);
        assert_eq!(grid.sample(&w, p + Y * 3), (0.9, 2));
    }

    #[test]
    fn still_ocean_and_horizon_have_no_current() {
        let w = World::generate(618);
        let sea = build(&w, IVec2::new(-8, 0));
        assert!(!sea.water.is_empty());
        assert!(
            sea.water
                .iter()
                .chain(&horizon().water)
                .all(|v| v.extra >> 8 == 0)
        );
    }
}
