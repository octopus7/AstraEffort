//! First-person play lives here so the same simulation can run without a window or GPU.

use crate::{block::Block, world::World};
use glam::{IVec3, Vec3};

mod history;
mod interaction;
mod movement;
#[cfg(test)]
mod regression;
mod save;
mod water;

pub use save::{backup_path, save_path};
pub use water::{eye_underwater, flow_at, near_surface, water_corner};

/// Held controls. Pointer motion updates yaw and pitch directly in the window layer.
#[derive(Clone, Copy, Debug, Default)]
pub struct Input {
    pub forward: bool,
    pub back: bool,
    pub left: bool,
    pub right: bool,
    pub sprint: bool,
    pub jump: bool,
    pub descend: bool,
    pub mine: bool,
    pub place: bool,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Event {
    Break { pos: IVec3, block: Block },
    Place { pos: IVec3, block: Block },
    Step { pos: Vec3, block: Block },
    Land { pos: Vec3, block: Block, speed: f32 },
    Splash { pos: Vec3, speed: f32 },
    Jump { pos: Vec3 },
    Pick { block: Block },
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Hit {
    pub pos: IVec3,
    /// Outward normal of the entry face. The adjacent build cell is pos + normal.
    pub normal: IVec3,
    pub distance: f32,
    pub block: Block,
}

const STARTER: [Block; 9] = [
    Block::Grass,
    Block::Stone,
    Block::Log,
    Block::Planks,
    Block::Limestone,
    Block::Leaves,
    Block::Coral,
    Block::Lantern,
    Block::Water,
];

pub struct Game {
    pub world: World,
    pub feet: Vec3,
    pub yaw: f32,
    pub pitch: f32,
    pub time: f32,
    pub flying: bool,
    pub selected: usize,
    pub slots: [Block; 9],
    /// Visited landmarks. Respawning keeps the player's exploration record.
    pub discoveries: u32,
    /// Drained by the sound and particle systems after each update.
    pub events: Vec<Event>,
    seed: u64,
    motion: movement::Motion,
    fluids: water::Fluids,
    history: history::History,
    action_delay: f32,
    previous: Input,
}

impl Game {
    pub fn new(seed: u64) -> Self {
        Self::from_world(seed, World::generate(seed))
    }

    fn from_world(seed: u64, world: World) -> Self {
        let mut game = Self {
            world,
            feet: Vec3::ZERO,
            yaw: 0.0,
            pitch: 0.0,
            time: 0.715,
            flying: false,
            selected: 0,
            slots: STARTER,
            discoveries: 0,
            events: Vec::new(),
            seed,
            motion: movement::Motion::default(),
            fluids: water::Fluids::default(),
            history: history::History::default(),
            action_delay: 0.0,
            previous: Input::default(),
        };
        game.respawn();
        game
    }

    pub fn forward(&self) -> Vec3 {
        let (sy, cy) = self.yaw.sin_cos();
        let (sp, cp) = self.pitch.sin_cos();
        Vec3::new(sy * cp, sp, -cy * cp)
    }

    pub fn eye(&self) -> Vec3 {
        self.feet + Vec3::Y * (1.62 - self.motion.crouch * 0.23)
    }

    pub fn velocity(&self) -> Vec3 {
        self.motion.velocity
    }

    pub fn grounded(&self) -> bool {
        self.motion.grounded
    }

    pub fn underwater(&self) -> bool {
        water::is_wet(&self.world, self.eye())
    }

    /// Horizontal current and vertical pull in world coordinates.
    pub fn flow(&self, point: Vec3) -> Vec3 {
        water::current(&self.world, point)
    }

    /// Number of fluid changes this frame and cells waiting for a simulation tick.
    pub fn fluid_stats(&self) -> (u32, usize) {
        (self.fluids.changed, self.fluids.pending())
    }

    pub fn select(&mut self, index: usize) {
        if index < self.slots.len() {
            self.selected = index;
        }
    }

    pub fn selected_block(&self) -> Block {
        self.slots[self.selected]
    }

    pub fn assign(&mut self, block: Block) {
        if Block::PALETTE.contains(&block) {
            self.slots[self.selected] = block;
        }
    }

    /// The caller owns day length and pause state. Discard lengthy window stalls
    /// to avoid walking off cliffs or mining a tunnel after a window drag.
    pub fn update(&mut self, dt: f32, input: &Input) {
        if !dt.is_finite() || dt < 0.0 {
            return;
        }
        let dt = dt.min(0.20);
        self.move_player(dt, input);
        self.edit_input(dt, input);
        self.advance_fluids(dt);
        self.previous = *input;
    }

    fn advance_fluids(&mut self, dt: f32) {
        self.fluids.advance(&mut self.world, dt, &mut self.history);
    }
}

#[cfg(test)]
fn flat_game() -> Game {
    use crate::world::{HALF, HEIGHT};
    let layer = (2 * HALF * 2 * HALF) as usize;
    let mut blocks = vec![Block::Air; layer * HEIGHT as usize];
    blocks[..4 * layer].fill(Block::Stone);
    let mut game = Game::from_world(618, World::from_blocks(618, blocks).unwrap());
    game.feet = Vec3::new(0.5, 4.0, 0.5);
    game.pitch = 0.0;
    game
}
