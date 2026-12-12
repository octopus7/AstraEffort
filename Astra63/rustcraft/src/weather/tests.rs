use super::*;
use Block::*;

fn empty() -> World {
    World::from_blocks(0, vec![Air; SIDE * SIDE * HEIGHT as usize]).unwrap()
}

fn refresh(map: &mut Roofs, world: &mut World) -> bool {
    let dirty = world.take_dirty();
    map.update(world, &dirty)
}

fn value(map: &Roofs, x: i32, z: i32) -> u16 {
    map.data()[(z + HALF) as usize * SIDE + (x + HALF) as usize]
}

#[test]
fn empty_columns_and_extreme_coordinates_use_x_fastest() {
    let mut world = empty();
    let mut roofs = Roofs::default();
    assert!(roofs.update(&world, &[]));
    assert_eq!(roofs.data().len(), 256 * 256);
    assert!(roofs.data().iter().all(|&h| h == 0));
    assert!(!refresh(&mut roofs, &mut world));
    world.set(IVec3::new(-128, 0, 127), Stone);
    world.set(IVec3::new(127, 95, -128), Leaves);
    assert!(refresh(&mut roofs, &mut world));
    assert_eq!(roofs.data()[255 * 256], 256);
    assert_eq!(roofs.data()[255], 96 * 256);
    world.set(IVec3::new(-128, 0, 127), Air);
    assert!(refresh(&mut roofs, &mut world));
    assert_eq!(value(&roofs, -128, 127), 0);
    assert!(!refresh(&mut roofs, &mut world));
}

#[test]
fn roofs_shelter_liquids_and_non_solid_plants_do_not() {
    let mut world = empty();
    let mut roofs = Roofs::default();
    let p = IVec3::new(-37, 9, 18);
    let roof = p + 6 * IVec3::Y;
    world.set(p, Water);
    world.set(p + IVec3::Y, Reed);
    world.set(p + IVec3::Y * 3, Flower);
    world.set(roof, Roof);
    assert!(refresh(&mut roofs, &mut world));
    assert_eq!(value(&roofs, p.x, p.z), 16 * 256);
    world.set(p, Flow3);
    world.set(roof, Pine);
    assert!(!refresh(&mut roofs, &mut world));
    world.set(roof, Air);
    assert!(refresh(&mut roofs, &mut world));
    assert_eq!(value(&roofs, p.x, p.z), WET | (9 * 256 + 146));
    world.set(p, Kelp);
    assert!(refresh(&mut roofs, &mut world));
    assert_eq!(value(&roofs, p.x, p.z), WET | (9 * 256 + 230));
    world.set(p, Water);
    assert!(!refresh(&mut roofs, &mut world));
    world.set(p, Falling);
    assert!(refresh(&mut roofs, &mut world));
    assert_eq!(value(&roofs, p.x, p.z), WET | (10 * 256));
    world.set(p, Slate);
    assert!(refresh(&mut roofs, &mut world));
    assert_eq!(value(&roofs, p.x, p.z), 10 * 256);
}

#[test]
fn diagonal_flow_corner_updates_across_both_chunk_boundaries() {
    let mut world = empty();
    let mut roofs = Roofs::default();
    let p = IVec3::new(-1, 11, -1);
    world.set(p, Flow7);
    assert!(refresh(&mut roofs, &mut world));
    assert_eq!(value(&roofs, -1, -1), WET | (11 * 256 + 33));
    world.set(IVec3::new(0, 11, 0), Water);
    assert!(refresh(&mut roofs, &mut world));
    // The shared corner contains a weight-4 source and a weight-1 flow.
    assert_eq!(value(&roofs, -1, -1), WET | (11 * 256 + 73));
    assert_eq!(value(&roofs, 0, 0), WET | (11 * 256 + 221));
    world.set(IVec3::new(0, 12, 0), Water);
    assert!(refresh(&mut roofs, &mut world));
    assert_eq!(value(&roofs, -1, -1), WET | (11 * 256 + 89));
    let mut fresh = Roofs::default();
    assert!(fresh.update(&world, &[]));
    assert!(roofs.data() == fresh.data());
}
