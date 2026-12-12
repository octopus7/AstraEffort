//! The rain texture stores the first surface exposed to the sky in each XZ
//! column. Bit 15 marks water. The lower bits are 1/256 of a block above Y=0.

use crate::{
    block::Block,
    game::water_corner,
    world::{HALF, HEIGHT, World},
};
use glam::{IVec2, IVec3};

#[cfg(test)]
mod tests;

const SIDE: usize = (HALF * 2) as usize;
const CHUNK: usize = 16;
const WET: u16 = 1 << 15;
const SCALE: u16 = 256;
const _: () = assert!((HEIGHT as u16) * SCALE < WET);

pub struct Roofs {
    heights: Vec<u16>,
    initialized: bool,
}

impl Default for Roofs {
    fn default() -> Self {
        Self {
            heights: vec![0; SIDE * SIDE],
            initialized: false,
        }
    }
}

impl Roofs {
    /// Returns true for the first build, then only when a texel changed.
    /// World::take_dirty includes adjacent chunks for shared water corners.
    pub fn update(&mut self, world: &World, dirty: &[IVec2]) -> bool {
        if !self.initialized {
            for z in (0..SIDE).step_by(CHUNK) {
                for x in (0..SIDE).step_by(CHUNK) {
                    self.chunk(world, x, z);
                }
            }
            self.initialized = true;
            return true;
        }
        let mut changed = false;
        for &chunk in dirty {
            let start = chunk * CHUNK as i32 + IVec2::splat(HALF);
            changed |= self.chunk(world, start.x as usize, start.y as usize);
        }
        changed
    }

    /// R16Uint texture contents, indexed by (z + HALF) * SIDE + x + HALF.
    pub fn data(&self) -> &[u16] {
        &self.heights
    }

    fn chunk(&mut self, world: &World, x0: usize, z0: usize) -> bool {
        let blocks = world.blocks();
        let mut changed = false;
        for z in z0..z0 + CHUNK {
            let offset = z * SIDE + x0;
            let mut row = [0u16; CHUNK];
            let mut open = u16::MAX;
            // Compare sixteen neighboring voxels at once through empty sky.
            // Retire a column as soon as the first roof or pool is reached.
            for y in (0..HEIGHT).rev() {
                let start = offset + y as usize * SIDE * SIDE;
                let slice = &blocks[start..start + CHUNK];
                if slice == [Block::Air; CHUNK] {
                    continue;
                }
                let mut bits = open;
                while bits != 0 {
                    let x = bits.trailing_zeros() as usize;
                    bits &= bits - 1;
                    let block = slice[x];
                    if block.is_solid() {
                        row[x] = (y as u16 + 1) * SCALE;
                    } else if block.is_water() || block == Block::Kelp {
                        let p = IVec3::new((x0 + x) as i32 - HALF, y, z as i32 - HALF);
                        let corners = [IVec3::ZERO, IVec3::X, IVec3::Z, IVec3::X + IVec3::Z];
                        let sum: f32 = corners
                            .into_iter()
                            .map(|d| water_corner(world, p + d).0)
                            .sum();
                        let height = (sum * 0.25 * SCALE as f32).round() as u16;
                        row[x] = WET | (y as u16 * SCALE + height);
                    } else {
                        continue;
                    }
                    open &= !(1 << x);
                }
                if open == 0 {
                    break;
                }
            }
            let previous = &mut self.heights[offset..offset + CHUNK];
            if previous != row {
                previous.copy_from_slice(&row);
                changed = true;
            }
        }
        changed
    }
}
