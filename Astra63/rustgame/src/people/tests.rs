use super::*;
use Bone::*;
fn ground_mesh() -> Mesh {
    let mut m = Mesh::default();
    terrain::build(&mut m);
    crate::landmarks::build(&mut m);
    m
}
#[test]
fn outfits_have_complete_skinning_and_local_bounds() {
    for role in ROLES {
        let offset = 2048;
        let mesh = model(role, offset);
        assert!(mesh.vertices.len() > 10000);
        for v in &mesh.vertices {
            assert!(
                v.p.into_iter()
                    .chain(v.n)
                    .chain(v.motion)
                    .chain(v.uv)
                    .chain(v.data)
                    .all(f32::is_finite)
            );
            assert!((Vec3::from(v.n).length() - 1.).abs() < 0.004);
            assert!(
                v.p[0].abs() < 0.65 && v.p[2].abs() < 0.65 && v.p[1].abs() < 1.88,
                "{:?} {:?}",
                role,
                v.p
            );
            let [i, j, w, flutter] = v.motion;
            for n in [i, j] {
                assert!(((offset as f32)..(offset + COUNT) as f32).contains(&n));
            }
            assert!((0.0..=1.0).contains(&w) && flutter == 0.);
        }
        println!("{} {} triangles", role.name(), mesh.vertices.len() / 3);
    }
}
#[test]
fn walked_routes_and_carrying_contacts() {
    let terrain = ground_mesh();
    let village = Village::new(&terrain);
    let surface = footing::Surface::new(&terrain);
    println!(
        "cycles {:?}",
        village.routes.each_ref().map(|route| route.period())
    );
    let mut palette = Vec::new();
    let mut last = [Vec3::ZERO; 3];
    let mut distance = [0f32; 3];
    let mut max_speed = [0f32; 3];
    let mut min_space = 10f32;
    let mut min_margin = 10f32;
    let mut min_gap = 10f32;
    let mut max_gap = -10f32;
    for i in 0..60 * 155 {
        let t = i as f32 / 60.;
        palette.clear();
        village.animate(t, &mut palette);
        assert_eq!(palette.len(), 3 * COUNT);
        assert!(palette.iter().all(|m| m.is_finite()));
        for (j, role) in ROLES.into_iter().enumerate() {
            let point = |b: Bone, p: Vec3| palette[COUNT * j + b as usize].transform_point3(p);
            let center = point(Pelvis, Vec3::Y * 0.846);
            if i > 0 {
                distance[j] += last[j].xz().distance(center.xz());
                max_speed[j] = max_speed[j].max(center.distance(last[j]) * 60.);
            }
            last[j] = center;
            for prior in &last[..j] {
                min_space = min_space.min(prior.xz().distance(center.xz()));
            }
            assert!(center.xz().distance(terrain::WELL) > 1.20);
            min_margin = min_margin.min(terrain::clearance(center.x, center.z));

            // At least one sole should be weight-bearing throughout a walk.
            let gap = village.routes[j]
                .sample(t)
                .feet
                .map(|f| surface.gap(f, role.size()));
            let support = gap[0].min(gap[1]);
            min_gap = min_gap.min(support);
            max_gap = max_gap.max(support);
            for (s, thigh, shin, foot) in [(1., ThighL, ShinL, FootL), (-1., ThighR, ShinR, FootR)]
            {
                for (upper, lower, y) in [
                    (Pelvis, thigh, 0.846),
                    (thigh, shin, 0.451),
                    (shin, foot, 0.09),
                ] {
                    let joint = vec3(0.103 * s, y, 0.);
                    assert!(point(upper, joint).distance(point(lower, joint)) < 0.0001);
                }
            }
            if role != Role::Herbalist {
                let grip = if role == Role::Carrier { 0. } else { 0.278 };
                assert!(
                    point(HandL, vec3(0.194, 0.656, 0.)).distance(point(Load, Vec3::X * grip))
                        < 0.0001
                );
                if role == Role::Farmer {
                    assert!(
                        point(HandR, vec3(-0.194, 0.656, 0.))
                            .distance(point(Load, -Vec3::X * grip))
                            < 0.0001
                    );
                }
            }
        }
    }
    println!("155s travel {distance:?} m, peak speeds {max_speed:?} m/s");
    println!(
        "closest residents {min_space:.3} m, building clearance {min_margin:.3} m, sole gaps {min_gap:.4}..{max_gap:.4} m"
    );
    assert!(distance.iter().all(|d| *d > 60.));
    assert!(max_speed.iter().all(|d| *d < 2.8));
    assert!(min_space > 1.08 && min_margin > 0.25);
    assert!(min_gap > -0.03 && max_gap < 0.03);
}

#[test]
fn impacts_match_the_ground_and_reach_each_puddle() {
    let ground = ground_mesh();
    let village = Village::new(&ground);
    let field = footing::Surface::new(&ground);
    let mut puddles = [0usize; 4];
    let mut dust = [0usize; 3];
    for i in 0..90 * 60 {
        let hits = village.impacts(i as f32 / 60.);
        for (walker, slots) in hits.as_chunks::<4>().0.iter().enumerate() {
            assert!(
                slots
                    .iter()
                    .all(|slot| slot.w == 0. || (1.0..=2.4).contains(&slot.w.abs()))
            );
            let hit = slots[0];
            // Each newly planted foot is counted once.
            if hit.w == 0. || hit.w.abs() >= 1. + 1. / 60. {
                continue;
            }
            if hit.w > 0. {
                assert_eq!(crate::street::wet(hit.xz()), Some(hit.y));
                assert!(field.support(hit.xz()).0 < hit.y);
                let index = crate::street::pools()
                    .iter()
                    .position(|pool| pool.center.distance(hit.xz()) < 1.1)
                    .unwrap();
                puddles[index] += 1;
            } else {
                assert_eq!(crate::street::wet(hit.xz()), None);
                assert_eq!(field.support(hit.xz()).1, Mat::Grass as u8);
                assert!(hit.xz().distance(terrain::WELL) > 2.54);
                assert!(terrain::shore(hit.x, hit.z) > 0.54);
                assert!(terrain::trail(hit.x, hit.z) < -0.04);
                dust[walker] += 1;
            }
        }
    }
    println!("90s dry steps by resident {dust:?}, water impacts by pool {puddles:?}");
    assert!(puddles.into_iter().all(|n| n > 0));
    assert!(dust.into_iter().all(|n| n > 0));
}

#[test]
fn morning_camera_and_clock_stay_continuous_inside_each_cut() {
    use crate::morning::{CUTS, shot};
    let village = Village::new(&ground_mesh());
    assert_eq!(CUTS.last(), Some(&crate::camera::DURATION));
    let mut frames = 0;
    for (index, cut) in CUTS.windows(2).enumerate() {
        // The fourth shot stretches 2.37 seconds of the carrier's walk to 3.5 s.
        let rate = if index == 3 {
            2.37 / (cut[1] - cut[0])
        } else {
            1.
        };
        let mut prior = None;
        for i in (cut[0] * 60.) as u32..(cut[1] * 60.) as u32 {
            let (camera, clock) = shot(&village, i as f32 / 60.);
            let eye = camera.eye();
            assert!(camera.vp(16. / 9.).is_finite() && clock >= 0.);
            assert!(
                eye.y > terrain::height(eye.x, eye.z),
                "frame {i} at {eye:?}"
            );
            if let Some((p, c)) = prior {
                assert!(eye.distance(p) < 0.20, "camera jump on frame {i}");
                assert!(
                    f32::abs(clock - c - rate / 60.) < 0.00001,
                    "wrong playback rate on frame {i}"
                );
            }
            prior = Some((eye, clock));
            frames += 1;
        }
    }
    assert_eq!(frames, crate::camera::FRAMES);
    for t in [0., crate::camera::DURATION] {
        assert_eq!(shot(&village, t).0.fade, 0.);
    }
}
