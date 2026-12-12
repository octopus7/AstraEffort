//! Sparse, fixed-rate water solver. A player or fluid edit wakes only cells
//! that depend on that edit. Generated ocean and waterfalls start asleep.

use super::history::History;
use crate::{
    block::Block,
    world::{HALF, HEIGHT, SEA, World},
};
use glam::{IVec3, Vec2, Vec3};
use std::collections::VecDeque;

pub(super) const SIDE: usize = (HALF * 2) as usize;
pub(super) const VOLUME: usize = SIDE * SIDE * HEIGHT as usize;
const TICK: f32 = 1.0 / 12.0;
const BUDGET: usize = 2048;
const HORIZONTAL: [IVec3; 4] = [IVec3::X, IVec3::NEG_X, IVec3::Z, IVec3::NEG_Z];
const LEVELS: [Block; 8] = [
    Block::Water,
    Block::Flow1,
    Block::Flow2,
    Block::Flow3,
    Block::Flow4,
    Block::Flow5,
    Block::Flow6,
    Block::Flow7,
];

#[inline]
pub(super) fn wet(block: Block) -> bool {
    block.is_water() || block == Block::Kelp
}

#[inline]
fn source(block: Block) -> bool {
    matches!(block, Block::Water | Block::Kelp)
}

/// Smaller levels are higher. A cascade gets a fresh run when it lands.
fn level(block: Block) -> usize {
    match block {
        Block::Water | Block::Kelp | Block::Falling => 0,
        _ if block.is_water() => block as usize - Block::Water as usize,
        _ => LEVELS.len(),
    }
}

/// Surface height and shoreline flag at a shared XZ grid vertex. A spring is
/// weighted more than a thin stream, and upper columns seal vertical seams.
pub fn water_corner(world: &World, v: IVec3) -> (f32, bool) {
    let mut shore = false;
    let mut column = false;
    let mut total = 0.0;
    let mut sum = 0.0;
    for d in [IVec3::ZERO, IVec3::X, IVec3::Z, IVec3::X + IVec3::Z] {
        let p = v - d;
        let block = world.get(p);
        if wet(block) {
            column |= wet(world.get(p + IVec3::Y));
            let (h, w) = if source(block) {
                (Block::Water.water_height(), 4.0)
            } else {
                (block.water_height(), 1.0)
            };
            sum += h * w;
            total += w;
        } else {
            shore |= block.is_solid();
        }
    }
    (
        if column {
            1.0
        } else if total > 0.0 {
            sum / total
        } else {
            0.0
        },
        shore,
    )
}

/// Top quads split from corner 0 to 2. Only the three vertices of the
/// triangle containing the sample contribute, even on the coarser horizon.
fn triangle(p: IVec3, point: Vec3, step: i32, sample: impl Fn(IVec3) -> f32) -> f32 {
    let x = ((point.x - p.x as f32) / step as f32).clamp(0.0, 1.0);
    let z = ((point.z - p.z as f32) / step as f32).clamp(0.0, 1.0);
    let (major, minor, side) = if x >= z {
        (x, z, IVec3::X)
    } else {
        (z, x, IVec3::Z)
    };
    let a = sample(p);
    let b = sample(p + side * step);
    let c = sample(p + (IVec3::X + IVec3::Z) * step);
    a * (1.0 - major) + b * (major - minor) + c * minor
}

/// Undisplaced surface for stable buoyancy, current and player motion.
pub(super) fn height(world: &World, p: IVec3, point: Vec3) -> f32 {
    if !wet(world.get(p)) {
        return 0.0;
    }
    if wet(world.get(p + IVec3::Y)) {
        return 1.0;
    }
    triangle(p, point, 1, |v| water_corner(world, v).0)
}

/// Mirror water.wgsl's swell and vs_water at an actual mesh vertex.
fn swell(v: IVec3, shore: bool, seconds: f32, wind: f32) -> f32 {
    let xz = Vec2::new(v.x as f32, v.z as f32);
    let wave = |x, z, speed: f32| (xz.dot(Vec2::new(x, z)) - seconds * speed).sin();
    let lift = wave(0.63, 0.29, 1.24) * 0.042
        + wave(-0.42, 1.14, 1.71) * 0.023
        + wave(1.46, -0.72, 2.14) * 0.011;
    let t = ((xz.length() - 85.0) / (157.0 - 85.0)).clamp(0.0, 1.0);
    let fade = 1.0 - t * t * (3.0 - 2.0 * t);
    let amount = (if shore { 1.0 - 0.42 } else { 1.0 }) * fade;
    lift * amount * wind.min(1.29)
}

fn displaced_height(world: &World, p: IVec3, point: Vec3, seconds: f32, wind: f32) -> f32 {
    triangle(p, point, 1, |v| {
        let (h, shore) = water_corner(world, v);
        if h < 0.999 {
            h + swell(v, shore, seconds, wind)
        } else {
            h
        }
    })
}

/// mesh::horizon continues the open sea on an 8 m grid.
fn horizon_height(point: Vec3, seconds: f32, wind: f32) -> Option<f32> {
    let mut p = point.floor().as_ivec3().with_y(0);
    let span = HALF + 288;
    if World::in_bounds(p) || !(-span..span).contains(&p.x) || !(-span..span).contains(&p.z) {
        return None;
    }
    p.x = p.x.div_euclid(8) * 8;
    p.z = p.z.div_euclid(8) * 8;
    Some(triangle(p, point, 8, |v| {
        SEA as f32 - 0.1 + swell(v, false, seconds, wind)
    }))
}

/// Camera and audio submersion at the rendered instant. Use the same eye,
/// seconds and wind as the vertex shader, including any camera bob.
pub fn eye_underwater(world: &World, eye: Vec3, seconds: f32, wind: f32) -> bool {
    if !eye.is_finite() || eye.y < 0.0 || eye.y >= HEIGHT as f32 + 0.1 {
        return false;
    }
    let mut p = eye.floor().as_ivec3();
    if !World::in_bounds(p.with_y(0)) {
        return horizon_height(eye, seconds, wind).is_some_and(|y| eye.y < y);
    }
    let b = world.get(p);
    if wet(b) {
        if wet(world.get(p + IVec3::Y)) {
            return true;
        }
    } else {
        // Mixed cascade corners can crest just into the air cell above.
        // Maximum rise is (0.042 + 0.023 + 0.011) * 1.29 < 0.1 m.
        if b.is_solid() || eye.y - p.y as f32 >= 0.1 || !wet(world.get(p - IVec3::Y)) {
            return false;
        }
        p -= IVec3::Y;
    }
    eye.y - (p.y as f32) < displaced_height(world, p, eye, seconds, wind)
}

/// Local plane for the near clip region: dY/dX, dY/dZ, surface Y minus eye
/// Y, and a validity flag. Only exposed water tops within 25 cm qualify.
pub fn near_surface(world: &World, eye: Vec3, seconds: f32, wind: f32) -> [f32; 4] {
    const RANGE: f32 = 0.25;
    const RISE: f32 = 0.1;
    if !eye.is_finite()
        || !seconds.is_finite()
        || !wind.is_finite()
        || eye.y < 0.0
        || eye.y > HEIGHT as f32 + RANGE + RISE
    {
        return [0.0; 4];
    }
    let p = eye.floor().as_ivec3();
    let horizon = !World::in_bounds(p.with_y(0));
    let mut layer = p.y;
    if horizon {
        if (SEA as f32 - 0.1 - eye.y).abs() > RANGE + RISE {
            return [0.0; 4];
        }
    } else {
        let b = world.get(p);
        if b.is_solid() {
            return [0.0; 4];
        }
        // A thin flow can sit just above the eye cell. A crest can reach
        // slightly above the cell below. No other layer can be in range.
        let f = eye.y - p.y as f32;
        if f >= 1.0 - RANGE && wet(world.get(p + IVec3::Y)) {
            layer += 1;
        } else if !wet(b) {
            if f > RANGE + RISE {
                return [0.0; 4];
            }
            layer -= 1;
        }
    }
    // Stay on this layer for the slope taps. A bank, roof or vertical drop
    // ends the surface, so use the one-sided derivative on the wet side.
    let sample = |point: Vec3| {
        if horizon {
            return horizon_height(point, seconds, wind);
        }
        let q = point.floor().as_ivec3().with_y(layer);
        if !wet(world.get(q)) {
            return None;
        }
        let above = world.get(q + IVec3::Y);
        if above.is_solid() || wet(above) {
            return None;
        }
        Some(layer as f32 + displaced_height(world, q, point, seconds, wind))
    };
    let Some(y) = sample(eye) else {
        return [0.0; 4];
    };
    if (y - eye.y).abs() > RANGE {
        return [0.0; 4];
    }
    let slope = |axis: Vec3| {
        const D: f32 = 0.07;
        match (sample(eye - axis * D), sample(eye + axis * D)) {
            (Some(lo), Some(hi)) => (hi - lo) / (2.0 * D),
            (Some(lo), None) => (y - lo) / D,
            (None, Some(hi)) => (hi - y) / D,
            _ => 0.0,
        }
    };
    [slope(Vec3::X), slope(Vec3::Z), y - eye.y, 1.0]
}

pub(super) fn is_wet(world: &World, point: Vec3) -> bool {
    let cell = point.floor().as_ivec3();
    point.y - (cell.y as f32) < height(world, cell, point)
}

/// Height of the waterline relative to the player's feet, capped above the head.
pub(super) fn depth(world: &World, feet: Vec3) -> f32 {
    let mut p = feet.floor().as_ivec3();
    for _ in 0..3 {
        let h = height(world, p, feet);
        if h < 1.0 || !wet(world.get(p + IVec3::Y)) {
            return (p.y as f32 + h - feet.y).max(0.0);
        }
        p += IVec3::Y;
    }
    3.0
}

pub(super) fn current(world: &World, point: Vec3) -> Vec3 {
    if !is_wet(world, point) {
        return Vec3::ZERO;
    }
    flow_at(world, point.floor().as_ivec3())
}

/// Unit-bounded downhill direction in world space. A dry cell or still pool
/// has zero current. The lip of a cascade draws water into the descending sheet.
pub fn flow_at(world: &World, p: IVec3) -> Vec3 {
    let block = world.get(p);
    if !wet(block) || (source(block) && wet(world.get(p + IVec3::Y))) {
        return Vec3::ZERO;
    }
    let grade = |pos, block| {
        if block == Block::Falling && !wet(world.get(pos + IVec3::Y)) {
            8.0
        } else {
            level(block) as f32
        }
    };
    let center = grade(p, block);
    let mut flow = if block == Block::Falling {
        Vec3::NEG_Y * 2.0
    } else if !source(block) && world.get(p - IVec3::Y) == Block::Falling {
        Vec3::NEG_Y
    } else {
        Vec3::ZERO
    };
    for dir in HORIZONTAL {
        let side = world.get(p + dir);
        if wet(side) {
            flow += dir.as_vec3() * (grade(p + dir, side) - center).clamp(-1.0, 1.0);
        }
    }
    flow.clamp_length_max(1.0)
}

// A draining puddle can briefly push water back toward a removed spring.
// Only a stream with a live uphill path may uproot vegetation there. Levels
// strictly decrease, so this check visits at most seven steps per path.
fn supplied(world: &World, p: IVec3, grade: usize) -> bool {
    grade == 0
        || HORIZONTAL.iter().any(|&dir| {
            let side = p + dir;
            let upstream = level(world.get(side));
            upstream < grade && supplied(world, side, upstream)
        })
}

fn desired(world: &World, p: IVec3) -> Block {
    let old = world.get(p);
    if old.is_solid() || source(old) {
        return old;
    }
    let above = world.get(p + IVec3::Y);
    // Reconnect holes cut into an existing ocean volume. Require a vertical
    // reservoir neighbor and two lateral sources so a pair of ordinary springs
    // on dry land still drains completely when the player removes them.
    if p.y < SEA
        && (source(above) || source(world.get(p - IVec3::Y)))
        && HORIZONTAL
            .iter()
            .filter(|&&d| source(world.get(p + d)))
            .nth(1)
            .is_some()
    {
        return Block::Water;
    }
    if wet(above) {
        return Block::Falling;
    }
    let mut best = LEVELS.len();
    for dir in HORIZONTAL {
        let neighbor = p + dir;
        let fluid = world.get(neighbor);
        let candidate = level(fluid) + 1;
        if candidate >= best {
            continue;
        }
        // A stream spills over edges before fanning out on the terrace below.
        // Never allow sideways propagation through a wall of falling water.
        let below = world.get(neighbor - IVec3::Y);
        // Inside the sea, a surface flow can also feed a narrow inlet. Above
        // it, falling streams merge into the water without a second sheet.
        let reservoir = source(below) && (source(fluid) || (p.y < SEA && fluid != Block::Falling));
        if (below.is_solid() || reservoir || neighbor.y == 0)
            && (!old.is_plant() || supplied(world, neighbor, candidate - 1))
        {
            best = candidate;
        }
    }
    if best < LEVELS.len() {
        LEVELS[best]
    } else if old.is_water() {
        Block::Air
    } else {
        old
    }
}

// Use the same compact cell order as World::blocks and the save file.
fn index(p: IVec3) -> u32 {
    let x = (p.x + HALF) as usize;
    let z = (p.z + HALF) as usize;
    (x + SIDE * (z + SIDE * p.y as usize)) as u32
}

fn cell(index: u32) -> IVec3 {
    let id = index as usize;
    IVec3::new(
        (id % SIDE) as i32 - HALF,
        (id / SIDE / SIDE) as i32,
        (id / SIDE % SIDE) as i32 - HALF,
    )
}

pub(super) struct Fluids {
    queue: VecDeque<u32>,
    queued: Vec<u64>,
    edits: Vec<(IVec3, Block)>,
    clock: f32,
    pub changed: u32,
}

impl Default for Fluids {
    fn default() -> Self {
        Self {
            queue: VecDeque::new(),
            queued: vec![0; VOLUME.div_ceil(64)],
            edits: Vec::new(),
            clock: 0.0,
            changed: 0,
        }
    }
}

impl Fluids {
    pub fn pending(&self) -> usize {
        self.queue.len()
    }

    pub fn indices(&self) -> impl Iterator<Item = u32> + '_ {
        self.queue.iter().copied()
    }

    pub fn push_index(&mut self, id: u32) -> bool {
        if id as usize >= VOLUME {
            return false;
        }
        let word = &mut self.queued[id as usize / 64];
        let mask = 1u64 << (id % 64);
        if *word & mask != 0 {
            return false;
        }
        *word |= mask;
        self.queue.push_back(id);
        true
    }

    fn schedule(&mut self, p: IVec3) {
        if World::in_bounds(p) {
            self.push_index(index(p));
        }
    }

    fn wake(&mut self, p: IVec3) {
        self.schedule(p);
        self.schedule(p - IVec3::Y);
        self.schedule(p + IVec3::Y);
        for side in HORIZONTAL {
            self.schedule(p + side);
            // Eligibility to feed a neighbor depends on support one cell lower.
            self.schedule(p + side + IVec3::Y);
        }
    }

    pub fn edited(&mut self, world: &World, p: IVec3, before: Block) {
        if wet(before)
            || wet(world.get(p))
            || wet(world.get(p + IVec3::Y))
            || wet(world.get(p - IVec3::Y))
            || HORIZONTAL.iter().any(|&dir| wet(world.get(p + dir)))
        {
            self.wake(p);
        }
    }

    pub fn advance(&mut self, world: &mut World, dt: f32, history: &mut History) {
        self.changed = 0;
        self.clock += dt;
        while self.clock >= TICK && !self.queue.is_empty() {
            self.clock -= TICK;
            self.tick(world, history);
        }
        if self.queue.is_empty() {
            self.clock = 0.0;
        }
    }

    fn tick(&mut self, world: &mut World, history: &mut History) {
        // Two phases keep propagation symmetric. In-place evaluation lets one
        // direction of a wave travel several blocks in the same tick.
        self.edits.clear();
        for _ in 0..self.queue.len().min(BUDGET) {
            let id = self.queue.pop_front().unwrap();
            self.queued[id as usize / 64] &= !(1u64 << (id % 64));
            let p = cell(id);
            let next = desired(world, p);
            if world.get(p) != next {
                self.edits.push((p, next));
            }
        }
        self.changed += self.edits.len() as u32;
        for i in 0..self.edits.len() {
            let (pos, block) = self.edits[i];
            history.fluid_change(pos, world.get(pos), block);
            world.set(pos, block);
            self.wake(pos);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::game::{Game, flat_game};

    // References from intersecting the displaced mesh triangles with a vertical
    // line at the given XZ. Bracket the crossing to a tenth of a millimetre.
    fn crossing(world: &World, point: Vec3, seconds: f32, wind: f32) {
        let delta = Vec3::Y * 0.0001;
        assert!(eye_underwater(world, point - delta, seconds, wind));
        assert!(!eye_underwater(world, point + delta, seconds, wind));
        for dy in [-0.01, 0.01] {
            let [sx, sz, gap, valid] = near_surface(world, point + Vec3::Y * dy, seconds, wind);
            assert_eq!(valid, 1.0);
            assert!((gap + dy).abs() < 0.0001);
            assert!(sx.abs() <= 1.0 && sz.abs() <= 1.0);
        }
    }

    #[test]
    fn camera_plane_blends_slopes_at_a_chunk_seam_and_stops_at_a_drop() {
        let mut g = flat_game();
        let p = IVec3::new(15, 24, -1);
        g.world.set(p, Block::Water);
        g.world.set(p + IVec3::X, Block::Flow7);
        g.world.set(p + IVec3::X * 2 - IVec3::Y, Block::Water);
        // Vertex heights are 0.90, 0.746 and 0.13. The slope blends over
        // 14 cm at x=16, while the height follows the original triangles.
        for (x, h, slope) in [
            (15.965, 0.75139, -0.2695),
            (16.0, 0.746, -0.385),
            (16.035, 0.72444, -0.5005),
            (16.98, 0.14232, -0.616),
        ] {
            let eye = Vec3::new(x, 24.0 + h, -0.42);
            let [sx, sz, gap, valid] = near_surface(&g.world, eye, 0.0, 0.0);
            assert_eq!(valid, 1.0);
            assert!((sx - slope).abs() < 0.0001 && sz.abs() < 0.0001);
            assert!(gap.abs() < 0.0001);
        }
    }

    #[test]
    fn camera_plane_has_a_quarter_metre_range_and_ignores_hidden_tops() {
        let mut g = flat_game();
        let p = IVec3::new(0, 31, 0);
        let plane = |g: &Game, y| near_surface(&g.world, Vec3::new(0.5, y, 0.5), 0.0, 0.0);
        g.world.set(p, Block::Falling);
        for dy in [-0.25, 0.25] {
            assert_eq!(plane(&g, 32.0 + dy), [0.0, 0.0, -dy, 1.0]);
            assert_eq!(plane(&g, 32.0 + 1.001 * dy), [0.0; 4]);
        }
        g.world.set(p + IVec3::Y, Block::Kelp);
        assert_eq!(plane(&g, 31.98), [0.0; 4]); // Interior of a water column.
        g.world.set(p + IVec3::Y, Block::Flow7);
        let [_, _, gap, valid] = plane(&g, 31.98);
        assert_eq!(valid, 1.0);
        assert!((gap - 0.15).abs() < 0.0001); // Thin flow above the eye cell.
        g.world.set(p + IVec3::Y, Block::Planks);
        for y in [31.98, 32.02, 33.02, 60.0] {
            assert_eq!(plane(&g, y), [0.0; 4]);
        }
    }

    #[test]
    fn camera_samples_both_shore_triangles_and_their_shared_diagonal() {
        let mut g = flat_game();
        let p = IVec3::new(15, 32, -17);
        for (off, b) in [
            (IVec3::ZERO, Block::Flow6),
            (-IVec3::X, Block::Stone),
            (-IVec3::Z, Block::Kelp),
            (IVec3::X, Block::Flow1),
            (IVec3::Z, Block::Flow7),
            (IVec3::X + IVec3::Z, Block::Falling),
        ] {
            g.world.set(p + off, b);
        }
        let w = &g.world;
        crossing(w, Vec3::new(15.06, 32.310646, -16.2), 11.2, 2.0);
        crossing(w, Vec3::new(15.73, 32.759174, -16.81), 2.1, 1.0);
        crossing(w, Vec3::new(15.45, 32.655922, -16.55), 1.5, 1.0);
        crossing(w, Vec3::new(15.25, 32.38452, -16.19), 32.1, 0.0);
    }

    #[test]
    fn wind_moves_every_flow_level_without_changing_buoyancy() {
        let mut g = flat_game();
        let p = IVec3::new(0, 31, 0);
        for b in LEVELS.into_iter().chain([Block::Kelp]) {
            g.world.set(p, b);
            let still = p.as_vec3() + Vec3::Y * height(&g.world, p, p.as_vec3());
            g.feet = still - Vec3::Y * 1.61;
            assert!(!g.underwater());
            assert!(eye_underwater(&g.world, g.eye(), 13.9, 2.0));
            crossing(&g.world, still + Vec3::Y * 0.097287, 13.9, 1.29);
            g.feet -= Vec3::Y * 0.02;
            assert!(g.underwater());
            assert!(!eye_underwater(&g.world, g.eye(), 1.0, 1.0));
        }
    }

    #[test]
    fn pinned_columns_and_mixed_cascade_crests_cross_voxel_boundaries() {
        let mut g = flat_game();
        let p = IVec3::new(0, HEIGHT - 1, 0);
        g.world.set(p, Block::Falling);
        let top = (p + IVec3::Y).as_vec3();
        crossing(&g.world, top, 1.0, 2.0);
        g.world.set(p - IVec3::Y, Block::Kelp);
        assert!(eye_underwater(&g.world, top - Vec3::Y * 1.001, 1.0, 2.0));
        for off in [IVec3::X, IVec3::Z, IVec3::X + IVec3::Z] {
            g.world.set(p - off, Block::Falling);
        }
        g.world.set(p, Block::Flow1);
        crossing(&g.world, top + Vec3::Y * 0.044787, 13.9, 2.0);
        assert!(!eye_underwater(&g.world, top, 13.9, 0.0));
    }

    #[test]
    fn camera_matches_edge_fade_and_coarse_negative_horizon_grid() {
        let mut g = flat_game();
        g.world.set(IVec3::new(127, 31, 2), Block::Water);
        g.world.set(IVec3::new(-128, 31, 42), Block::Kelp);
        g.world.set(IVec3::new(-127, 31, 120), Block::Flow7);
        let w = &g.world;
        crossing(w, Vec3::new(127.87, 31.87027, 2.34), 11.2, 2.0);
        crossing(w, Vec3::new(-127.27, 31.886522, 42.19), 2.1, 1.0);
        crossing(w, Vec3::new(-126.13, 31.13, 120.34), 11.2, 2.0);
        crossing(w, Vec3::new(-129.6, 31.908287, 4.4), 11.2, 2.0);
        assert!(!eye_underwater(w, Vec3::new(500.0, 31.0, 12.0), 1.0, 2.0));
        assert!(!eye_underwater(w, Vec3::NAN, 0.0, 0.0));
    }

    fn settle(g: &mut Game) {
        for _ in 0..160 {
            if g.fluids.pending() == 0 {
                return;
            }
            g.advance_fluids(TICK);
        }
        panic!("water failed to settle ({} queued)", g.fluids.pending());
    }

    #[test]
    fn a_wave_advances_one_cell_per_tick_and_recedes_without_a_source() {
        let mut g = flat_game();
        let source = IVec3::new(13, 4, -6);
        assert!(g.set_block(source, Block::Water));
        assert_eq!(g.fluids.pending(), 11);
        g.advance_fluids(TICK);
        assert_eq!(g.fluids.changed, 4);
        for dir in HORIZONTAL {
            assert_eq!(g.world.get(source + dir), Block::Flow1);
            assert_eq!(g.world.get(source + dir * 2), Block::Air);
        }
        settle(&mut g);
        for dir in HORIZONTAL {
            for (i, &level) in LEVELS.iter().enumerate() {
                assert_eq!(g.world.get(source + dir * i as i32), level);
            }
            assert_eq!(g.world.get(source + dir * 8), Block::Air);
        }
        let stream = (source + IVec3::X).as_vec3() + Vec3::splat(0.3);
        assert!(g.flow(stream).x > 0.8);
        assert!(g.set_block(source, Block::Air));
        settle(&mut g);
        assert!(!g.world.blocks().iter().any(|b| b.is_water()));
        g.advance_fluids(TICK);
        assert_eq!(g.fluid_stats(), (0, 0));
    }

    #[test]
    fn a_hanging_source_drops_before_spreading_and_changes_route_after_digging() {
        let mut g = flat_game();
        let spring = IVec3::new(-12, 9, -4);
        assert!(g.set_block(spring, Block::Water));
        settle(&mut g);
        for y in 4..9 {
            assert_eq!(g.world.get(spring.with_y(y)), Block::Falling);
        }
        assert_eq!(g.world.get(spring + IVec3::X), Block::Air);
        let base = spring.with_y(4);
        assert_eq!(g.world.get(base + IVec3::X), Block::Flow1);
        assert_eq!(g.world.get(base + IVec3::Y + IVec3::X), Block::Air);
        assert!(g.flow((base + IVec3::Y).as_vec3() + Vec3::splat(0.5)).y < -0.8);
        assert!(g.set_block(base - IVec3::Y, Block::Air));
        settle(&mut g);
        assert_eq!(g.world.get(base - IVec3::Y), Block::Falling);
        assert_eq!(g.world.get(base + IVec3::X), Block::Air);
        assert!(g.set_block(base - IVec3::Y, Block::Stone));
        settle(&mut g);
        assert_eq!(g.world.get(base + IVec3::X), Block::Flow1);
        assert!(g.set_block(spring, Block::Air));
        settle(&mut g);
        assert!(!g.world.blocks().iter().any(|b| b.is_water()));
    }

    #[test]
    fn water_crosses_a_new_breach_then_drains_when_the_wall_is_closed() {
        let mut g = flat_game();
        let dam = IVec3::new(16, 4, 16);
        g.world.set(dam - IVec3::X, Block::Water);
        for z in -8..=8 {
            g.world.set(dam + IVec3::Z * z, Block::Stone);
        }
        // Untouched source terrain is static.
        g.advance_fluids(1.0);
        assert_eq!(g.fluid_stats(), (0, 0));
        assert!(g.set_block(dam, Block::Air));
        settle(&mut g);
        assert_eq!(g.world.get(dam + IVec3::X), Block::Flow2);
        assert!(g.set_block(dam, Block::Basalt));
        settle(&mut g);
        assert_eq!(g.world.get(dam + IVec3::X), Block::Air);
        assert_eq!(g.world.get(dam - IVec3::X), Block::Water);
    }

    #[test]
    fn two_springs_do_not_create_an_immortal_source_between_them() {
        let mut g = flat_game();
        let a = IVec3::new(-20, 4, -8);
        let b = a + IVec3::X * 2;
        g.set_block(a, Block::Water);
        g.set_block(b, Block::Water);
        settle(&mut g);
        assert_eq!(g.world.get(a + IVec3::X), Block::Flow1);
        g.set_block(a, Block::Air);
        settle(&mut g);
        assert_eq!(g.world.get(a), Block::Flow2);
        g.set_block(b, Block::Air);
        settle(&mut g);
        assert_eq!(g.world.get(a), Block::Air);
    }

    #[test]
    fn wet_plants_and_stacked_water_have_no_dry_seam() {
        let mut g = flat_game();
        let p = IVec3::new(5, 4, 5);
        g.world.set(p, Block::Kelp);
        g.world.set(p + IVec3::Y, Block::Water);
        assert_eq!(height(&g.world, p, p.as_vec3()), 1.0);
        let point = p.as_vec3() + Vec3::new(0.5, 0.99, 0.5);
        assert!(is_wet(&g.world, point));
        assert!((depth(&g.world, point) - 0.91).abs() < 0.001);
        assert!(!is_wet(&g.world, point + Vec3::Y));
    }

    #[test]
    fn queue_deduplicates_and_stays_in_bounds_at_a_world_corner() {
        let mut fluids = Fluids::default();
        let corner = IVec3::new(-HALF, HEIGHT - 1, HALF - 1);
        let id = index(corner);
        assert_eq!(cell(id), corner);
        for _ in 0..10 {
            fluids.wake(corner);
        }
        assert_eq!(fluids.pending(), 4);
        assert!(!fluids.push_index(id));
        assert!(!fluids.push_index(VOLUME as u32));
    }

    #[test]
    fn a_cascade_meets_the_lake_without_forming_a_second_surface() {
        let mut g = flat_game();
        let p = IVec3::new(22, 4, 7);
        for x in -3..=3 {
            for z in -3..=3 {
                g.world.set(p + IVec3::new(x, 0, z), Block::Water);
            }
        }
        let spring = p + IVec3::Y * 5;
        assert!(g.set_block(spring, Block::Water));
        settle(&mut g);
        assert_eq!(g.world.get(p + IVec3::Y), Block::Falling);
        assert_eq!(g.world.get(p + IVec3::Y + IVec3::X), Block::Air);
        assert_eq!(g.world.get(p), Block::Water);
        assert_eq!(flow_at(&g.world, p + IVec3::Y), Vec3::NEG_Y);
        assert_eq!(flow_at(&g.world, p - IVec3::X), Vec3::ZERO);
        assert!(g.set_block(spring, Block::Air));
        settle(&mut g);
        assert_eq!(g.world.get(p + IVec3::Y), Block::Air);
    }

    #[test]
    fn the_sea_refills_the_center_of_a_removed_raft() {
        let mut g = flat_game();
        let p = IVec3::new(-16, SEA - 1, -10);
        for x in -5..=5 {
            for z in -5..=5 {
                let top = p + IVec3::new(x, 0, z);
                g.world.set(top, Block::Water);
                g.world.set(top - IVec3::Y, Block::Water);
                g.world.set(top - IVec3::Y * 2, Block::Sand);
            }
        }
        for block in [Block::Planks, Block::Air] {
            for x in -3..=3 {
                for z in -3..=3 {
                    assert!(g.set_block(p + IVec3::new(x, 0, z), block));
                }
            }
            settle(&mut g);
        }
        assert_eq!(g.world.get(p), Block::Water);
        assert_eq!(flow_at(&g.world, p), Vec3::ZERO);
        assert!(g.set_block(p - IVec3::Y, Block::Air));
        settle(&mut g);
        assert_eq!(g.world.get(p - IVec3::Y), Block::Water);
    }

    #[test]
    fn a_connected_stream_can_still_flood_vegetation() {
        let mut g = flat_game();
        let p = IVec3::new(8, 4, -3);
        g.world.set(p + IVec3::X * 6, Block::Flower);
        assert!(g.set_block(p, Block::Water));
        settle(&mut g);
        assert_eq!(g.world.get(p + IVec3::X * 6), Block::Flow6);
    }

    #[test]
    fn sloping_water_and_current_are_continuous_across_a_chunk_seam() {
        let mut g = flat_game();
        let p = IVec3::new(15, 4, 0);
        g.world.set(p, Block::Water);
        g.world.set(p + IVec3::X, Block::Flow1);
        g.world.set(p + IVec3::X * 2, Block::Falling);
        let seam = p.as_vec3() + Vec3::new(1.0, 0.0, 0.35);
        let left = height(&g.world, p, seam);
        let right = height(&g.world, p + IVec3::X, seam);
        assert!((left - right).abs() < 1e-5);
        assert!(left > Block::Flow1.water_height() && left < Block::Water.water_height());
        assert_eq!(flow_at(&g.world, p), Vec3::X);
        assert_eq!(flow_at(&g.world, p + IVec3::X), Vec3::X);
        let falling = flow_at(&g.world, p + IVec3::X * 2);
        assert!(falling.x > 0.0 && falling.y < -0.75 && falling.length() <= 1.0001);
    }
}
