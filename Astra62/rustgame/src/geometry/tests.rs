use super::*;
use crate::{bank, horizon, nature, ruin, terrain, village, water};

#[test]
fn every_scene_pass_has_finite_geometry() {
    let mut scene = terrain::build();
    let mut rng = Rng::new(48175);
    village::build(&mut scene, &mut rng);
    nature::build(&mut scene, &mut rng);
    ruin::build(&mut scene);
    bank::build(&mut scene);
    for (name, mesh) in [
        ("village", scene),
        ("hills", horizon::build()),
        ("stream", water::build()),
        ("wind and spray", water::airborne(1.333)),
    ] {
        assert!(!mesh.meshes().is_empty(), "{name} is empty");
        for part in mesh.meshes() {
            assert!(part.indices.len() <= 32768 && part.vertices.len() <= 32768);
            for vertex in &part.vertices {
                assert!(
                    vertex.position.is_finite()
                        && vertex.uv.is_finite()
                        && vertex.normal.is_finite(),
                    "invalid vertex in {name} at {:?}",
                    vertex.position
                );
            }
            let (faces, remainder) = part.indices.as_chunks::<3>();
            assert!(remainder.is_empty());
            for face in faces {
                let [a, b, c] = face.map(|i| part.vertices[i as usize].position);
                assert!(
                    (b - a).cross(c - a).length_squared() > 0.,
                    "collapsed face in {name}"
                );
            }
        }
    }
}

#[test]
fn spring_and_lower_stream_share_one_downhill_surface() {
    // A second water batch would take its refraction input from the first
    // water batch rather than the unmodified opaque scene.
    assert_eq!(water::build().meshes().len(), 1);
    let mut previous = f32::MAX;
    for i in 0..=88 {
        let x = -11.80 + i as f32 * 0.05;
        let z = terrain::creek(x);
        let level = terrain::water_level(x, z);
        let bed = if x < -terrain::EDGE {
            horizon::ground_level(vec2(x, z))
        } else {
            terrain::height(x, z)
        };
        assert!(level >= bed + 0.04, "exposed channel at {x}");
        assert!(level <= previous + 0.0001, "uphill flow at {x}");
        previous = level;
    }
    assert!((previous - 0.006).abs() < 0.0001);
}

#[test]
fn static_mesh_retains_distinct_wind_and_material_seams() {
    let solid = vert(Vec3::ZERO, WHITE, 0.);
    let right = vert(Vec3::X, WHITE, 0.);
    let upper = vert(Vec3::Y, WHITE, 0.);
    let mut hinged = solid;
    hinged.normal.w = 0.13;
    let mut painted = solid;
    painted.normal.x = -8.;
    painted.uv = vec2(0.5, 0.6);
    let mut geometry = Geometry::default();
    for start in [solid, hinged, painted] {
        geometry.tri([start, right, upper]);
    }
    let model = StaticModel::new(geometry, 4.);
    assert_eq!(model.meshes().len(), 1);
    let part = &model.meshes()[0];
    assert_eq!(part.vertices.len(), 5);
    assert_eq!(part.indices.len(), 9);
    assert_ne!(part.indices[0], part.indices[3]);
    assert_ne!(part.indices[3], part.indices[6]);
    assert_ne!(part.indices[0], part.indices[6]);
}
