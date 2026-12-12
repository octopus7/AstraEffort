//! A 3D texture stores indirect skylight, amber and cyan emission and water.
//! Block edits affect a bounded region of the field. Sun direction and waves
//! are evaluated separately on the GPU and don't invalidate the field.
use glam::{IVec2, IVec3};
use std::collections::VecDeque;
use wgpu::*;

use crate::{
    block::Block,
    gpu::Gpu,
    world::{HALF, HEIGHT, World},
};

const N: i32 = HALF * 2;
const PLANE: i32 = N * N;
const CELLS: usize = (PLANE * HEIGHT) as usize;
// Amber travels farthest. Even the brightest source has no contribution
// after the next step beyond this radius.
const AMBER_LOSS: u8 = 21;
const REACH: i32 = (u8::MAX as i32 - 1) / AMBER_LOSS as i32;
const DIRS: [IVec3; 6] = [
    IVec3::X,
    IVec3::NEG_X,
    IVec3::Y,
    IVec3::NEG_Y,
    IVec3::Z,
    IVec3::NEG_Z,
];

#[inline]
fn index(p: IVec3) -> usize {
    (p.x + HALF + N * (p.z + HALF) + PLANE * p.y) as usize
}

pub struct LightField {
    texture: Texture,
    pub view: TextureView,
    grid: Grid,
    upload: Vec<[u8; 4]>,
}

struct Grid {
    data: Vec<[u8; 4]>,
    blocks: Vec<Block>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct Region {
    min: IVec3,
    max: IVec3,
}

const FULL: Region = Region {
    min: IVec3::new(-HALF, 0, -HALF),
    max: IVec3::new(HALF - 1, HEIGHT - 1, HALF - 1),
};

impl Region {
    const EMPTY: Self = Self {
        min: FULL.max,
        max: FULL.min,
    };

    fn include(&mut self, p: IVec3) {
        self.min = self.min.min(p);
        self.max = self.max.max(p);
    }

    fn size(self) -> IVec3 {
        self.max - self.min + IVec3::ONE
    }

    fn contains(self, b: Self) -> bool {
        self.min.cmple(b.min).all() && self.max.cmpge(b.max).all()
    }

    fn add_lighting(self, regions: &mut Vec<Self>) {
        // Merge only overlapping influence areas so distant edits remain local.
        let mut region = Self {
            min: (self.min - IVec3::splat(REACH)).max(FULL.min),
            max: (self.max + IVec3::splat(REACH)).min(FULL.max),
        };
        while let Some(i) = regions
            .iter()
            .position(|r| r.min.cmple(region.max).all() && r.max.cmpge(region.min).all())
        {
            let old = regions.swap_remove(i);
            region.include(old.min);
            region.include(old.max);
        }
        regions.push(region);
    }
}

impl LightField {
    pub fn new(device: &Device) -> Self {
        let texture = device.create_texture(&TextureDescriptor {
            label: Some("Skylight, lamps, crystal and water"),
            size: Extent3d {
                width: N as u32,
                height: N as u32,
                depth_or_array_layers: HEIGHT as u32,
            },
            mip_level_count: 1,
            sample_count: 1,
            dimension: TextureDimension::D3,
            format: TextureFormat::Rgba8Unorm,
            usage: TextureUsages::TEXTURE_BINDING | TextureUsages::COPY_DST,
            view_formats: &[],
        });
        Self {
            view: texture.create_view(&TextureViewDescriptor::default()),
            texture,
            grid: Grid::new(),
            upload: Vec::new(),
        }
    }

    pub fn refresh(&mut self, gpu: &Gpu, world: &World, dirty: &[IVec2]) {
        for region in self.grid.update(world.blocks(), dirty) {
            let size = region.size();
            let min = region.min - FULL.min;
            let bytes = self.grid.packed(region, &mut self.upload);
            gpu.queue.write_texture(
                TexelCopyTextureInfo {
                    origin: Origin3d {
                        x: min.x as u32,
                        y: min.z as u32,
                        z: min.y as u32,
                    },
                    ..self.texture.as_image_copy()
                },
                bytemuck::cast_slice(bytes),
                TexelCopyBufferLayout {
                    offset: 0,
                    bytes_per_row: Some(size.x as u32 * 4),
                    rows_per_image: Some(size.z as u32),
                },
                Extent3d {
                    width: size.x as u32,
                    height: size.z as u32,
                    depth_or_array_layers: size.y as u32,
                },
            );
        }
    }
}

fn wet(b: Block) -> bool {
    b.is_water() || b == Block::Kelp
}

impl Grid {
    fn new() -> Self {
        Self {
            data: vec![[0; 4]; CELLS],
            blocks: Vec::new(),
        }
    }

    fn update(&mut self, blocks: &[Block], dirty: &[IVec2]) -> Vec<Region> {
        if dirty.is_empty() {
            return Vec::new();
        }
        if self.blocks.is_empty() {
            self.blocks.extend_from_slice(blocks);
            propagate(&mut self.data, blocks, FULL);
            return vec![FULL];
        }
        let mut regions = Vec::new();
        let mut water = Vec::new();
        for &chunk in dirty {
            let start = chunk * 16;
            let mut lights = Region::EMPTY;
            let mut liquid = Region::EMPTY;
            for y in 0..HEIGHT {
                for z in start.y..start.y + 16 {
                    let row = index(IVec3::new(start.x, y, z));
                    let before = &mut self.blocks[row..row + 16];
                    let after = &blocks[row..row + 16];
                    if before == after {
                        continue;
                    }
                    for x in 0..16 {
                        let b = after[x];
                        let a = std::mem::replace(&mut before[x], b);
                        if a == b {
                            continue;
                        }
                        let p = IVec3::new(start.x + x as i32, y, z);
                        if a.is_solid() != b.is_solid() || a.is_leaf() != b.is_leaf() {
                            lights.include(p);
                            // Direct sunlight below the edit can change all
                            // the way to the next opaque block. A separate
                            // change to that blocker extends its own shaft.
                            let mut bottom = p.y;
                            while bottom > 0 && lights.min.y > REACH {
                                let below = blocks[index(p.with_y(bottom - 1))];
                                if below.is_solid() && !below.is_leaf() {
                                    break;
                                }
                                bottom -= 1;
                            }
                            lights.min.y = lights.min.y.min(bottom);
                        } else if a.is_light() || b.is_light() {
                            lights.include(p);
                        } else if wet(a) != wet(b) {
                            // A wet flag is independent of all three light
                            // channels. Plant swaps and flow levels are free.
                            self.data[row + x][3] = if wet(b) { 255 } else { 0 };
                            liquid.include(p);
                        }
                    }
                }
            }
            if lights.min.x <= lights.max.x {
                lights.add_lighting(&mut regions);
            }
            if liquid.min.x <= liquid.max.x {
                water.push(liquid);
            }
        }
        for &region in &regions {
            propagate(&mut self.data, blocks, region);
        }
        water.retain(|area| !regions.iter().any(|r| r.contains(*area)));
        regions.extend(water);
        regions
    }

    // Reuse a tightly packed buffer for partial writes. The texture axes
    // match the save format: X within a row, Z within a plane, Y for depth.
    fn packed<'a>(&'a self, r: Region, buf: &'a mut Vec<[u8; 4]>) -> &'a [[u8; 4]] {
        let size = r.size();
        let count = (size.x * size.y * size.z) as usize;
        if index(r.max) + 1 - index(r.min) == count {
            return &self.data[index(r.min)..=index(r.max)];
        }
        buf.clear();
        buf.reserve(count);
        for y in r.min.y..=r.max.y {
            for z in r.min.z..=r.max.z {
                let i = index(IVec3::new(r.min.x, y, z));
                buf.extend_from_slice(&self.data[i..i + size.x as usize]);
            }
        }
        buf
    }
}

fn propagate(data: &mut [[u8; 4]], blocks: &[Block], region: Region) {
    let Region { min, max } = region;
    let mut queue = VecDeque::new();
    let mut columns = [255_u8; PLANE as usize];
    let inside = |p: IVec3| p.cmpge(min).all() && p.cmple(max).all();
    // Read from the sky down, even above a local update. The retained field
    // includes around-corner light and cannot substitute for a direct ray.
    for y in (min.y..HEIGHT).rev() {
        for z in min.z..=max.z {
            for x in min.x..=max.x {
                let p = IVec3::new(x, y, z);
                let i = index(p);
                let column = &mut columns[i % PLANE as usize];
                let b = blocks[i];
                if b.is_solid() {
                    *column = if b.is_leaf() {
                        (*column as u16 * 5 / 8) as u8
                    } else {
                        0
                    };
                }
                if y > max.y {
                    continue;
                }
                let mut light = [*column, 0, 0, if wet(b) { 255 } else { 0 }];
                if b.is_light() {
                    light[if b == Block::Lantern { 1 } else { 2 }] = 255;
                    queue.push_back(p);
                }
                data[i] = light;
            }
        }
    }
    // Seed from sunlit shaft edges, and from the retained boundary outside a
    // local edit. No queue entries for the millions of fully lit sky cells.
    for y in min.y..=max.y {
        for z in min.z..=max.z {
            for x in min.x..=max.x {
                let p = IVec3::new(x, y, z);
                let i = index(p);
                let edge = region != FULL
                    && (x == min.x
                        || x == max.x
                        || z == min.z
                        || z == max.z
                        || y == min.y
                        || y == max.y);
                if blocks[i].is_solid() || (!edge && data[i][0] == 255) {
                    continue;
                }
                let before = data[i];
                for d in DIRS {
                    if d.y != 0 && y + d.y >= min.y && y + d.y <= max.y {
                        continue;
                    }
                    let q = p + d;
                    if !World::in_bounds(q) {
                        continue;
                    }
                    let j = index(q);
                    // Leaves attenuate the vertical shaft, but are opaque to
                    // side light. Air beneath a leaf can still illuminate a
                    // neighbor. Apply the same rule on both sides of an edit.
                    if blocks[j].is_leaf() {
                        continue;
                    }
                    let source = data[j];
                    if inside(q) {
                        data[i][0] = data[i][0].max(source[0].saturating_sub(28));
                    } else {
                        add(&mut data[i], source);
                    }
                }
                if before != data[i] {
                    queue.push_back(p);
                }
            }
        }
    }
    while let Some(p) = queue.pop_front() {
        let source = data[index(p)];
        for d in DIRS {
            let q = p + d;
            if !inside(q) {
                continue;
            }
            let j = index(q);
            if !blocks[j].is_solid() && add(&mut data[j], source) {
                queue.push_back(q);
            }
        }
    }
}

#[inline]
fn add(dst: &mut [u8; 4], src: [u8; 4]) -> bool {
    let old = *dst;
    dst[0] = dst[0].max(src[0].saturating_sub(28));
    dst[1] = dst[1].max(src[1].saturating_sub(AMBER_LOSS));
    dst[2] = dst[2].max(src[2].saturating_sub(23));
    *dst != old
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn channels_decay_and_do_not_change_water() {
        let mut v = [0, 100, 0, 255];
        assert!(add(&mut v, [255, 115, 130, 0]));
        assert_eq!(v, [227, 100, 107, 255]);
        assert!(!add(&mut v, [255, 115, 130, 0]));
    }

    #[test]
    fn partial_skylight_spills_from_air_but_not_from_a_leaf() {
        let mut blocks = vec![Block::Stone; CELLS];
        let mut data = vec![[0; 4]; CELLS];
        // A covered shaft and two one-block recesses. Only the lower recess
        // opens to air. The higher recess is sealed by the pine itself.
        for y in 30..HEIGHT {
            blocks[index(IVec3::new(0, y, 0))] = if y == 48 { Block::Pine } else { Block::Air };
        }
        let lower = index(IVec3::new(1, 35, 0));
        let upper = index(IVec3::new(1, 48, 0));
        blocks[lower] = Block::Air;
        blocks[upper] = Block::Air;
        for r in [
            Region {
                min: IVec3::new(-2, 0, -2),
                max: IVec3::new(2, HEIGHT - 1, 2),
            },
            Region {
                min: IVec3::new(1, 32, 0),
                max: IVec3::new(1, 52, 0),
            },
            Region {
                min: IVec3::new(0, 30, 0),
                max: IVec3::new(1, 38, 0),
            },
        ] {
            propagate(&mut data, &blocks, r);
            assert_eq!(data[lower][0], 131);
            assert_eq!(data[upper][0], 0);
        }
    }

    fn refresh(grid: &mut Grid, w: &mut World) -> Vec<Region> {
        let dirty = w.take_dirty();
        grid.update(w.blocks(), &dirty)
    }

    #[test]
    fn wet_only_changes_upload_exact_texels_and_preserve_light() {
        let mut w = World::from_blocks(0, vec![Block::Air; CELLS]).unwrap();
        w.take_dirty();
        let mut grid = Grid {
            data: vec![[179, 83, 47, 0]; CELLS],
            blocks: w.blocks().to_vec(),
        };
        let p = IVec3::new(15, 24, -16);
        w.set(p, Block::Water);
        assert_eq!(refresh(&mut grid, &mut w), [Region { min: p, max: p }]);
        assert_eq!(grid.data[index(p)], [179, 83, 47, 255]);
        w.set(p, Block::Flow5);
        w.set(p + IVec3::X, Block::Fern);
        assert!(refresh(&mut grid, &mut w).is_empty());
        w.set(p, Block::Kelp);
        assert!(refresh(&mut grid, &mut w).is_empty());
        w.set(p, Block::Air);
        assert_eq!(refresh(&mut grid, &mut w), [Region { min: p, max: p }]);
        assert_eq!(grid.data[index(p)], [179, 83, 47, 0]);
    }

    #[test]
    fn edited_chunks_match_a_full_rebuild_including_borders_and_lamp_removal() {
        use Block::*;
        let mut w = World::generate(618);
        let mut grid = Grid::new();
        assert_eq!(refresh(&mut grid, &mut w), [FULL]);
        let mut reference = vec![[0; 4]; CELLS];
        let mut packed = Vec::new();
        // The second light sits just outside the first light's update area.
        // A change to the first must retain the second's illumination.
        let lamp = IVec3::new(15, 78, -1);
        let gem = lamp + IVec3::X * (REACH + 1);
        let overhead = lamp + IVec3::Y * (REACH + 1);
        let corner = IVec3::new(-HALF, 55, HALF - 1);
        let edge = IVec3::new(HALF - 1, 40, -HALF);
        let edit_sets: &[&[(IVec3, Block)]] = &[
            &[
                (lamp, Lantern),
                (gem, Crystal),
                (overhead, Lantern),
                (lamp + IVec3::Z, Leaves),
                (edge, Lantern),
                (corner, Crystal),
            ],
            &[(lamp, Air)],
            &[
                (gem, Lantern),
                (overhead, Air),
                (lamp + IVec3::Z, Stone),
                (corner, Air),
                (edge, Air),
            ],
            &[
                (gem, Air),
                (lamp + IVec3::Z, Air),
                (IVec3::new(-16, 37, 48), Blossom),
                (IVec3::new(-17, 37, 48), Lantern),
                (IVec3::new(6, 31, 23), Air),
            ],
        ];
        for &changes in edit_sets {
            for &(p, b) in changes {
                w.set(p, b);
            }
            let regions = refresh(&mut grid, &mut w);
            assert!(!regions.is_empty() && !regions.contains(&FULL));
            propagate(&mut reference, w.blocks(), FULL);
            if let Some(i) = grid.data.iter().zip(&reference).position(|(a, b)| a != b) {
                panic!(
                    "light mismatch at index {i} after {changes:?}: {:?} vs {:?}",
                    grid.data[i], reference[i]
                );
            }
            for r in regions {
                let size = r.size();
                let rows = grid.packed(r, &mut packed);
                assert_eq!(rows.len(), (size.x * size.y * size.z) as usize);
                for (k, row) in rows.chunks_exact(size.x as usize).enumerate() {
                    let p = r.min + IVec3::new(0, k as i32 / size.z, k as i32 % size.z);
                    assert_eq!(row, &reference[index(p)..index(p) + row.len()]);
                }
            }
        }
    }
}
