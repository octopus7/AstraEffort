use super::*;
use crate::game::{Game, Input};

fn empty() -> World {
    World::from_blocks(1, vec![Air; (4 * HALF * HALF * HEIGHT) as usize]).unwrap()
}

fn frame(w: &World, eye: Vec3, time: f32, clock: f32) -> Vec<Vertex> {
    let mut out = Vec::new();
    geometry(w, eye, time, clock, &mut out);
    assert!(out.len() <= 1024 && out.len().is_multiple_of(4));
    for (i, v) in out.iter().enumerate() {
        assert!(Vec3::from_array(v.pos).is_finite());
        assert_eq!(v.attr & PARTICLE, PARTICLE);
        assert_eq!((v.attr >> 11) & 3, (i % 4) as u32);
    }
    out
}

#[test]
fn spray_tracks_a_player_built_fall_and_its_dam() {
    let mut w = empty();
    let eye = Vec3::new(4.5, 31.5, 5.5);
    w.set(IVec3::new(1, 29, 1), Stone);
    for y in 30..=36 {
        w.set(IVec3::new(1, y, 1), Falling);
    }
    w.set(IVec3::new(1, 37, 1), Water);
    let before = frame(&w, eye, 1.2, 0.5);
    assert!(!before.is_empty() && before.iter().all(|v| v.attr & DROP != 0 && v.pos[1] < 34.));
    assert_eq!(geometry(&w, eye, 1.2, 0.5, &mut Vec::new()), [[0.; 4]; 8]);
    w.set(IVec3::new(1, 33, 1), Stone);
    let after = frame(&w, eye, 1.2, 0.5);
    assert!(!after.is_empty() && after.iter().all(|v| v.pos[1] >= 34.));
    w.set(IVec3::new(1, 37, 1), Air);
    assert!(frame(&w, eye, 1.2, 0.5).is_empty());
}

#[test]
fn crossing_sheets_share_one_contact_on_the_actual_stream_mesh() {
    let mut w = empty();
    let pool = IVec3::new(-16, 28, 15);
    w.set(pool, Flow6);
    for side in [IVec3::NEG_X, IVec3::Z] {
        let p = pool + side;
        w.set(p - IVec3::Y, Stone);
        w.set(p, Falling);
        w.set(p + IVec3::Y, Falling);
        w.set(p + IVec3::Y * 2, Water);
    }
    let eye = pool.as_vec3() + Vec3::new(3., 2., -2.);
    let impacts = geometry(&w, eye, 2., 0.5, &mut Vec::new());
    let [x, y, z, strength] = impacts[0];
    assert!(strength > 0.);
    assert_eq!(impacts[1..], [[0.; 4]; 7]);
    assert!(y > pool.y as f32 + Flow6.water_height());
    let at = Vec3::new(x, y, z);
    assert!(crate::game::eye_underwater(
        &w,
        at - 0.001 * Vec3::Y,
        2.,
        0.
    ));
    assert!(!crate::game::eye_underwater(
        &w,
        at + 0.001 * Vec3::Y,
        2.,
        0.
    ));
    w.set(pool + IVec3::Y, Stone);
    assert_eq!(geometry(&w, eye, 2., 0.5, &mut Vec::new()), [[0.; 4]; 8]);
}

#[test]
fn splitwater_contacts_follow_the_dam_and_rerouted_flow() {
    let mut g = Game::new(618);
    let eye = Vec3::new(-21., 36., 18.);
    for block in [None, Some(Slate), Some(Air)] {
        if let Some(b) = block {
            for x in -38..=-36 {
                assert!(g.set_block(IVec3::new(x, 48, 7), b));
            }
            for _ in 0..600 {
                g.update(1. / 60., &Input::default());
                if g.fluid_stats().1 == 0 {
                    break;
                }
            }
            assert_eq!(g.fluid_stats().1, 0);
        }
        let mut out = Vec::new();
        let hits = geometry(&g.world, eye, 8., 0.5, &mut out);
        assert!(hits.windows(2).all(|s| s[0][3] >= s[1][3]));
        assert!(out.len() <= 128 * 4);
        if block == Some(Slate) {
            assert_eq!(hits, [[0.; 4]; 8]);
            assert!(out.is_empty());
        } else {
            let shore = if block.is_none() { 31.9 } else { 32.95 };
            assert!(
                hits.iter()
                    .any(|v| (v[1] - shore).abs() < 0.1 && v[3] > 0.8)
            );
            assert!(
                hits.iter()
                    .any(|v| (v[1] - 40.95).abs() < 0.1 && v[3] > 0.8)
            );
            assert!(!out.is_empty());
        }
    }
}

#[test]
fn habitats_and_daylight_select_the_effect() {
    let w = World::generate(618);
    let start = w.spawn().0 + Vec3::Y * 1.62;
    assert!(frame(&w, start, 8., 0.50).is_empty());
    let night = frame(&w, start, 8., 0.89);
    assert!(!night.is_empty() && night.iter().all(|v| v.attr & GLOW != 0));
    let dive = frame(&w, Vec3::new(-13., 29.6, 13.), 8., 0.5);
    assert!(!dive.is_empty() && dive.iter().all(|v| v.attr & GLINT != 0));
    let falls = frame(&w, Vec3::new(-21., 36., 18.), 8., 0.5);
    assert!(!falls.is_empty() && falls.iter().all(|v| v.attr & DROP != 0));
}
