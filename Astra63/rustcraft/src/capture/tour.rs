//! Wall-clock soak test. The renderer, mesh generation and light propagation
//! are exercised while a repeatable script switches the lighthouse, starts a
//! spring on the deck and dams and releases the falls. No save is opened.
use super::*;
use crate::block::Block;
use glam::IVec3;
use std::{io::Write, time::Duration};

pub(super) const PERIOD: u32 = 15;
const VIEWS: [&str; 12] = [
    "start", "cove", "falls", "dive", "jetty", "grotto", "mill", "start", "dial", "bell", "aerial",
    "bay",
];
const MOUTH: IVec3 = IVec3::new(-37, 48, 7);
pub(super) const POOL: IVec3 = IVec3::new(-37, 36, 10);
pub(super) const DECK: IVec3 = IVec3::new(-9, 34, 27);
pub(super) const LENS: IVec3 = IVec3::new(22, 57, -3);

fn edit(game: &mut Game, tick: u32, route: &[&str]) -> Result<()> {
    let segment = tick / 60 / PERIOD;
    let step = tick % (PERIOD * 60);
    let view = route[segment as usize % route.len()];
    match (view, step) {
        ("start" | "beacon", 120 | 540) => {
            let block = if step == 120 {
                Block::Crystal
            } else {
                Block::Lantern
            };
            anyhow::ensure!(
                game.set_block(LENS, block) && game.world.get(LENS) == block,
                "beacon failed at {tick}"
            );
        }
        ("falls", 60 | 480) => {
            for x in -1..=1 {
                anyhow::ensure!(game.set_block(
                    MOUTH + IVec3::X * x,
                    if step == 60 { Block::Slate } else { Block::Air }
                ));
            }
        }
        ("falls", 450 | 880) => {
            anyhow::ensure!(
                game.world.get(POOL).is_water() == (step == 880),
                "fall failed at {tick}"
            );
        }
        ("jetty", 120 | 510) => {
            anyhow::ensure!(game.set_block(
                DECK,
                if step == 120 {
                    Block::Water
                } else {
                    Block::Air
                }
            ));
        }
        ("jetty", 290 | 880) => {
            anyhow::ensure!(
                game.world.get(DECK + IVec3::Z).is_water() == (step == 290),
                "drainage failed at {tick}"
            );
        }
        _ => {}
    }
    Ok(())
}

#[derive(Default)]
struct Sample {
    wall: Vec<f64>,
    fluid: u32,
    backlog: usize,
}

impl Sample {
    fn advance(&mut self, game: &mut Game, route: &[&str], tick: &mut u32, end: u32) -> Result<()> {
        while *tick < end {
            edit(game, *tick, route)?;
            game.update(1. / 60., &Default::default());
            game.events.clear();
            let (changes, pending) = game.fluid_stats();
            self.fluid += changes;
            self.backlog = self.backlog.max(pending);
            *tick += 1;
        }
        Ok(())
    }

    fn summarize(&mut self, sink: &mut impl Write, fps: u32) -> std::io::Result<()> {
        self.wall.sort_unstable_by(f64::total_cmp);
        let n = self.wall.len();
        let q = |p| self.wall[(n - 1) * p / 100];
        let slow = self.wall.iter().filter(|&&v| over_budget(v, fps)).count();
        writeln!(
            sink,
            "{n},{:.3},{:.3},{:.3},{:.3},{slow},{},{}",
            q(50usize),
            q(95),
            q(99),
            q(100),
            self.fluid,
            self.backlog
        )?;
        sink.flush()
    }
}

fn over_budget(ms: f64, fps: u32) -> bool {
    ms > 1000. / fps as f64
}

const SLOW_HEADER: &str = "frame,elapsed_s,script_s,view,scale_pct,tick,ticks_advanced,fluid_changes,pending,capture,simulation_ms,encode_ms,submit_ms,wait_ms,total_ms";

struct SlowFrame {
    frame: usize,
    elapsed: f64,
    script: f64,
    tick: u32,
    advanced: u32,
    changes: u32,
    pending: usize,
    capture: bool,
    marks: [f64; 3],
    total: f64,
}

impl SlowFrame {
    fn write(&self, out: &mut impl Write, view: &str, scale: u32) -> std::io::Result<()> {
        // These checkpoints all use the same monotonic start as frames.csv.
        // The wait includes the blocking device poll and host scheduling.
        let [sim, encoded, submitted] = self.marks;
        writeln!(
            out,
            "{},{:.9},{:.9},{view},{scale},{},{},{},{},{},{sim:.6},{:.6},{:.6},{:.6},{:.6}",
            self.frame,
            self.elapsed,
            self.script,
            self.tick,
            self.advanced,
            self.changes,
            self.pending,
            self.capture,
            encoded - sim,
            submitted - encoded,
            self.total - submitted,
            self.total
        )
    }
}

fn render(
    gpu: &Gpu,
    renderer: &mut Renderer,
    game: &mut Game,
    cam: Camera,
    mark: Option<Instant>,
) -> Result<[f64; 3]> {
    let lap = || mark.map_or(0., |start| start.elapsed().as_secs_f64() * 1000.);
    let simulated = lap();
    let mut enc = gpu.encoder();
    renderer.render(gpu, &mut game.world, cam, &Default::default(), &mut enc);
    let commands = enc.finish();
    let encoded = lap();
    gpu.queue.submit([commands]);
    let submitted = lap();
    gpu.device.poll(wgpu::PollType::wait_indefinitely())?;
    Ok([simulated, encoded, submitted])
}

pub(super) fn run(
    dir: &Path,
    gpu: &Gpu,
    renderer: &mut Renderer,
    game: &mut Game,
    duration: u32,
    fps: u32,
    weather_scale: Option<u32>,
) -> Result<()> {
    anyhow::ensure!(
        (1..=7200).contains(&duration) && (1..=144).contains(&fps),
        "tour limits are 1–7200 seconds at 1–144 Hz"
    );
    std::fs::create_dir_all(dir)?;
    let mut log = std::fs::File::create(dir.join("frames.csv"))?;
    writeln!(
        log,
        "start_s,end_s,view,frames,median_ms,p95_ms,p99_ms,max_ms,over_budget,fluid_changes,peak_queue"
    )?;
    let route = if weather_scale.is_some() {
        &weather_route::VIEWS
    } else {
        &VIEWS
    };
    let mut audit = weather_scale
        .map(|_| weather_route::open_log(dir))
        .transpose()?;
    let mut slow_log = if weather_scale.is_some() {
        let mut file = std::io::BufWriter::new(std::fs::File::create(dir.join("slow.csv"))?);
        writeln!(file, "{SLOW_HEADER}")?;
        Some(file)
    } else {
        None
    };
    let mut slow_frames = Vec::new();
    let mut views = Vec::new();
    for &name in route {
        views.push((name, preset(name, game)?));
    }
    let mut total = Sample::default();
    let mut tick = 0u32;
    // Warm caches and upload meshes before beginning the measured interval.
    render(gpu, renderer, game, views[0].1, None)?;
    let mut next = 0u64;
    let start = Instant::now();
    for moment in (0..duration).step_by(PERIOD as usize) {
        let end = duration.min(moment + PERIOD);
        let segment = (moment / PERIOD) as usize;
        let (name, base) = views[segment % views.len()];
        let scale = weather_scale.map(|first| weather_route::scale(first, segment));
        if let Some(percent) = scale
            && segment > 0
        {
            renderer.resize(gpu, weather_route::WIDTH, weather_route::HEIGHT, percent);
        }
        let shot = if scale.is_some() {
            weather_route::shot_time(name, moment, end)
        } else {
            moment as f64 + (end - moment) as f64 * 0.4
        };
        let mut sample = Sample::default();
        let mut captured = false;
        loop {
            let elapsed = start.elapsed().as_secs_f64();
            if elapsed >= end as f64 && !sample.wall.is_empty() && (captured || scale.is_none()) {
                break;
            }
            // Pin each weather photograph to the requested script instant,
            // even at low FPS or if a frame crosses the segment boundary.
            let instant = if scale.is_some() && !captured {
                elapsed.min(shot)
            } else {
                elapsed
            };
            let t = instant as f32;
            let mut cam = base;
            cam.seconds = t;
            let before_tick = tick;
            let before_fluid = sample.fluid;
            let mark = Instant::now();
            sample.advance(game, route, &mut tick, (instant * 60.).floor() as u32 + 1)?;
            if scale.is_some() {
                weather_route::animate(game, &mut cam, name, moment)?;
            } else {
                cam.studio.time = (0.715 + t / 1200.).fract();
                cam.forward = glam::Quat::from_rotation_y(0.09 * (t * 0.419).sin()) * cam.forward;
            }
            cam.underwater =
                crate::game::eye_underwater(&game.world, cam.eye, cam.seconds, cam.studio.wind);
            let marks = render(gpu, renderer, game, cam, scale.map(|_| mark))?;
            let measured = mark.elapsed().as_secs_f64() * 1000.;
            sample.wall.push(measured);
            let capture = !captured && elapsed >= shot;
            if scale.is_some() && over_budget(measured, fps) {
                slow_frames.push(SlowFrame {
                    frame: total.wall.len() + sample.wall.len(),
                    elapsed,
                    script: instant,
                    // The cursor points at the next tick. Log the last tick
                    // actually simulated, matching edit()'s zero-based index.
                    tick: tick - 1,
                    advanced: tick - before_tick,
                    changes: sample.fluid - before_fluid,
                    pending: game.fluid_stats().1,
                    capture,
                    marks,
                    total: measured,
                });
            }
            if capture {
                let path = dir.join(format!("{moment:05}-{name}.png"));
                let texture = &renderer.output().texture;
                if let (Some(log), Some(percent)) = (&mut audit, scale) {
                    anyhow::ensure!(
                        texture.width() == weather_route::WIDTH
                            && texture.height() == weather_route::HEIGHT,
                        "weather output size changed"
                    );
                    let pixels = gpu.readback(texture)?;
                    weather_route::save(log, &path, &pixels, name, game, cam, percent)?;
                } else {
                    gpu.capture(texture, &path)?;
                }
                captured = true;
            }
            next = (next + 1).max((start.elapsed().as_secs_f64() * fps as f64).ceil() as u64);
            let deadline = start + Duration::from_secs_f64(next as f64 / fps as f64);
            if let Some(wait) = deadline.checked_duration_since(Instant::now()) {
                std::thread::sleep(wait);
            }
        }
        if scale.is_some() {
            // A deadline can land between frames. Still execute the late
            // fall and drainage checks, including in the final segment.
            sample.advance(game, route, &mut tick, end * 60)?;
        }
        if let (Some(out), Some(percent)) = (&mut slow_log, scale) {
            for row in slow_frames.drain(..) {
                row.write(out, name, percent)?;
            }
            out.flush()?;
        }
        write!(log, "{moment},{end},{name},")?;
        sample.summarize(&mut log, fps)?;
        total.wall.append(&mut sample.wall);
        total.fluid += sample.fluid;
        total.backlog = total.backlog.max(sample.backlog);
    }
    let wall = start.elapsed().as_secs_f64();
    let mut summary = std::fs::File::create(dir.join("total.csv"))?;
    let size = renderer.output().texture.size();
    writeln!(
        summary,
        "seconds,width,height,hz,backend,frames,median_ms,p95_ms,p99_ms,max_ms,over_budget,fluid_changes,peak_queue"
    )?;
    write!(
        summary,
        "{wall:.3},{},{},{fps},{:?},",
        size.width,
        size.height,
        gpu.adapter.get_info().backend
    )?;
    total.summarize(&mut summary, fps)?;
    println!(
        "{} frames · {wall:.3} s · {} water updates",
        total.wall.len(),
        total.fluid
    );
    Ok(())
}

#[test]
fn slow_rows_preserve_the_pinned_clock_and_separate_submission_from_wait() {
    let slow = SlowFrame {
        frame: 176,
        elapsed: 6.125,
        script: 6.,
        tick: 360,
        advanced: 3,
        changes: 12,
        pending: 31,
        capture: true,
        marks: [1.25, 8.75, 9.],
        total: 47.5,
    };
    let mut buf = Vec::new();
    slow.write(&mut buf, "start", 75).unwrap();
    let line = std::str::from_utf8(&buf).unwrap();
    let fields: Vec<_> = line.trim_end().split(',').collect();
    assert_eq!(fields.len(), SLOW_HEADER.split(',').count());
    assert_eq!(
        fields[..10],
        [
            "176",
            "6.125000000",
            "6.000000000",
            "start",
            "75",
            "360",
            "3",
            "12",
            "31",
            "true",
        ]
    );
    let ms: Vec<f64> = fields[10..].iter().map(|v| v.parse().unwrap()).collect();
    assert_eq!(ms, [1.25, 7.5, 0.25, 38.5, 47.5]);
    assert_eq!(ms[..4].iter().sum::<f64>(), ms[4]);
}

#[test]
fn slow_threshold_matches_the_summary_at_different_frame_rates() {
    for fps in [1, 24, 30, 60, 144] {
        let budget = 1000. / fps as f64;
        let mut sample = Sample {
            wall: vec![budget + 0.001, budget, budget - 0.001, 2. * budget],
            ..Default::default()
        };
        assert!(!over_budget(budget, fps));
        let mut buf = Vec::new();
        sample.summarize(&mut buf, fps).unwrap();
        let summary = std::str::from_utf8(&buf).unwrap();
        assert_eq!(summary.split(',').nth(5), Some("2"));
    }
}

#[test]
fn scripted_water_edits_repeat() {
    let mut game = Game::new(crate::session::SEED);
    for step in 0..(VIEWS.len() as u32 * PERIOD * 60 * 2) {
        edit(&mut game, step, &VIEWS).unwrap();
        game.update(1. / 60., &Default::default());
        game.events.clear();
    }
    assert_eq!(game.fluid_stats().1, 0);
    assert_eq!(game.world.get(LENS), Block::Lantern);
    assert_eq!(game.world.get(DECK), Block::Air);
}

#[test]
fn full_weather_tour_tracks_swimming_lights_and_all_resolutions() {
    let route = &weather_route::VIEWS;
    let mut game = Game::new(crate::session::SEED);
    let views = route.map(|name| preset(name, &game).unwrap());
    let mut sample = Sample::default();
    let mut tick = 0;
    let mut scales = [0u32; weather_route::VIEWS.len()];
    let mut above_below = [false; 2];
    let mut hands = [false; 3];
    let (mut storm, mut clear, mut caustics) = (false, false, false);
    for start in (0..1200).step_by(PERIOD as usize) {
        let segment = (start / PERIOD) as usize;
        let i = segment % route.len();
        let name = route[i];
        let shot = weather_route::shot_time(name, start, start + PERIOD);
        let scale = weather_route::scale(100, segment);
        scales[i] |= 1 << (scale / 25 - 2);
        for step in start * 60..(start + PERIOD) * 60 {
            sample
                .advance(&mut game, route, &mut tick, step + 1)
                .unwrap();
            let mut cam = views[i];
            cam.seconds = step as f32 / 60.;
            weather_route::animate(&game, &mut cam, name, start).unwrap();
            let wet =
                crate::game::eye_underwater(&game.world, cam.eye, cam.seconds, cam.studio.wind);
            if name == "lagoon" {
                assert!(wet, "swim left water at {}s", cam.seconds);
            }
            if step == (shot * 60.) as u32 {
                if name == "waterline" {
                    above_below[wet as usize] = true;
                    let gap = crate::game::near_surface(
                        &game.world,
                        cam.eye,
                        cam.seconds,
                        cam.studio.wind,
                    )[2];
                    assert!((gap.abs() - 0.012).abs() < 0.0001);
                }
                let s = cam.studio;
                storm |= s.rain > 0.99;
                clear |= s.rain == 0.;
                caustics |= wet && s.rain < 0.1 && (0.35..0.65).contains(&s.time);
                hands[match cam.held {
                    Block::Lantern => 1,
                    Block::Crystal => 2,
                    _ => 0,
                }] = true;
            }
        }
    }
    assert_eq!(tick, 72_000);
    assert!(scales.into_iter().all(|mask| mask == 7));
    assert_eq!(above_below, [true; 2]);
    assert_eq!(hands, [true; 3]);
    assert!(storm && clear && caustics);
    assert_eq!(game.fluid_stats().1, 0);
    assert_eq!(game.world.get(LENS), Block::Lantern);
    assert_eq!(game.world.get(DECK), Block::Air);
    assert!(game.world.get(POOL).is_water());
}
