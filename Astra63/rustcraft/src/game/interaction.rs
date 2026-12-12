use super::{Event, Game, Hit, Input, history::EditKind, water};
use crate::{block::Block, world::World};
use glam::{IVec3, Vec3};

/// The two triangles of one water surface meet along local x = z. The ray's
/// height above the surface varies linearly on either side of that diagonal.
fn water_hit(
    world: &World,
    cell: IVec3,
    eye: Vec3,
    dir: Vec3,
    entry: f32,
    exit: f32,
) -> Option<f32> {
    let above = |t: f32| {
        let p = eye + dir * t;
        p.y - cell.y as f32 - water::height(world, cell, p)
    };
    let mut start = entry;
    let mut gap = above(start);
    if gap <= 0.0 {
        return Some(start);
    }
    let origin = eye - cell.as_vec3();
    let dxz = dir.x - dir.z;
    let split = if dxz.abs() > 1e-7 {
        ((origin.z - origin.x) / dxz).clamp(start, exit)
    } else {
        exit
    };
    for end in [split, exit] {
        if end > start {
            let next = above(end);
            if next <= 0.0 {
                return Some(start + (end - start) * gap / (gap - next));
            }
            gap = next;
            start = end;
        }
    }
    None
}

/// Traverse voxel boundaries in ray order. A ray on a grid plane travels
/// directly into the adjoining voxel and a zero component never advances.
fn raycast(world: &World, eye: Vec3, dir: Vec3, reach: f32, sources: bool) -> Option<Hit> {
    if !eye.is_finite() || !dir.is_finite() {
        return None;
    }
    let mut cell = eye.floor().as_ivec3();
    let mut step = IVec3::ZERO;
    let mut next = Vec3::INFINITY;
    let mut stride = Vec3::INFINITY;
    for i in 0..3 {
        if dir[i].abs() > 1e-7 {
            step[i] = if dir[i] > 0.0 { 1 } else { -1 };
            let plane = cell[i] as f32 + if step[i] > 0 { 1.0 } else { 0.0 };
            next[i] = (plane - eye[i]) / dir[i];
            stride[i] = dir[i].recip().abs();
        }
    }

    let mut normal = IVec3::ZERO;
    let mut distance = 0.0;
    let mut in_water = water::is_wet(world, eye);
    loop {
        let exit = next.min_element();
        let block = world.get(cell);
        if block.is_solid() || (block.is_plant() && normal != IVec3::ZERO) {
            return Some(Hit {
                pos: cell,
                normal,
                distance,
                block,
            });
        }
        if sources
            && block == Block::Water
            && !in_water
            && let Some(hit) = water_hit(world, cell, eye, dir, distance, exit.min(reach))
        {
            return Some(Hit {
                pos: cell,
                normal: if hit > distance { IVec3::Y } else { normal },
                distance: hit,
                block,
            });
        }
        in_water &= water::wet(block);
        if exit > reach {
            return None;
        }
        // At a corner, skip voxels touched at just one mathematical point.
        normal = IVec3::ZERO;
        distance = exit;
        for i in [1, 0, 2] {
            if next[i] <= exit + 1e-6 {
                cell[i] += step[i];
                next[i] += stride[i];
                if normal == IVec3::ZERO {
                    normal[i] = -step[i];
                }
            }
        }
    }
}

impl Game {
    fn aim(&self, sources: bool) -> Option<Hit> {
        raycast(
            &self.world,
            self.eye(),
            self.forward(),
            if self.flying { 10.0 } else { 7.0 },
            sources,
        )
    }

    /// Water in hand lets the player collect a spring. Other tools reach
    /// through the water for bridges, seabed construction and underwater caves.
    pub fn target(&self) -> Option<Hit> {
        self.aim(self.selected_block() == Block::Water)
    }

    pub fn pick(&mut self) -> bool {
        let Some(hit) = self.target().or_else(|| self.aim(true)) else {
            return false;
        };
        if let Some(index) = self.slots.iter().position(|&b| b == hit.block) {
            self.select(index);
        } else {
            self.assign(hit.block);
        }
        self.events.push(Event::Pick { block: hit.block });
        true
    }

    fn mine(&mut self, hit: Hit) {
        if self.world.get(hit.pos) == hit.block {
            let replacement = if hit.block == Block::Kelp {
                Block::Water
            } else {
                Block::Air
            };
            self.edit(hit.pos, replacement, EditKind::Mine);
        }
    }

    fn place(&mut self, hit: Hit) {
        let block = self.selected_block();
        let stack = hit.block == block
            && matches!(block, Block::Reed | Block::Kelp)
            && hit.normal == IVec3::Y;
        let pos = if hit.block.is_plant() && !stack {
            hit.pos
        } else {
            hit.pos + hit.normal
        };
        let old = self.world.get(pos);
        if old.is_solid() {
            return;
        }
        if block.is_plant() {
            let below = self.world.get(pos - IVec3::Y);
            let stackable = matches!(block, Block::Reed | Block::Kelp) && below == block;
            if (!below.is_solid() && !stackable) || (block == Block::Kelp) != water::wet(old) {
                return;
            }
        }
        self.edit(pos, block, EditKind::Place);
    }

    pub(super) fn edit_input(&mut self, dt: f32, input: &Input) {
        if !input.mine && !input.place {
            self.action_delay = 0.0;
            return;
        }
        if input.mine != self.previous.mine || input.place != self.previous.place {
            self.action_delay = 0.0;
        } else {
            self.action_delay -= dt;
        }
        if self.action_delay <= 0.0 {
            self.action_delay += if input.mine { 0.155 } else { 0.18 };
            if let Some(hit) = self.target() {
                if input.mine {
                    self.mine(hit);
                } else {
                    self.place(hit);
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::game::flat_game;

    #[test]
    fn ray_starts_on_a_plane_and_crosses_negative_coordinates() {
        let mut g = flat_game();
        let pos = IVec3::new(-4, 5, -2);
        g.world.set(pos, Block::Lantern);
        let eye = Vec3::new(0.0, 5.5, -1.5);
        let hit = raycast(&g.world, eye, Vec3::NEG_X, 3.0, false).unwrap();
        assert_eq!(hit.pos, pos);
        assert_eq!(hit.normal, IVec3::X);
        assert_eq!(hit.distance, 3.0);
        assert!(raycast(&g.world, eye, Vec3::NEG_X, 2.99, false).is_none());
        assert!(raycast(&g.world, eye, Vec3::Y, 100.0, false).is_none());
        g.world.set(IVec3::new(-1, 5, -2), Block::Stone);
        let hit = raycast(&g.world, eye, Vec3::NEG_X, 0.5, false).unwrap();
        assert_eq!(hit.distance, 0.0);
    }

    #[test]
    fn a_corner_hit_skips_cells_touched_only_at_one_point() {
        let mut g = flat_game();
        g.world.set(IVec3::new(1, 5, 0), Block::Log);
        g.world.set(IVec3::new(0, 5, 1), Block::Log);
        g.world.set(IVec3::new(1, 5, 1), Block::Lantern);
        let hit = raycast(
            &g.world,
            g.eye(),
            (Vec3::X + Vec3::Z).normalize(),
            5.0,
            false,
        )
        .unwrap();
        assert_eq!(hit.block, Block::Lantern);
        assert_eq!(hit.normal.length_squared(), 1);
    }

    #[test]
    fn water_tool_selects_a_source_and_other_tools_reach_the_bottom() {
        let mut g = flat_game();
        let pos = IVec3::new(0, 4, 0);
        g.world.set(pos, Block::Water);
        g.pitch = -std::f32::consts::FRAC_PI_2;
        let floor = g.target().unwrap();
        assert_eq!(floor.pos, pos - IVec3::Y);
        assert_eq!(floor.normal, IVec3::Y);
        g.select(8);
        let source = g.target().unwrap();
        assert_eq!(source.pos, pos);
        assert!((source.distance - 0.72).abs() < 0.001);
        let high = Vec3::new(0.5, 4.95, 1.5);
        assert!(raycast(&g.world, high, Vec3::NEG_Z, 3.0, true).is_none());
        g.mine(source);
        assert_eq!(g.world.get(pos), Block::Air);
        assert!(g.fluid_stats().1 > 0);
    }

    #[test]
    fn pick_build_mine_and_repeat_use_the_aimed_face() {
        let mut g = flat_game();
        let p = IVec3::new(0, 5, -4);
        g.world.set(p, Block::Crystal);
        assert!(g.pick());
        assert_eq!(g.selected_block(), Block::Crystal);
        g.select(7);
        g.update(
            0.0,
            &Input {
                place: true,
                ..Input::default()
            },
        );
        assert_eq!(g.world.get(p + IVec3::Z), Block::Lantern);
        assert!(g.pick());
        assert_eq!(g.selected, 7);
        let mine = Input {
            mine: true,
            ..Input::default()
        };
        g.update(0.0, &mine);
        assert_eq!(g.world.get(p + IVec3::Z), Block::Air);
        g.update(0.1, &mine);
        assert_eq!(g.world.get(p), Block::Crystal);
        g.update(0.06, &mine);
        assert_eq!(g.world.get(p), Block::Air);
        assert_eq!(
            g.events
                .iter()
                .filter(|event| matches!(event, Event::Break { .. }))
                .count(),
            2
        );
    }

    #[test]
    fn building_cannot_entomb_the_player_or_break_the_base() {
        let mut g = flat_game();
        let p = IVec3::new(0, 4, 0);
        assert!(!g.set_block(p, Block::Stone));
        assert!(!g.set_block(p + IVec3::Y, Block::Stone));
        assert!(!g.set_block(IVec3::ZERO, Block::Air));
        assert!(g.set_block(p + IVec3::X, Block::Brick));
        assert!(g.set_block(p, Block::Water));
        assert_eq!(g.world.get(IVec3::ZERO), Block::Stone);
    }
}
