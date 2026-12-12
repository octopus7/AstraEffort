use super::*;

fn verify(w: &World, vertices: &[Vertex]) {
    let (quads, trailing) = vertices.as_chunks::<4>();
    assert!(trailing.is_empty());
    for quad in quads {
        let face = (quad[0].attr >> 8) & 7;
        let normal = [
            Vec3::X,
            Vec3::NEG_X,
            Vec3::Y,
            Vec3::NEG_Y,
            Vec3::Z,
            Vec3::NEG_Z,
        ][face as usize];
        let points = |i: usize| Vec3::from_array(quad[i].pos);
        let cross = (points(1) - points(0)).cross(points(2) - points(0));
        assert!(cross.dot(normal) > 0.);
        for (corner, v) in quad.iter().enumerate() {
            assert_eq!(v.attr, ANIMAL | face << 8 | (corner as u32) << 11);
            assert_eq!(v.extra, quad[0].extra);
            assert_eq!(v.extra >> 24, 0);
            let p = Vec3::from_array(v.pos);
            let b = w.get(p.floor().as_ivec3());
            assert!(p.is_finite());
            if p.y < 32. {
                assert!(matches!(b, Block::Water | Block::Kelp), "{p:?} {b:?}");
                assert!(p.y < 31.9);
            } else {
                assert_eq!(b, Block::Air);
            }
        }
    }
}

#[test]
fn animals_remain_in_their_habitat_after_edits() {
    let mut w = World::generate(618);
    let mut out = Vec::new();
    for i in 0..48 {
        if i == 24 {
            for z in 22..30 {
                for y in 24..32 {
                    w.set(IVec3::new(7, y, z), Block::Stone);
                }
            }
        }
        out.clear();
        geometry(
            &w,
            Vec3::new(4.5, 29.1, 33.5),
            i as f32 * 0.5,
            0.5,
            &mut out,
        );
        assert!(out.iter().any(|v| v.pos[1] > 32.));
        assert!(out.iter().any(|v| v.pos[1] < 32.));
        verify(&w, &out);
    }
}

#[test]
fn absolute_time_is_repeatable_and_gulls_roost_at_night() {
    let world = World::generate(618);
    let eye = Vec3::new(-13., 29.6, 13.);
    let frame = |t| {
        let mut v = Vec::new();
        geometry(&world, eye, t, 0.89, &mut v);
        assert!(v.iter().all(|p| p.pos[1] < 32.));
        v.into_iter()
            .map(|p| (p.pos, p.attr, p.extra))
            .collect::<Vec<_>>()
    };
    let first = frame(8.);
    assert!(first != frame(8.25));
    assert!(first == frame(8.));
}
