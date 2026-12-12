use super::*;
use crate::game::{Game, Input};
use std::collections::{HashSet, VecDeque};

fn empty() -> World {
    World::from_blocks(0, vec![Block::Air; VOLUME]).unwrap()
}

#[test]
fn saved_rows_are_x_then_z_then_y() {
    assert!(World::from_blocks(0, vec![Block::Stone; VOLUME - 1]).is_none());
    assert!(World::from_blocks(0, vec![Block::Stone; VOLUME + 1]).is_none());
    let mut world = empty();
    let origin = IVec3::new(-HALF, 0, -HALF);
    for (offset, index) in [
        (IVec3::ZERO, 0),
        (IVec3::X, 1),
        (IVec3::Z, SIDE as usize),
        (IVec3::Y, (SIDE * SIDE) as usize),
        (IVec3::new(SIDE - 1, HEIGHT - 1, SIDE - 1), VOLUME - 1),
    ] {
        assert!(world.set(origin + offset, Block::Crystal));
        assert_eq!(world.blocks()[index], Block::Crystal);
    }
    for p in [
        origin - IVec3::X,
        origin - IVec3::Y,
        origin - IVec3::Z,
        IVec3::new(HALF, 0, 0),
        IVec3::new(0, 0, HALF),
        IVec3::new(0, HEIGHT, 0),
        IVec3::splat(i32::MIN),
        IVec3::splat(i32::MAX),
    ] {
        assert!(!World::in_bounds(p));
        assert_eq!(world.get(p), Block::Air);
        assert!(!world.set(p, Block::Lantern));
    }
    let mut loaded = World::from_blocks(9, world.blocks().to_vec()).unwrap();
    assert!(loaded.blocks() == world.blocks());
    assert_eq!(loaded.take_dirty().len(), 256);
}

#[test]
fn dirty_halo_covers_negative_corners_once_without_wrapping() {
    let mut world = empty();
    let all = world.take_dirty();
    let unique = all.iter().copied().collect::<HashSet<_>>();
    assert_eq!(all.len(), 256);
    assert_eq!(unique.len(), 256);
    assert!(world.take_dirty().is_empty());
    for (p, expected) in [
        ((-1, 8, -1), vec![(-1, -1), (0, -1), (-1, 0), (0, 0)]),
        ((-16, 8, 3), vec![(-2, 0), (-1, 0)]),
        ((15, 8, 16), vec![(0, 0), (1, 0), (0, 1), (1, 1)]),
        ((-128, 8, 127), vec![(-8, 7)]),
        ((127, 8, -128), vec![(7, -8)]),
        ((2, 8, 4), vec![(0, 0)]),
    ] {
        let p = IVec3::from(p);
        assert!(world.set(p, Block::Water));
        assert!(world.set(p, Block::Slate));
        assert_eq!(
            world.take_dirty(),
            expected.into_iter().map(IVec2::from).collect::<Vec<_>>()
        );
        assert!(!world.set(p, Block::Slate));
        assert!(world.take_dirty().is_empty());
    }
}

#[test]
fn flow_halo_reaches_two_cells_across_positive_and_negative_chunks() {
    let mut world = empty();
    let _ = world.take_dirty();
    let p = IVec3::new(17, 31, -2);
    for b in [Block::Water, Block::Flow2, Block::Kelp, Block::Stone] {
        assert!(world.set(p, b));
        assert_eq!(
            world.take_dirty(),
            [IVec2::new(0, -1), IVec2::new(1, -1), IVec2::ZERO, IVec2::X]
        );
    }
    assert!(world.set(p, Block::Grass));
    assert_eq!(world.take_dirty(), [IVec2::new(1, -1)]);
}

#[test]
fn edited_overlook_respects_solid_roofs_and_ignores_sprites() {
    let mut world = empty();
    world.set(START - IVec3::Y, Block::Grass);
    world.set(START, Block::Flower);
    assert_eq!(world.spawn().0.y, START.y as f32);
    world.set(START.with_y(HEIGHT - 1), Block::Planks);
    assert_eq!(world.spawn().0.y, HEIGHT as f32);
}

#[test]
fn repeatable_coastline_and_open_sea() {
    let mut world = World::generate(618);
    assert_eq!(world.take_dirty().len(), 256);
    assert_eq!(world.spawn().0, START.as_vec3() + Vec3::new(0.5, 0.0, 0.5));
    assert!(world.blocks() == World::generate(618).blocks());
    assert!(world.blocks() != World::generate(619).blocks());
    assert!(
        world.blocks()[..(SIDE * SIDE) as usize]
            .iter()
            .all(|b| b.is_solid())
    );
    for z in -6..=6 {
        assert!(world.get(IVec3::new(-20, SEA - 1, z)).is_water());
        assert_eq!(world.get(IVec3::new(-20, SEA + 1, z)), Block::Air);
    }
    for (i, &b) in world.blocks().iter().enumerate() {
        if b == Block::Water {
            assert_ne!(world.blocks()[i - (SIDE * SIDE) as usize], Block::Air);
        }
    }
}

// Check full headroom at both ends of each one-block step. No flying,
// mining, or placing blocks is assumed for the authored footpaths.
fn reachable(w: &World, start: IVec3, target: IVec3) -> bool {
    let walkable = |p| {
        w.get(p - IVec3::Y).is_solid() && !w.get(p).is_solid() && !w.get(p + IVec3::Y).is_solid()
    };
    if !walkable(start) {
        return false;
    }
    let mut queue = VecDeque::from([start]);
    let mut seen = HashSet::from([start]);
    while let Some(p) = queue.pop_front() {
        if p == target {
            return true;
        }
        for d in [IVec3::X, IVec3::NEG_X, IVec3::Z, IVec3::NEG_Z] {
            for dy in [-1, 0, 1] {
                let q = p + d + IVec3::Y * dy;
                if !walkable(q)
                    || (dy == 1 && w.get(p + 2 * IVec3::Y).is_solid())
                    || (dy == -1 && w.get(q + 2 * IVec3::Y).is_solid())
                {
                    continue;
                }
                if seen.insert(q) {
                    queue.push_back(q);
                }
            }
        }
    }
    false
}

#[test]
fn discovery_routes_have_clear_stairs() {
    for seed in [618, u64::MAX] {
        let w = World::generate(seed);
        for (from, to) in [
            ((0, 40, 56), (-9, 34, 23)),
            ((-9, 34, 23), (-27, 34, 33)),
            ((17, 32, 20), (22, 55, 0)),
            ((0, 40, 56), (-7, 39, 65)),
            ((-7, 39, 65), (21, 15, 81)),
            ((21, 15, 81), (40, 36, 116)),
            ((57, 33, 105), (72, 42, 95)),
            ((62, 32, -49), (89, 61, -68)),
        ] {
            assert!(
                reachable(&w, from.into(), to.into()),
                "seed {seed} {from:?} to {to:?}"
            );
        }
    }
}

#[test]
fn climb_every_beacon_tread_and_return_to_the_overlook() {
    let mut game = Game::new(618);
    // Face the first tread from the entry floor. The first run has three
    // steps, then each pair takes us round another quarter of the lamp shaft.
    game.feet = Vec3::new(23.5, 37., -0.5);
    game.yaw = 0.;
    for y in 38..=55 {
        if y >= 41 && y % 2 == 1 {
            game.yaw -= std::f32::consts::FRAC_PI_2;
        }
        for frame in 0..60 {
            let input = Input {
                forward: frame < 26,
                jump: frame == 0,
                ..Input::default()
            };
            game.update(1. / 60., &input);
        }
        assert!(game.grounded(), "missed tread at y={y}, {:?}", game.feet);
        assert_eq!(game.feet.y, y as f32);
    }

    game.discoveries = 1 << 1;
    game.respawn();
    assert_eq!(game.feet, START.as_vec3() + Vec3::new(0.5, 0., 0.5));
    assert!(game.grounded() && !game.flying && !game.underwater());
    assert_eq!(game.discoveries, 1 << 1);
}

#[test]
fn swimmers_can_board_both_piers_and_recover_from_a_fall_off_the_bridge() {
    let mut game = Game::new(618);
    let swim = Input {
        forward: true,
        jump: true,
        ..Input::default()
    };
    for (water, landing) in [
        ((-7, 30, 15), (-7, 34, 21)),
        ((17, 30, 23), (17, 34, 18)),
        ((21, 12, 77), (21, 15, 80)),
        ((21, 12, 85), (21, 15, 82)),
    ] {
        let landing = IVec3::from(landing);
        game.respawn();
        game.feet = IVec3::from(water).as_vec3() + Vec3::new(0.5, 0., 0.5);
        game.yaw = if water.2 < landing.z {
            std::f32::consts::PI
        } else {
            0.
        };
        assert!(game.underwater(), "expected to start swimming at {water:?}");
        for _ in 0..180 {
            game.update(1. / 60., &swim);
            if game.feet.floor().as_ivec3() == landing {
                break;
            }
        }
        assert_eq!(game.feet.floor().as_ivec3(), landing, "from {water:?}");
        for _ in 0..30 {
            game.update(1. / 60., &Input::default());
        }
        assert!(game.grounded() && !game.underwater(), "from {water:?}");
        assert_eq!(game.feet.y, landing.y as f32);
    }
}
