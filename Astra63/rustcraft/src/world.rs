//! Finite voxel storage shared by terrain generation, play, meshing, and saves.
//! Local X varies fastest, then Z, then Y. Chunk coordinates use world-space
//! floor division, including on the negative side of either axis.

use crate::block::Block;
use glam::{IVec2, IVec3, Vec3};

mod islands;
#[cfg(test)]
mod tests;

pub const HALF: i32 = 128;
pub const HEIGHT: i32 = 96;
pub const SEA: i32 = 32;
const SIDE: i32 = 2 * HALF;
const VOLUME: usize = (SIDE * SIDE * HEIGHT) as usize;
const CHUNK: i32 = 16;
const CHUNKS: i32 = SIDE / CHUNK;
const START: IVec3 = IVec3::new(0, 40, 56);

#[derive(Clone, Copy, Debug)]
pub struct Landmark {
    pub name: &'static str,
    pub x: i32,
    pub y: i32,
    pub z: i32,
    pub hint: &'static str,
}

/// The chart and discovery flags share this order. Append new sites at the
/// end to keep the meaning of existing discovery bits stable.
pub const LANDMARKS: &[Landmark] = &[
    Landmark {
        name: "Lantern Quay",
        x: -9,
        y: 34,
        z: 27,
        hint: "Follow the sleepers downhill to the boathouse.",
    },
    Landmark {
        name: "Beacon House",
        x: 22,
        y: 37,
        z: -3,
        hint: "Climb the spiral stairs above the coral bands.",
    },
    Landmark {
        name: "Splitwater Falls",
        x: -37,
        y: 35,
        z: 10,
        hint: "Swim west past the arch to the twin cascades.",
    },
    Landmark {
        name: "Basalt Gate",
        x: -20,
        y: 32,
        z: 0,
        hint: "Pass under the dark arch west of the sailboat.",
    },
    Landmark {
        name: "Glasswell Grotto",
        x: 21,
        y: 15,
        z: 81,
        hint: "Follow blue cairns south into the timbered tunnel.",
    },
    Landmark {
        name: "Tide Dial",
        x: 40,
        y: 36,
        z: 116,
        hint: "Cross the crystal bridge and take the rising tunnel.",
    },
    Landmark {
        name: "Sunwheel Mill",
        x: 72,
        y: 42,
        z: 95,
        hint: "Swim east from the dial toward the cream sails.",
    },
    Landmark {
        name: "Cloudbell Crag",
        x: 89,
        y: 61,
        z: -68,
        hint: "Find the brass bell on the northeast summit.",
    },
];

pub struct World {
    blocks: Vec<Block>,
    // A row of bits per chunk row. Repeated writes to the same chunk are free.
    dirty: [u16; CHUNKS as usize],
}

impl World {
    pub fn generate(seed: u64) -> Self {
        let mut world = Self {
            blocks: vec![Block::Air; VOLUME],
            dirty: [u16::MAX; CHUNKS as usize],
        };
        islands::build(&mut world, seed);
        world
    }

    /// The save already contains the complete landscape, including player edits.
    /// Loading never regenerates terrain, even if generation has since changed.
    pub fn from_blocks(_seed: u64, blocks: Vec<Block>) -> Option<Self> {
        (blocks.len() == VOLUME).then_some(Self {
            blocks,
            dirty: [u16::MAX; CHUNKS as usize],
        })
    }

    pub fn blocks(&self) -> &[Block] {
        &self.blocks
    }

    #[inline]
    pub fn in_bounds(p: IVec3) -> bool {
        (-HALF..HALF).contains(&p.x) && (-HALF..HALF).contains(&p.z) && (0..HEIGHT).contains(&p.y)
    }

    #[inline]
    fn index(p: IVec3) -> usize {
        (p.x + HALF + SIDE * (p.z + HALF + SIDE * p.y)) as usize
    }

    #[inline]
    pub fn get(&self, p: IVec3) -> Block {
        if Self::in_bounds(p) {
            self.blocks[Self::index(p)]
        } else {
            Block::Air
        }
    }

    pub fn set(&mut self, p: IVec3, block: Block) -> bool {
        if !Self::in_bounds(p) {
            return false;
        }
        let slot = &mut self.blocks[Self::index(p)];
        if *slot == block {
            return false;
        }
        // Current at a shared vertex is averaged from up to four columns,
        // each of which reads its own neighbors' water levels. Replacing or
        // draining water can therefore invalidate a mesh two cells away.
        let wet = |b: Block| b.is_water() || b == Block::Kelp;
        let halo = if wet(*slot) || wet(block) { 2 } else { 1 };
        *slot = block;
        let x = p.x + HALF;
        let z = p.z + HALF;
        let left = (x - halo).max(0) / CHUNK;
        let right = (x + halo).min(SIDE - 1) / CHUNK;
        let mask = (1u16 << left) | (1u16 << right);
        for row in (z - halo).max(0) / CHUNK..=(z + halo).min(SIDE - 1) / CHUNK {
            self.dirty[row as usize] |= mask;
        }
        true
    }

    pub fn take_dirty(&mut self) -> Vec<IVec2> {
        let mut chunks = Vec::new();
        for (z, row) in self.dirty.iter_mut().enumerate() {
            while *row != 0 {
                let x = row.trailing_zeros() as i32;
                *row &= *row - 1;
                chunks.push(IVec2::new(x - CHUNKS / 2, z as i32 - CHUNKS / 2));
            }
        }
        chunks
    }

    pub fn spawn(&self) -> (Vec3, f32, f32) {
        // Re-check the overlook on respawn in case a player has built on it.
        let mut feet = START.with_y(0);
        for y in (0..HEIGHT).rev() {
            let floor = self.get(START.with_y(y));
            if floor.is_solid() || floor.is_water() || floor == Block::Kelp {
                feet.y = y + 1;
                break;
            }
        }
        (feet.as_vec3() + Vec3::new(0.5, 0.0, 0.5), 0.0, -0.075)
    }
}
