//! Parse and validate before requesting the GPU or creating directories.
use super::*;

#[derive(Clone, Copy)]
pub(super) struct Orbit {
    pub frames: u32,
    pub duration: f32,
}
impl Orbit {
    /// Do not repeat the first view at the seam.
    pub fn offset(&self, index: u32) -> (f32, f32) {
        let phase = index as f32 / self.frames as f32;
        (phase * std::f32::consts::TAU, phase * self.duration)
    }
}
pub(super) struct Options {
    pub orbit: Option<Orbit>,
    pub tab_pick: Option<usize>,
    pub index: Option<String>,
    pub inspect: Vec<usize>,
    pub all: bool,
    pub every: bool,
    pub atlas: bool,
    pub sampling: Sampling,
    pub size: (u32, u32),
    pub g: Gallery,
}

pub(super) fn parse(options: &[String]) -> Result<Options, String> {
    let mut tab_pick = None;
    let mut index = None;
    let mut inspect = Vec::new();
    let mut every = false;
    let mut all = false;
    let mut frames = None;
    let mut duration = None;
    let mut size = None;
    let mut sampling = Sampling::default();
    let mut atlas = false;
    let mut g = Gallery::new();
    g.time = 1.25;
    let mut args = options.iter();
    while let Some(flag) = args.next() {
        let mut value = || {
            args.next()
                .ok_or_else(|| format!("Missing value after {flag}"))
        };
        let number = |s: &str| {
            s.parse::<f32>()
                .ok()
                .filter(|v| v.is_finite())
                .ok_or_else(|| format!("Expected a finite number, got {s}"))
        };
        match flag.as_str() {
            "--all" => all = true,
            "--atlas" => {
                every = true;
                atlas = true;
                g.transparent = true;
                g.hidden = true;
            }
            "--turntable" => {
                let count = value()?
                    .parse::<u32>()
                    .ok()
                    .filter(|n| (2..=3600).contains(n));
                frames = Some(count.ok_or("Use 2 to 3600 frames for --turntable")?);
            }
            "--duration" => {
                let seconds = number(value()?)?;
                if !(0. ..=3600.).contains(&seconds) {
                    return Err("Duration must be between 0 and 3600 seconds".into());
                }
                duration = Some(seconds);
            }
            "--index" => index = Some(String::new()),
            "--find" => index = Some(value()?.clone()),
            "--clean" => g.hidden = true,
            "--compare" => g.compare = true,
            "--transparent" => {
                g.hidden = true;
                g.transparent = true;
            }
            "--samples" => sampling = Sampling::parse(value()?)?,
            "--size" => {
                let s = value()?;
                let dim = |q: &str| q.parse::<u32>().ok().filter(|v| (320..=4096).contains(v));
                size = Some(
                    s.split_once('x')
                        .and_then(|(w, h)| Some((dim(w)?, dim(h)?)))
                        .ok_or_else(|| {
                            format!(
                                "Expected WIDTHxHEIGHT with each side between 320 and 4096, got {s}"
                            )
                        })?,
                );
            }
            "--light" => g.light = crate::lighting::Light::parse(value()?)?,
            "--azimuth" => g.azimuth = (number(value()?)? + 180.).rem_euclid(360.) - 180.,
            "--mode" => {
                let m = value()?;
                g.mode = MODES
                    .iter()
                    .position(|v| v.eq_ignore_ascii_case(m))
                    .ok_or_else(|| format!("Unknown mode {m}. Choose from {}", MODES.join(", ")))?;
            }
            "--pose" => {
                g.pose = number(value()?)?;
                if !(0. ..=1.).contains(&g.pose) {
                    return Err("Pose must be between 0 and 1".into());
                }
                g.opened = g.pose > 0.5;
            }
            "--open" => {
                g.opened = true;
                g.pose = 1.;
            }
            "--tab" => {
                let name = value()?;
                let index = TABS
                    .iter()
                    .position(|t| t.eq_ignore_ascii_case(name))
                    .ok_or_else(|| {
                        format!("Unknown collection {name}. Choose from {}", TABS.join(", "))
                    })?;
                tab_pick = Some(index);
            }
            "--inspect" => {
                let value = value()?;
                if value.eq_ignore_ascii_case("all") {
                    every = true;
                    continue;
                }
                for n in value.split(',') {
                    inspect.push(
                        n.parse::<usize>()
                            .ok()
                            .and_then(|v| v.checked_sub(1))
                            .ok_or_else(|| format!("Invalid model number {n}"))?,
                    );
                }
            }
            "--yaw" => g.yaw = number(value()?)?.to_radians(),
            "--pitch" => g.pitch = number(value()?)?.to_radians(),
            "--time" => g.time = number(value()?)?,
            "--zoom" => g.zoom = number(value()?)?.clamp(0.38, 7.),
            _ => return Err(format!("Unexpected capture option {flag}")),
        }
    }
    let size = if atlas {
        let tile = size.unwrap_or((512, 512));
        if all || g.compare || !matches!(tile, (512, 512) | (1024, 1024)) {
            return Err("Use --atlas with 512x512 or 1024x1024, without --all or --compare".into());
        }
        tile
    } else {
        size.unwrap_or((1680, 1050))
    };
    sampling.validate(size)?;
    if tab_pick.is_none() && !inspect.is_empty() {
        return Err("Use --tab with --inspect".into());
    }

    if every && !inspect.is_empty() {
        return Err("Choose either --inspect all or a numbered list".into());
    }
    if index.is_some() && (g.transparent || every || !inspect.is_empty()) {
        return Err("The index cannot be combined with --transparent or --inspect".into());
    }
    if g.compare {
        if (!every && inspect.is_empty()) || all {
            return Err("Use --compare with --inspect and no --all".into());
        }
        if !matches!(g.mode, 0 | 2 | 5) {
            return Err("Use --compare with Shaded, Light or Clay".into());
        }
    }
    if duration.is_some() && frames.is_none() {
        return Err("--duration needs --turntable".into());
    }
    let orbit = if let Some(frames) = frames {
        if all || inspect.len() != 1 {
            return Err(
                "Use --turntable with --tab and one numbered --inspect model, without --all".into(),
            );
        }
        g.hidden = true;
        g.spinning = true;
        Some(Orbit {
            frames,
            duration: duration.unwrap_or_default(),
        })
    } else {
        None
    };
    Ok(Options {
        orbit,
        tab_pick,
        index,
        inspect,
        all,
        every,
        atlas,
        sampling,
        size,
        g,
    })
}
