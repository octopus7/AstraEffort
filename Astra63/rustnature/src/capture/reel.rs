//! Headless 16:9 film export. FFmpeg is needed only for encoding the MP4.
//! A storyboard can be rendered on any system that can save still images.
mod score;
use super::{Sampling, Studio};
use crate::tour::{Program, SECONDS, SHOTS, Tour};
use std::{
    io::Write,
    path::Path,
    process::{Command, Stdio},
};

#[derive(Debug)]
struct Options {
    size: (u32, u32),
    fps: u32,
    sampling: Sampling,
    clean: bool,
    music: bool,
    program: Program,
}

fn parse(args: &[String]) -> Result<Options, String> {
    let mut o = Options {
        size: (1920, 1080),
        fps: 30,
        sampling: Sampling::default(),
        clean: false,
        music: false,
        program: Program::Classic,
    };
    let mut it = args.iter();
    while let Some(flag) = it.next() {
        match flag.as_str() {
            "--clean" => o.clean = true,
            "--music" => o.music = true,
            "--encore" | "--fields" => {
                if o.program != Program::Classic {
                    return Err("Choose one film program".into());
                }
                o.program = if flag == "--fields" {
                    Program::Fields
                } else {
                    Program::Encore
                };
            }
            "--samples" => o.sampling = Sampling::parse(it.next().ok_or("Missing sample count")?)?,
            "--size" => {
                let dim = |s: &str| s.parse::<u32>().ok().filter(|n| n.is_multiple_of(2));
                o.size = it
                    .next()
                    .and_then(|s| s.split_once('x'))
                    .and_then(|(w, h)| Some((dim(w)?, dim(h)?)))
                    .filter(|&(w, h)| {
                        (640..=3840).contains(&w) && h == w * 9 / 16 && h * 16 == w * 9
                    })
                    .ok_or("Choose an even 16:9 size from 640x360 to 3840x2160")?;
            }
            "--fps" => {
                o.fps = it
                    .next()
                    .and_then(|s| s.parse().ok())
                    .filter(|n| (12..=60).contains(n))
                    .ok_or("Choose an integer frame rate from 12 to 60")?
            }
            _ => return Err(format!("Unknown film option {flag}")),
        }
    }
    o.sampling.validate(o.size)?;
    Ok(o)
}

fn encode(path: &Path, opts: &Options, studio: &mut Studio, tour: &Tour) -> Result<(), String> {
    let mut cmd = Command::new("ffmpeg");
    cmd.args([
        "-v",
        "error",
        "-nostdin",
        "-n",
        "-f",
        "rawvideo",
        "-pixel_format",
        "rgba",
        "-video_size",
        &format!("{}x{}", studio.w, studio.h),
        "-framerate",
        &opts.fps.to_string(),
        "-i",
        "pipe:0",
    ]);
    let _track = if opts.music {
        let track = score::Track::create(path, opts.program)
            .map_err(|e| format!("Cannot synthesize score: {e}"))?;
        cmd.args([
            "-f",
            "f32le",
            "-ar",
            &score::RATE.to_string(),
            "-ac",
            "2",
            "-i",
        ])
        .arg(&track.0)
        .args(["-c:a", "aac", "-b:a", "192k"]);
        Some(track)
    } else {
        cmd.arg("-an");
        None
    };
    cmd.args([
        "-vf",
        "scale=in_range=full:out_range=tv:out_color_matrix=bt709",
        "-colorspace",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_primaries",
        "bt709",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "17",
        "-preset",
        "medium",
        "-movflags",
        "+faststart",
        "-f",
        "mp4",
    ]);
    let mut child = cmd
        .arg(path)
        .stdin(Stdio::piped())
        .spawn()
        .map_err(|e| format!("Cannot start ffmpeg: {e}"))?;
    let frames = opts.fps * SECONDS;
    let result = {
        let mut pipe = child.stdin.take().unwrap();
        (0..SHOTS.len()).try_for_each(|i| -> std::io::Result<()> {
            println!(
                "{:02}/{}  {}",
                i + 1,
                SHOTS.len(),
                tour.program.shots()[i].name
            );
            for f in 0..frames {
                let fps = opts.fps as f32;
                let seconds = f as f32 / fps;
                let remaining = (frames - 1 - f) as f32 / fps;
                let mut rgba = studio.capture(&tour.sample(i, seconds, studio.w));
                if i + 1 < SHOTS.len() && remaining < 0.25 {
                    // A quarter-second dissolve. Pre-roll the next angle so
                    // its motion is continuous through the first full frame.
                    let next =
                        studio.capture(&tour.sample(i + 1, seconds - SECONDS as f32, studio.w));
                    blend(&mut rgba, &next, 1. - (remaining + 1. / fps) * 4.);
                } else if i + 1 == SHOTS.len() && remaining < 0.66 {
                    let weight = fraction(remaining / 0.66);
                    for px in &mut rgba {
                        *px = ((u32::from(*px) * weight + 128) >> 8) as u8;
                    }
                }
                pipe.write_all(&rgba)?;
            }
            Ok(())
        })
    };
    let status = child
        .wait()
        .map_err(|e| format!("Cannot wait for ffmpeg: {e}"))?;
    if !status.success() {
        return Err(format!("ffmpeg exited with {status}"));
    }
    result.map_err(|e| format!("Cannot send frames: {e}"))?;
    println!(
        "Saved {} ({} frames)",
        path.display(),
        SHOTS.len() * frames as usize
    );
    Ok(())
}

fn fraction(t: f32) -> u32 {
    let t = t.clamp(0., 1.);
    (256. * t * t * (3. - 2. * t)).round() as u32
}

fn blend(frame: &mut [u8], next: &[u8], amount: f32) {
    let k = fraction(amount);
    for (a, &b) in frame.iter_mut().zip(next) {
        *a = ((u32::from(*a) * (256 - k) + u32::from(b) * k + 128) >> 8) as u8;
    }
}

pub fn run(name: &str, args: &[String], storyboard: bool) -> Result<(), String> {
    let options = parse(args)?;
    if storyboard && options.music {
        return Err("--music requires --reel".into());
    }
    let path = std::path::absolute(name).map_err(|e| e.to_string())?;
    let folder = if storyboard {
        path.as_path()
    } else {
        if !path
            .extension()
            .is_some_and(|s| s.eq_ignore_ascii_case("mp4"))
        {
            return Err("Choose a local .mp4 filename".into());
        }
        if path.exists() {
            return Err(format!("Refusing to overwrite {}", path.display()));
        }
        path.parent().ok_or("Output folder is missing")?
    };
    std::fs::create_dir_all(folder).map_err(|e| format!("{}: {e}", folder.display()))?;
    let (w, h) = options.size;
    let mut studio = Studio::sampled(w, h, options.sampling);
    let tour = Tour::new(&studio.r.catalog, options.clean, options.program)?;
    if storyboard {
        for i in 0..SHOTS.len() {
            let img = tour.sample(i, SECONDS as f32 * 0.5, w);
            studio.still(&img, &folder.join(format!("shot-{:02}.png", i + 1)))?;
        }
        Ok(())
    } else {
        encode(&path, &options, &mut studio, &tour)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn film_rejects_wrong_aspect_and_invalid_frame_rates() {
        for [key, value] in [
            ["--size", "800x600"],
            ["--size", "720x405"],
            ["--size", "1280x4294967295"],
            ["--fps", "0"],
            ["--fields", "--encore"],
            ["--fps", "61"],
        ] {
            assert!(parse(&[key.into(), value.into()]).is_err());
        }
        assert_eq!(
            parse(&["--size".into(), "1280x720".into()]).unwrap().size,
            (1280, 720)
        );
    }
    #[test]
    fn dissolves_preserve_constant_colors() {
        for t in 0..=100 {
            let mut pixels = [0, 2, 129, 255];
            let original = pixels;
            blend(&mut pixels, &original, t as f32 / 100.);
            assert_eq!(pixels, original);
        }
        assert_eq!(
            [fraction(-0.01), fraction(0.5), fraction(1.)],
            [0, 128, 256]
        );
    }

    #[test]
    #[ignore = "Requires a Vulkan or DX12 adapter"]
    fn tour_frames_clear_the_credits_and_window_edges() {
        let mut studio = Studio::new(768, 432);
        let w = studio.w as usize;
        let h = studio.h as usize;
        let mut checked = 0;
        for program in [Program::Classic, Program::Encore, Program::Fields] {
            for clean in [false, true] {
                let tour = Tour::new(&studio.r.catalog, clean, program).unwrap();
                for (i, shot) in program.shots().iter().enumerate() {
                    for t in [-0.23, 0., 0.52, 1.11, 1.49, 1.83, 2.37, 2.98] {
                        let mut g = tour.sample(i, t, studio.w);
                        // Inspect the exact silhouette without paper, glow or type.
                        g.transparent = true;
                        let bytes = studio.capture(&g);
                        if shot.drift.is_some() {
                            // Close-ups must cover the frame all the way to the corners.
                            let gaps = bytes
                                .as_chunks::<4>()
                                .0
                                .iter()
                                .filter(|p| p[3] < 250)
                                .count();
                            assert_eq!(
                                gaps, 0,
                                "{} at {t}, clean {clean}, uncovered pixels",
                                shot.name
                            );
                            checked += 1;
                            continue;
                        }
                        let mut count = 0;
                        for (p, px) in bytes.as_chunks::<4>().0.iter().enumerate() {
                            if px[3] > 8 {
                                count += 1;
                                let (x, y) = (p % w, p / w);
                                let min_x = if clean { 2 } else { w / 3 };
                                assert!(
                                    x > min_x && x + 2 < w && y > 2 && y + 2 < h,
                                    "{} at {t}, clean {clean}, ({x},{y})",
                                    shot.name
                                );
                            }
                        }
                        assert!(count > 1000, "{} is missing", shot.name);
                        checked += 1;
                    }
                }
            }
        }
        println!("{checked} movie compositions checked");
    }
}
