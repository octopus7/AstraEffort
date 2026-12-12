use super::*;

#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn rendered_sheets_have_content_and_clear_edges() {
    let mut studio = Studio::new(1216, 760);
    let mut g = Gallery::new();
    let mut checked = 0;
    for tab in 0..TABS.len() {
        g.tab = tab;
        let pages = studio.r.catalog.groups[tab].len().div_ceil(PAGE);
        for page in 0..pages {
            g.page = page;
            let l = Layout::new(&studio.r.catalog, &g, studio.w, studio.h);
            for (time, yaw, pitch) in [
                (0., 0., 0.),
                (0.06, 0., 0.),
                (0.12, 0., 0.),
                (1.25, 0., 0.),
                (3.4, 0., 0.),
                (1.2, std::f32::consts::FRAC_PI_2, 0.18),
                (2.1, std::f32::consts::PI, -0.14),
                (3.5, -std::f32::consts::FRAC_PI_2, 0.70),
                (4.2, 0.275, -1.14),
                (5.1, -0.84, -std::f32::consts::PI),
                (2.77, 0.02, std::f32::consts::PI),
            ] {
                g.time = time;
                g.yaw = yaw;
                g.pitch = pitch;
                let pixels = studio.capture(&g);
                for s in &l.slots {
                    let r = s.rect;
                    let name = &studio.r.catalog.models[s.id].name;
                    let mut ink = 0;
                    let mut clipped = 0;
                    for y in r.top().ceil() as usize..r.bottom().floor() as usize {
                        for x in r.left().ceil() as usize..r.right().floor() as usize {
                            let i = (y * studio.w as usize + x) * 4;
                            if pixels[i..i + 3].iter().any(|&v| v < 192) {
                                ink += 1;
                                if !r
                                    .shrink(2.)
                                    .contains(egui::pos2(x as f32 + 0.5, y as f32 + 0.5))
                                {
                                    clipped += 1;
                                }
                            }
                        }
                    }
                    assert!(
                        ink > 40,
                        "Missing {name} at {time}s, yaw {yaw}, pitch {pitch}"
                    );
                    assert_eq!(
                        clipped, 0,
                        "Clipped {name} at {time}s, yaw {yaw}, pitch {pitch}"
                    );
                    checked += 1;
                }
            }
        }
    }
    println!("{checked} rendered specimen checks");
}

#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn interactive_exhibits_move_inside_their_frame() {
    let mut studio = Studio::new(912, 570);
    let mut g = Gallery::new();
    g.hidden = true;
    g.time = 1.79;
    let mut checked = 0;
    for tab in 0..TABS.len() {
        g.tab = tab;
        for index in 0..studio.r.catalog.groups[tab].len() {
            let id = studio.r.catalog.groups[tab][index];
            let model = &studio.r.catalog.models[id];
            if model.interaction.is_none() {
                continue;
            }
            let name = model.name.clone();
            g.focus = Some(index);
            g.page = index / PAGE;
            for (yaw, pitch) in [(0., 0.), (0.8, 0.38), (-1.31, -0.13)] {
                g.yaw = yaw;
                g.pitch = pitch;
                let mut initial = Vec::<u8>::new();
                for pose in [0., 0.29, 0.5, 0.81, 1.] {
                    g.pose = pose;
                    let frame = studio.capture(&g);
                    let width = studio.w as usize;
                    let height = studio.h as usize;
                    let mut ink = 0;
                    for (i, pixel) in frame.as_chunks::<4>().0.iter().enumerate() {
                        if pixel[..3].iter().any(|&v| v < 178) {
                            let (x, y) = (i % width, i / width);
                            assert!(
                                x > 1 && x + 2 < width && y > 1 && y + 2 < height,
                                "Clipped {name}, yaw {yaw}, pose {pose}"
                            );
                            ink += 1;
                        }
                    }
                    assert!(ink > 400, "No contents in {name} at pose {pose}");
                    if pose == 0. {
                        initial = frame;
                    } else if name == "Rotary phone" && pose == 1. {
                        // The dial springs all the way back. Its motion is
                        // checked at half time and its final pose must match.
                        assert!(initial == frame, "Dial did not come back to rest");
                    } else if pose == 1. || (name == "Rotary phone" && pose == 0.5) {
                        let delta = initial
                            .iter()
                            .zip(frame)
                            .filter(|(a, b)| a.abs_diff(*b) > 16)
                            .count();
                        assert!(
                            delta > 600,
                            "Action has no visible effect on {name} at yaw {yaw}"
                        );
                    }
                    checked += 1;
                }
            }
        }
    }
    println!("{checked} interactive frames at three view angles");
}

#[test]
fn invalid_dimensions_or_poses_are_rejected_before_opening_a_device() {
    for option in [
        "--samples 2",
        "--samples 16 --size 3840x2160",
        "--size 0x0",
        "--size 896xNaN",
        "--size 30000x40000",
        "--pose 1.1",
        "--pose -1",
        "--pose NaN",
        "--mode invalid",
        "--compare",
        "--compare --tab Retro --inspect 1 --mode Wireframe",
        "--compare --all --tab Retro --inspect 1",
        "--light dawn",
        "--azimuth inf",
        "--transparent --index",
        "--turntable 1",
        "--turntable 99999",
        "--turntable 24",
        "--tab Street --inspect 1,2 --turntable 36",
        "--tab Street --inspect 1 --duration 2",
        "--tab Street --inspect 1 --turntable 3 --duration -1",
        "--tab Trees --inspect all --inspect 2",
    ] {
        let args = option
            .split_whitespace()
            .map(String::from)
            .collect::<Vec<_>>();
        assert!(run("", &args).is_err());
    }
}

/// Diagnostic passes remain comparable even after a moonlit scene has
/// populated the highlight texture. The shadow direction follows the key.
#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn studio_light_changes_shading_without_tinting_diagnostics() {
    use crate::{gallery::Action, lighting::Light};
    let mut studio = Studio::new(880, 550);
    let mut g = Gallery::new();
    let id = studio
        .r
        .catalog
        .models
        .iter()
        .position(|m| m.name == "Storm lantern")
        .unwrap();
    let (tab, i) = studio.r.catalog.location(id);
    g.act(&studio.r.catalog, Action::Jump(tab, i));
    g.hidden = true;
    let count = |a: &[u8], b: &[u8]| {
        a.iter()
            .zip(b)
            .filter(|(p, q)| p.abs_diff(**q) > 12)
            .count()
    };
    let mut previous = studio.capture(&g);
    for light in Light::ALL.into_iter().skip(1) {
        g.light = light;
        let current = studio.capture(&g);
        assert!(
            count(&previous, &current) > 26000,
            "{:?} was not applied",
            light
        );
        previous = current;
    }
    g.azimuth = 119.;
    let moved = studio.capture(&g);
    assert!(count(&previous, &moved) > 11000);
    for mode in [1, 3, 4, 6] {
        g.mode = mode;
        g.light = Light::Daylight;
        let reference = studio.capture(&g);
        g.light = Light::Moonlight;
        let dimmed = studio.capture(&g);
        assert!(reference == dimmed, "Light leaked into {}", MODES[mode]);
    }
}

/// Switching the buoy and lighthouse off cannot change the paint or
/// reflections in the neighbouring static exhibits.
#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn glow_stays_local_to_lit_exhibits() {
    let mut studio = Studio::new(1120, 700);
    let mut g = Gallery::new();
    g.tab = TABS.iter().position(|&s| s == "Harbor").unwrap();
    g.light = crate::lighting::Light::Moonlight;
    g.time = 3.1;
    let l = Layout::new(&studio.r.catalog, &g, studio.w, studio.h);
    let lit = studio.capture(&g);
    g.pose = 1.;
    let dark = studio.capture(&g);
    let mut quiet = 0;
    let mut lit_count = 0;
    for item in &l.slots {
        let m = &studio.r.catalog.models[item.id];
        let r = item.rect.shrink(3.);
        let mut changed = 0;
        for y in r.top().ceil() as usize..r.bottom() as usize {
            let offset = |x: f32| (y * studio.w as usize + x as usize) * 4;
            let slice = offset(r.left().ceil())..offset(r.right());
            changed += lit[slice.clone()]
                .iter()
                .zip(&dark[slice])
                .filter(|(a, b)| a.abs_diff(**b) > 1)
                .count();
        }
        if m.interaction.is_none() {
            assert_eq!(changed, 0, "Neighbour changed {}", m.name);
            quiet += 1;
        }
        if m.emitter.is_some() {
            assert!(changed > 120, "No effect in {}", m.name);
            lit_count += 1;
        }
    }
    assert!(quiet >= 2 && lit_count >= 2);
}

/// Move a different silhouette, material and/or instanced population into
/// each viewport. Exclude up to five display levels per sample for the
/// paper gradient (up to 3) and the final screen-space dither (up to 2).
/// Average the remaining error to allow for tiny raster coverage differences.
#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn changing_slots_preserves_camera_light_and_placements() {
    let mut studio = Studio::new(1440, 900);
    let mut g = Gallery::new();
    g.hidden = true;
    g.time = 0.95;
    let l = Layout::new(&studio.r.catalog, &g, studio.w, studio.h);
    let before = studio.capture(&g);
    studio.r.catalog.groups[0].rotate_right(3);
    let after = studio.capture(&g);
    for (slot, s) in l.slots.iter().enumerate() {
        let p = s.rect;
        let q = l.slots[(slot + 3) % PAGE].rect;
        let mut delta = 0_u64;
        let inset = 4;
        for y in inset..p.height() as usize - inset {
            let line = |r: egui::Rect| {
                let start =
                    4 * ((r.top() as usize + y) * studio.w as usize + (r.left() as usize + inset));
                start..start + 4 * (p.width() as usize - 2 * inset)
            };
            delta += before[line(p)]
                .iter()
                .zip(&after[line(q)])
                .map(|(a, b)| a.abs_diff(*b).saturating_sub(5) as u64)
                .sum::<u64>();
        }
        let pixels = (p.width() as usize - 2 * inset) * (p.height() as usize - 2 * inset);
        let diff = delta as f64 / (3. * pixels as f64);
        let name = &studio.r.catalog.models[s.id].name;
        println!("{name}: {diff:.4} residual levels per channel");
        assert!(
            diff < 0.10,
            "{name} changes by {diff:.3} levels per channel when moved"
        );
    }
}

/// Exercise sub-pixel geometry, layered glass and an emissive object. A
/// previous opaque frame or bloom pass must never leave colour in zero alpha.
#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn png_cutouts_keep_coverage_and_clean_empty_pixels() {
    let mut studio = Studio::new(693, 509);
    let mut g = Gallery::new();
    g.hidden = true;
    g.light = crate::lighting::Light::Moonlight;
    for name in [
        "Hourglass",
        "Market bicycle",
        "Storm lantern",
        "Poppy field",
        "Telephone box",
    ] {
        let id = studio
            .r
            .catalog
            .models
            .iter()
            .position(|m| m.name == name)
            .unwrap();
        let (tab, index) = studio.r.catalog.location(id);
        g.tab = tab;
        g.focus = Some(index);
        g.page = index / PAGE;
        g.transparent = false;
        let paper = studio.capture(&g);
        assert!(paper.as_chunks::<4>().0.iter().all(|p| p[3] == 255));
        g.transparent = true;
        let cut = studio.capture(&g);
        let mut empty = 0;
        let mut partial = 0;
        let mut solid = 0;
        for (i, p) in cut.as_chunks::<4>().0.iter().enumerate() {
            let x = i % studio.w as usize;
            let y = i / studio.w as usize;
            if x < 2 || x > studio.w as usize - 3 || y < 2 || y > studio.h as usize - 3 {
                assert_eq!(*p, [0; 4], "{name} border");
            }
            match p[3] {
                0 => {
                    empty += 1;
                    assert_eq!(*p, [0; 4], "{name} RGB in clear pixel")
                }
                255 => solid += 1,
                _ => partial += 1,
            }
        }
        assert!(
            solid > 900 && partial > 150 && empty > 25000,
            "{name} {solid}/{partial}/{empty}"
        );
        if name == "Hourglass" || name == "Telephone box" {
            let glass = cut
                .as_chunks::<4>()
                .0
                .iter()
                .filter(|p| (15..130).contains(&p[3]) && p[2] > 55)
                .count();
            assert!(glass > 500, "{name}: {glass} translucent pixels");
        }
    }
}

#[test]
fn orbit_never_repeats_the_first_view_and_freezes_time_by_default() {
    let parse =
        |s: &str| args::parse(&s.split_whitespace().map(String::from).collect::<Vec<_>>()).unwrap();
    for (extra, length) in [("", 0.), (" --duration 8", 8.)] {
        let opt = parse(&format!("--tab Street --inspect 2 --turntable 16{extra}"));
        assert!(opt.g.spinning && opt.g.hidden);
        let orbit = opt.orbit.unwrap();
        for i in 0..16 {
            let (angle, time) = orbit.offset(i);
            assert!(angle < std::f32::consts::TAU);
            assert_eq!(time, length * i as f32 / 16.);
        }
        assert_eq!(orbit.offset(16), (std::f32::consts::TAU, length));
    }
}

/// Recompose straight-alpha cutouts over the same daylight paper. Viewing
/// slightly from below avoids including a projected floor shadow in the
/// reference. Test only partial coverage, where colour fringes would show.
#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn translucent_edges_composite_over_daylight() {
    let mut studio = Studio::new(763, 587);
    let mut g = Gallery::new();
    g.hidden = true;
    for name in [
        "Hourglass",
        "Bubbling cauldron",
        "Market bicycle",
        "Field poppy",
    ] {
        let id = studio
            .r
            .catalog
            .models
            .iter()
            .position(|m| m.name == name)
            .unwrap();
        let (tab, index) = studio.r.catalog.location(id);
        g.tab = tab;
        g.focus = Some(index);
        g.page = index / PAGE;
        g.pitch = -0.04 - studio.r.catalog.models[id].pitch;
        g.transparent = false;
        let paper = studio.capture(&g);
        g.transparent = true;
        let cut = studio.capture(&g);
        let mut error = 0.;
        let mut count = 0;
        for (i, (p, q)) in cut
            .as_chunks::<4>()
            .0
            .iter()
            .zip(paper.as_chunks::<4>().0.iter())
            .enumerate()
        {
            if p[3] == 0 || p[3] == 255 {
                continue;
            }
            let alpha = p[3] as f32 / 255.;
            let u = ((i % studio.w as usize) as f32 + 0.5) / studio.w as f32;
            let v = ((i / studio.w as usize) as f32 + 0.5) / studio.h as f32;
            let paper = 0.012 * (0.68 - v) - 0.013 * ((u - 0.5).powi(2) + (v - 0.5).powi(2));
            for (k, base) in [0.963, 0.958, 0.93].into_iter().enumerate() {
                let back = (base + paper) * 255.;
                let value = p[k] as f32 * alpha + back * (1. - alpha);
                error += (value - q[k] as f32).abs();
                count += 1;
            }
        }
        let mae = error / count as f32;
        println!("{name}: {mae:.3} mean absolute error on partial coverage");
        assert!(mae < 3. && count > 300, "Straight alpha mismatch on {name}");
    }
}

/// A radial cutout on the street puddles used to erase most of each rice
/// terrace. Check the colour on *both* sides, independent of the soil mesh.
#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn flooded_rice_terraces_reach_both_ends() {
    let mut studio = Studio::new(768, 768);
    let mut g = Gallery::new();
    g.tab = TABS.iter().position(|s| *s == "Harvest").unwrap();
    g.focus = studio.r.catalog.groups[g.tab]
        .iter()
        .position(|&id| studio.r.catalog.models[id].name == "Rice paddies");
    let plant = &studio.r.catalog.models[studio.r.catalog.groups[g.tab][g.focus.unwrap()]];
    g.hidden = true;
    g.yaw = -plant.yaw;
    g.pitch = std::f32::consts::FRAC_PI_2;
    let mut ends = [0; 2];
    let frame = studio.capture(&g);
    for (i, &[r, g, b, _]) in frame.as_chunks::<4>().0.iter().enumerate() {
        let x = i % 768;
        if (168..600).contains(&x) {
            continue;
        }
        if b.saturating_sub(r) > 30 && g.saturating_sub(r) > 35 {
            ends[usize::from(x >= 600)] += 1;
        }
    }
    assert!(
        ends.iter().all(|&count| count > 1000),
        "Water pixels on left and right {ends:?}"
    );
}

// The combined view must use the same projection, phase, illumination and
// material pass as four independent renders. Only shadow resolution, bloom
// taps and the position-dependent output grain should differ.
#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn compare_quadrants_match_independent_frames() {
    use crate::lighting::Light;
    const W: usize = 512;
    const H: usize = 352;
    let mut g = Gallery::new();
    g.compare = true;
    g.hidden = true;
    g.time = 2.28;
    g.yaw = -0.185;
    g.pose = 0.387;
    g.azimuth = 21.;
    let mut grids = Vec::new();
    {
        let mut studio = Studio::new((2 * W) as u32, (2 * H) as u32);
        for (tab, i) in [
            ("Travel", 6),
            ("Crops", 0),
            ("Workshop", 0),
            ("Harbor", 6),
            ("Retro", 0),
        ] {
            g.tab = TABS.iter().position(|t| t == &tab).unwrap();
            g.focus = Some(i);
            let grid = studio.capture(&g);
            grids.push((g.tab, i, grid));
        }
    }
    let mut single = Studio::new(W as u32, H as u32);
    g.compare = false;
    for (tab, i, grid) in grids {
        g.tab = tab;
        g.focus = Some(i);
        for (n, light) in Light::ALL.into_iter().enumerate() {
            g.light = light;
            let frame = single.capture(&g);
            let mut delta = 0u64;
            for y in 0..H {
                let start = 4 * ((y + H * (n / 2)) * W * 2 + W * (n % 2));
                let band = &grid[start..start + 4 * W];
                let row = &frame[y * 4 * W..(y + 1) * 4 * W];
                for (a, b) in row.iter().zip(band) {
                    delta += u64::from(a.abs_diff(*b).saturating_sub(2));
                }
            }
            let err = delta as f32 / (3 * W * H) as f32;
            println!("{} {light:?} comparison residual {err:.3}", TABS[g.tab]);
            assert!(
                err < 1.1,
                "Comparison changed {} in {light:?}: {err}",
                TABS[g.tab]
            );
        }
    }
}

/// A quarter-pixel pan across the same frozen blades should not cause
/// full on/off flashes. Sum the discrete second difference in coverage
/// over a one-pixel pan and compare to a single-sample reference.
#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn finer_samples_reduce_shimmer_without_thinning_the_stems() {
    let mut g = Gallery::new();
    g.tab = crate::gallery::CROP_TAB;
    g.time = 1.25;
    g.focus = Some(13);
    g.page = 1;
    g.transparent = true;
    g.hidden = true;
    let mut reference: Option<(i64, i64)> = None;
    for samples in [Sampling::One, Sampling::Four, Sampling::Sixteen] {
        let mut studio = Studio::sampled(663, 441, samples);
        let frames: Vec<_> = (0..=4)
            .map(|j| {
                g.pan.x = 0.25 * j as f32;
                studio
                    .capture(&g)
                    .as_chunks::<4>()
                    .0
                    .iter()
                    .map(|p| i32::from(p[3]))
                    .collect::<Vec<_>>()
            })
            .collect();
        let area: i64 = frames.iter().flatten().map(|&a| i64::from(a)).sum();
        let variation: i64 = frames
            .windows(3)
            .map(|a| {
                (0..a[0].len())
                    .map(|i| i64::from((a[0][i] - 2 * a[1][i] + a[2][i]).abs()))
                    .sum::<i64>()
            })
            .sum();
        println!("Barley {samples:?}: area {area}, second difference {variation}");
        if let Some((base, flicker)) = reference {
            assert!((area - base).abs() < base / 40, "Coverage changed");
            assert!(variation < flicker * 7 / 10, "Subpixel flicker");
        } else {
            assert!(area > 100_000 && variation > 5000);
            reference = Some((area, variation));
        }
    }
}

/// A bark UV should not double as a weight for moss. Compare pure albedo
/// in the lower trunk region and across the crown, excluding the backdrop.
#[test]
#[ignore = "Requires a Vulkan or DX12 adapter"]
fn silver_birch_keeps_pale_bark_through_the_season_switch() {
    let mut studio = Studio::new(704, 704);
    let mut g = Gallery::new();
    let model = studio
        .r
        .catalog
        .models
        .iter()
        .position(|m| m.name == "Silver birch")
        .unwrap();
    let (tab, id) = studio.r.catalog.location(model);
    g.tab = tab;
    g.focus = Some(id);
    g.hidden = true;
    g.transparent = true;
    g.mode = MODES.iter().position(|&s| s == "Albedo").unwrap();
    for angle in [0., 1.68, -1.19] {
        g.yaw = angle;
        g.pose = 0.;
        let autumn = studio.capture(&g);
        g.pose = 1.;
        let summer = studio.capture(&g);
        let mut trees = 0;
        let mut changed = 0;
        let mut crown = 0;
        let mut pale = 0;
        for (i, (&[r, g, b, a], &[nr, ng, nb, na])) in autumn
            .as_chunks::<4>()
            .0
            .iter()
            .zip(summer.as_chunks::<4>().0)
            .enumerate()
        {
            assert_eq!(a, na, "Season changed the leaf silhouette");
            if a < 245 {
                continue;
            }
            let y = i / 704;
            if (536..608).contains(&y) {
                trees += 1;
                if b >= 116 && g >= 139 && r >= 141 && r.abs_diff(b) < 96 {
                    pale += 1;
                }
                assert!(r.abs_diff(nr) <= 1 && g.abs_diff(ng) <= 1 && b.abs_diff(nb) <= 1);
            } else if y < 441 {
                crown += 1;
                if r.saturating_sub(nr) > 46 && r > g && ng > nr {
                    changed += 1;
                }
            }
        }
        println!("Birch {angle}: pale bark {pale}/{trees}, leaves {changed}/{crown}");
        assert!(pale > 350 && 2 * pale > trees);
        assert!(changed > 3000 && 4 * changed > crown);
    }
}
