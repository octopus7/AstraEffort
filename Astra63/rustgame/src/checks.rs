use crate::{camera, terrain};
use glam::*;

#[test]
fn assembled_mesh_and_joint_references_are_valid() {
    let (objects, stream, rig) = crate::world();
    let joint_count = rig.pose(0.).len();
    assert!(joint_count <= 4096);
    for (model, water) in [(&objects, false), (&stream, true)] {
        assert_eq!(model.vertices.len() % 3, 0);
        let mut zero_area = 0;
        for face in model.vertices.as_chunks::<3>().0 {
            let [a, b, c] = face.map(|v| Vec3::from(v.p));
            if (b - a).cross(c - a).length_squared() < 1e-20 {
                zero_area += 1;
            }
            for v in face {
                assert!(
                    v.p.into_iter()
                        .chain(v.n)
                        .chain(v.uv)
                        .chain(v.motion)
                        .chain(v.data)
                        .all(f32::is_finite)
                );
                let len = Vec3::from(v.n).length();
                assert!(
                    (0.997..=1.003).contains(&len),
                    "normal length {len} at {:?}, material {}",
                    v.p,
                    v.pigment[3]
                );
                assert_eq!(matches!(v.pigment[3], 17 | 18 | 28), water);
                assert_eq!(v.pigment[3], face[0].pigment[3]);
                if v.motion[0] >= 0. {
                    assert!(v.motion[0] < joint_count as f32 && v.motion[1] < joint_count as f32);
                }
            }
        }
        println!(
            "{} faces in {}. Zero area after world transformation: {}",
            model.vertices.len() / 3,
            if water { "stream" } else { "opaque" },
            zero_area
        );
        assert_eq!(zero_area, 0);
    }
}

#[test]
fn presets_and_tracking_shots() {
    for i in 0..camera::NAMES.len() {
        let c = camera::preset(i);
        let view = c.vp(1.5);
        assert!(view.is_finite() && view.inverse().is_finite());
    }
    let mut last = camera::film(0.);
    let mut min_clearance = f32::INFINITY;
    let mut max_step = 0.0f32;
    for frame in 0..camera::FRAMES {
        let t = frame as f32 / 60.;
        let cam = camera::film(t);
        let p = cam.eye();
        if !camera::SHOTS.contains(&t) {
            let step = p.distance(last.eye());
            assert!(step < 0.123, "frame {frame}, step {step}");
            max_step = max_step.max(step);
        }
        min_clearance = min_clearance.min(p.y - terrain::height(p.x, p.z));
        last = cam;
    }
    println!(
        "Camera min terrain clearance {min_clearance:.4} m, largest within-shot step {max_step:.4} m"
    );
    assert!(min_clearance > 0.08);
}

#[test]
fn grade_is_finite_and_preserves_neutral_luminance_order() {
    let mut last = 0.;
    for i in 0..=128 {
        let c = crate::palette::grade(Vec3::splat(i as f32 / 128.));
        assert!(c.is_finite() && c.min_element() >= 0. && c.max_element() <= 1.);
        let y = c.dot(vec3(0.26, 0.64, 0.10));
        assert!(y >= last);
        last = y;
    }
}

#[test]
fn both_scores_cover_the_frame_clock() {
    let expected_samples = 48_000 * camera::FRAMES / 60;
    for name in ["film", "village"] {
        let wav = std::fs::read(format!("assets/audio/{name}.wav")).unwrap();
        assert_eq!(&wav[..4], b"RIFF");
        assert_eq!(&wav[8..12], b"WAVE");
        assert_eq!(&wav[20..24], &[1, 0, 2, 0]);
        assert_eq!(&wav[24..28], &48000u32.to_le_bytes());
        assert_eq!(&wav[34..36], &16u16.to_le_bytes());
        let data = wav.windows(4).position(|s| s == b"data").unwrap();
        assert_eq!(
            u32::from_le_bytes(wav[data + 4..data + 8].try_into().unwrap()),
            expected_samples * 4
        );
    }
}
