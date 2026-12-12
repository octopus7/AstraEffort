//! Player commands retain just their own cell changes. Water, daylight, the
//! avatar and unrelated edits keep progressing through an undo or redo.
use super::{Event, Game, movement, water::Fluids};
use crate::{block::Block, world::World};
use glam::IVec3;
use std::collections::{HashMap, VecDeque};

const LIMIT: usize = 128;

#[derive(Clone, Copy, PartialEq)]
pub(super) enum EditKind {
    Mine,
    Place,
    Set,
}

struct Change {
    pos: IVec3,
    before: Block,
    after: Block,
}

impl Change {
    fn target(&self, undo: bool) -> Block {
        if undo { self.before } else { self.after }
    }
}

struct Action {
    kind: EditKind,
    cells: Vec<Change>,
}

impl Action {
    fn apply(&self, world: &mut World, fluids: &mut Fluids, events: &mut Vec<Event>, undo: bool) {
        for cell in &self.cells {
            let pos = cell.pos;
            let old = world.get(pos);
            let block = cell.target(undo);
            let changed = world.set(pos, block);
            fluids.edited(world, pos, old);
            if !changed {
                // A reservoir can already have replenished a mined spring.
                continue;
            }
            if self.kind != EditKind::Set {
                events.push(if (self.kind == EditKind::Mine) != undo {
                    Event::Break { pos, block: old }
                } else {
                    Event::Place { pos, block }
                });
            }
        }
    }
}

struct Watch {
    current: Block,
    users: usize,
}

#[derive(Default)]
pub(super) struct History {
    actions: VecDeque<Action>,
    // Everything before the cursor is applied, everything after can be redone.
    cursor: usize,
    // Repeated edits share one guard, retired with the last referencing action.
    watched: HashMap<IVec3, Watch>,
    blocked: bool,
}

impl History {
    fn forget(&mut self, action: Action) {
        for cell in action.cells {
            let guard = self.watched.get_mut(&cell.pos).unwrap();
            guard.users -= 1;
            if guard.users == 0 {
                self.watched.remove(&cell.pos);
            }
        }
    }

    fn record(&mut self, action: Action) {
        self.blocked = false;
        // An out-of-band write to this cell severs the chain of known states.
        if action.cells.iter().any(|cell| {
            self.watched
                .get(&cell.pos)
                .is_some_and(|w| w.current != cell.before)
        }) {
            *self = Self::default();
        }
        while self.actions.len() > self.cursor {
            let discarded = self.actions.pop_back().unwrap();
            self.forget(discarded);
        }
        if self.actions.len() == LIMIT {
            let oldest = self.actions.pop_front().unwrap();
            self.forget(oldest);
        }
        for cell in &action.cells {
            let guard = self.watched.entry(cell.pos).or_insert(Watch {
                current: cell.before,
                users: 0,
            });
            guard.current = cell.after;
            guard.users += 1;
        }
        self.actions.push_back(action);
        self.cursor = self.actions.len();
    }

    /// Observe trusted solver writes without growing history. A water level
    /// can change dozens of times between the player's edit and the next key.
    pub fn fluid_change(&mut self, pos: IVec3, before: Block, after: Block) {
        if let Some(guard) = self.watched.get_mut(&pos) {
            if guard.current == before {
                guard.current = after;
            } else {
                *self = Self::default();
            }
        }
    }
}

impl Game {
    /// A single explicit block write is also a command, without click sounds.
    pub fn set_block(&mut self, pos: IVec3, block: Block) -> bool {
        self.edit(pos, block, EditKind::Set)
    }

    pub(super) fn edit(&mut self, pos: IVec3, after: Block, kind: EditKind) -> bool {
        let before = self.world.get(pos);
        if pos.y == 0
            || !World::in_bounds(pos)
            || before == after
            || (after.is_solid() && movement::overlaps(self.feet, pos))
        {
            return false;
        }
        let mut cells = vec![Change { pos, before, after }];
        if kind == EditKind::Mine {
            // A support and every uprooted stem form one indivisible action.
            let mut pos = pos + IVec3::Y;
            loop {
                let before = self.world.get(pos);
                if !before.is_plant() {
                    break;
                }
                let after = if before == Block::Kelp {
                    Block::Water
                } else {
                    Block::Air
                };
                cells.push(Change { pos, before, after });
                pos += IVec3::Y;
            }
        }
        let action = Action { kind, cells };
        action.apply(&mut self.world, &mut self.fluids, &mut self.events, false);
        self.history.record(action);
        true
    }

    pub fn undo(&mut self) -> bool {
        self.replay(true)
    }

    pub fn redo(&mut self) -> bool {
        self.replay(false)
    }

    /// Whether the last undo or redo stopped because the avatar was in the way.
    pub fn history_blocked(&self) -> bool {
        self.history.blocked
    }

    fn replay(&mut self, undo: bool) -> bool {
        let history = &mut self.history;
        history.blocked = false;
        if undo && history.cursor == 0 {
            return false;
        }
        let index = history.cursor - usize::from(undo);
        let Some(action) = history.actions.get(index) else {
            return false;
        };
        // Check the entire transaction before touching any cell or event.
        if action
            .cells
            .iter()
            .any(|c| history.watched[&c.pos].current != self.world.get(c.pos))
        {
            *history = History::default();
            return false;
        }
        if action
            .cells
            .iter()
            .any(|c| c.target(undo).is_solid() && movement::overlaps(self.feet, c.pos))
        {
            history.blocked = true;
            return false; // Keep this action so the player can move and retry.
        }
        action.apply(&mut self.world, &mut self.fluids, &mut self.events, undo);
        for cell in &action.cells {
            history.watched.get_mut(&cell.pos).unwrap().current = cell.target(undo);
        }
        history.cursor = if undo { index } else { index + 1 };
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::game::{Input, flat_game};
    use glam::Vec3;

    fn click(g: &mut Game, mine: bool) {
        g.update(
            0.0,
            &Input {
                mine,
                place: !mine,
                ..Input::default()
            },
        );
        g.update(0.0, &Input::default());
    }

    fn settle(g: &mut Game) {
        for _ in 0..256 {
            if g.fluid_stats().1 == 0 {
                return;
            }
            g.advance_fluids(1.0 / 12.0);
        }
        panic!("water still active after 256 ticks");
    }

    #[test]
    fn grouped_reeds_and_kelp_round_trip_without_rewinding_other_changes() {
        for (stem, replacement) in [(Block::Reed, Block::Air), (Block::Kelp, Block::Water)] {
            let mut g = flat_game();
            let p = IVec3::new(0, 5, -3);
            g.world.set(p, Block::Sand);
            for i in 1..=3 {
                g.world.set(p + IVec3::Y * i, stem);
            }
            click(&mut g, true);
            assert_eq!(g.world.get(p), Block::Air);
            for i in 1..=3 {
                assert_eq!(g.world.get(p + IVec3::Y * i), replacement);
            }
            let outside = p + IVec3::X * 25;
            g.world.set(outside, Block::Brass);
            g.time = 0.2;
            g.select(6);
            let mined = g.world.blocks().to_vec();
            assert!(g.undo());
            assert!(!g.undo());
            assert_eq!(g.world.get(p), Block::Sand);
            for i in 1..=3 {
                assert_eq!(g.world.get(p + IVec3::Y * i), stem);
            }
            assert_eq!(g.world.get(outside), Block::Brass);
            assert_eq!(g.time, 0.2);
            assert_eq!(g.selected, 6);
            assert!(g.redo());
            assert!(!g.redo());
            assert!(g.world.blocks() == mined);
        }
    }

    #[test]
    fn blocked_solid_restorations_are_atomic_and_can_be_retried() {
        let mut g = flat_game();
        let p = IVec3::new(0, 5, -3);
        g.world.set(p, Block::Log);
        g.world.set(p + IVec3::Y, Block::Flower);
        click(&mut g, true);
        let outside = g.feet;
        g.feet = Vec3::new(0.5, 4.0, -2.5);
        g.events.clear();
        assert!(!g.undo() && g.history_blocked());
        assert_eq!(g.world.get(p + IVec3::Y), Block::Air);
        assert!(g.events.is_empty());
        g.feet = outside;
        assert!(g.undo() && !g.history_blocked());
        assert_eq!(g.world.get(p + IVec3::Y), Block::Flower);
        click(&mut g, false);
        assert_eq!(g.world.get(p + IVec3::Z), Block::Grass);
        assert!(g.undo());
        g.feet.z = -1.5;
        assert!(!g.redo() && g.history_blocked());
        g.feet = outside;
        assert!(g.redo() && !g.history_blocked());
        assert_eq!(g.world.get(p + IVec3::Z), Block::Grass);
    }

    #[test]
    fn untracked_writes_cannot_be_overwritten_even_if_they_look_like_fluid() {
        let mut g = flat_game();
        let p = IVec3::new(0, 5, -3);
        g.world.set(p, Block::Clay);
        g.world.set(p + IVec3::Y, Block::Reed);
        click(&mut g, true);
        g.world.set(p + IVec3::Y, Block::Flow2);
        let before = g.world.blocks().to_vec();
        assert!(!g.undo() && !g.history_blocked());
        assert!(g.world.blocks() == before);
        assert!(!g.redo());
        assert!(g.set_block(p, Block::Lantern));
        assert!(g.undo());
        g.world.set(p, Block::Water);
        assert!(!g.redo());
        assert_eq!(g.world.get(p), Block::Water);
    }

    #[test]
    fn a_solver_tick_cannot_legitimize_an_untracked_write() {
        let mut g = flat_game();
        let p = IVec3::new(7, 4, 2);
        assert!(g.set_block(p, Block::Water));
        assert!(g.set_block(p, Block::Air));
        g.world.set(p, Block::Flow5);
        settle(&mut g);
        assert_eq!(g.world.get(p), Block::Air);
        assert!(!g.undo() && !g.redo());
    }

    #[test]
    fn history_is_bounded_and_only_successful_edits_discard_the_redo_branch() {
        let mut g = flat_game();
        let p = IVec3::new(-100, 4, 15);
        for i in 0..LIMIT + 8 {
            assert!(g.set_block(p + IVec3::X * i as i32, Block::Slate));
        }
        assert_eq!(g.history.watched.len(), LIMIT);
        for _ in 0..LIMIT {
            assert!(g.undo());
        }
        assert!(!g.undo());
        assert_eq!(g.world.get(p), Block::Slate);
        assert!(!g.set_block(IVec3::ZERO, Block::Air));
        assert!(!g.set_block(p, Block::Slate));
        assert!(g.redo());
        assert!(g.set_block(p, Block::Crystal));
        assert!(!g.redo());
        assert_eq!(g.history.watched.len(), 2);
        for i in 0..LIMIT * 2 {
            assert!(g.set_block(
                p,
                if i % 2 == 0 {
                    Block::Log
                } else {
                    Block::Planks
                }
            ));
        }
        assert_eq!(g.history.watched.len(), 1);
        for _ in 0..LIMIT {
            assert!(g.undo());
        }
        for _ in 0..LIMIT {
            assert!(g.redo());
        }
        assert_eq!(g.world.get(p), Block::Planks);
    }

    #[test]
    fn replacing_a_plant_with_a_spring_drains_and_restarts_the_stream() {
        let mut g = flat_game();
        let p = IVec3::new(0, 4, -3);
        g.world.set(p, Block::Fern);
        g.pitch = -0.35;
        g.select(8);
        assert_eq!(g.target().unwrap().pos, p);
        click(&mut g, false);
        settle(&mut g);
        assert_eq!(g.world.get(p), Block::Water);
        let stream = p + IVec3::X * 5;
        assert_eq!(g.world.get(stream), Block::Flow5);
        assert!(g.undo());
        assert_eq!(g.world.get(p), Block::Fern);
        assert_eq!(g.world.get(stream), Block::Flow5);
        settle(&mut g);
        assert_eq!(g.world.get(stream), Block::Air);
        assert_eq!(g.world.get(p), Block::Fern);
        assert!(g.redo());
        settle(&mut g);
        assert_eq!(g.world.get(stream), Block::Flow5);
    }

    #[test]
    fn a_refilled_ocean_cell_does_not_block_undo_or_redo() {
        let mut g = flat_game();
        let p = IVec3::new(0, 5, 0);
        g.feet.y = 7.0;
        g.pitch = -std::f32::consts::FRAC_PI_2;
        for x in -2..=2 {
            for z in -2..=2 {
                let q = p + IVec3::new(x, 0, z);
                g.world.set(q, Block::Water);
                g.world.set(q - IVec3::Y, Block::Water);
            }
        }
        g.select(8);
        click(&mut g, true);
        assert_eq!(g.world.get(p), Block::Air);
        settle(&mut g);
        assert_eq!(g.world.get(p), Block::Water);
        assert!(g.undo());
        assert!(g.redo());
        assert_eq!(g.world.get(p), Block::Air);
        settle(&mut g);
        assert_eq!(g.world.get(p), Block::Water);
        assert!(g.set_block(p, Block::Planks));
        assert!(g.undo());
        settle(&mut g);
        assert!(g.redo());
        assert_eq!(g.world.get(p), Block::Planks);
    }

    #[test]
    fn planting_and_harvesting_stacked_kelp_preserves_the_underlying_water() {
        let mut g = flat_game();
        let p = IVec3::new(0, 4, 0);
        for y in 4..=5 {
            for x in -2..=2 {
                for z in -2..=2 {
                    g.world.set(IVec3::new(x, y, z), Block::Water);
                }
            }
        }
        g.feet.y = 7.0;
        g.pitch = -std::f32::consts::FRAC_PI_2;
        g.assign(Block::Kelp);
        click(&mut g, false);
        click(&mut g, false);
        settle(&mut g);
        assert_eq!(g.world.get(p), Block::Kelp);
        assert_eq!(g.world.get(p + IVec3::Y), Block::Kelp);
        click(&mut g, true);
        settle(&mut g);
        assert_eq!(g.world.get(p + IVec3::Y), Block::Water);
        assert!(g.undo());
        assert_eq!(g.world.get(p + IVec3::Y), Block::Kelp);
        assert!(g.undo() && g.undo());
        settle(&mut g);
        assert_eq!(g.world.get(p), Block::Water);
        assert_eq!(g.world.get(p + IVec3::Y), Block::Water);
        assert!(g.redo() && g.redo() && g.redo());
        settle(&mut g);
        assert_eq!(g.world.get(p), Block::Kelp);
        assert_eq!(g.world.get(p + IVec3::Y), Block::Water);
    }

    #[test]
    fn splitwater_falls_source_and_falling_sheet_can_be_edited_and_restored() {
        let mut g = Game::new(618);
        g.toggle_flight();
        let source = IVec3::new(-37, 48, 6);
        g.feet = Vec3::new(-36.5, 50.0, 6.5);
        g.pitch = -std::f32::consts::FRAC_PI_2;
        g.select(8);
        assert_eq!(g.target().unwrap().pos, source);
        click(&mut g, true);
        assert_eq!(g.world.get(source), Block::Air);
        settle(&mut g);
        assert_eq!(g.world.get(source), Block::Flow1);
        assert!(g.undo());
        settle(&mut g);
        assert_eq!(g.world.get(source), Block::Water);
        assert!(g.redo());
        settle(&mut g);
        assert_eq!(g.world.get(source), Block::Flow1);
        assert!(g.undo());
        settle(&mut g);

        // Aim through each curtain at the rock face behind it. Replace one
        // falling cell, then mine the plug and let the cascade flow again.
        g.pitch = 0.0;
        g.select(3);
        for curtain in [IVec3::new(-37, 44, 7), IVec3::new(-37, 39, 10)] {
            g.feet = curtain.as_vec3() + Vec3::new(0.5, -1.2, 2.5);
            let hit = g.target().unwrap();
            assert_eq!(hit.pos + hit.normal, curtain);
            assert_eq!(g.world.get(curtain), Block::Falling);
            click(&mut g, false);
            settle(&mut g);
            assert_eq!(g.world.get(curtain), Block::Planks);
            click(&mut g, true);
            assert_eq!(g.world.get(curtain), Block::Air);
            settle(&mut g);
            assert_eq!(g.world.get(curtain), Block::Falling);
            assert!(g.undo());
            assert_eq!(g.world.get(curtain), Block::Planks);
            assert!(g.undo());
            assert_eq!(g.world.get(curtain), Block::Falling);
            assert!(g.redo());
            assert_eq!(g.world.get(curtain), Block::Planks);
            assert!(g.redo());
            settle(&mut g);
            assert_eq!(g.world.get(curtain), Block::Falling);
        }
    }
}
