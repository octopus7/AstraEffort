//! Original synthesis, no sample files. This layer can be run entirely offline.
use super::{Block, Event, Scene};
use glam::Vec2;
use std::f32::consts::TAU;

pub(super) const RATE: u32 = 48_000;
pub(super) const FRAMES: usize = 768;
const DT: f32 = 1.0 / RATE as f32;

fn noise(state: &mut u32) -> f32 {
    *state ^= *state << 13;
    *state ^= *state >> 17;
    *state ^= *state << 5;
    *state as i32 as f32 / (i32::MAX as f32)
}

fn follow(state: &mut f32, target: f32, rate: f32) -> f32 {
    *state += (target - *state) * rate;
    *state
}

/// Center frequency, share of granular noise, noise bandwidth, duration.
#[derive(Clone, Copy)]
struct Timbre(f32, f32, f32, f32);

fn material(block: Block) -> Timbre {
    use Block::*;
    match block {
        Water | Kelp => Timbre(185.0, 0.82, 0.36, 0.36),
        Planks | Log | DarkWood | Roof => Timbre(147.0, 0.50, 0.22, 0.19),
        Brass | Copper | Lantern | Crystal => Timbre(410.0, 0.50, 0.42, 0.24),
        Grass | Dirt | Clay | Moss | Snow => Timbre(88.0, 0.76, 0.19, 0.21),
        Sand | Gravel => Timbre(95.0, 0.87, 0.32, 0.26),
        b if b.is_plant() || b.is_leaf() => Timbre(155.0, 0.94, 0.54, 0.22),
        _ => Timbre(193.0, 0.63, 0.34, 0.16),
    }
}

struct Voice {
    sound: Timbre,
    gain: Vec2,
    phase: f32,
    age: f32,
    filter: f32,
    glide: f32,
}

impl Voice {
    fn sample(&mut self, white: f32) -> Vec2 {
        let Timbre(hz, grain, bandwidth, duration) = self.sound;
        self.age += DT;
        let u = self.age / duration;
        if !(0.0..1.0).contains(&u) {
            return Vec2::ZERO;
        }
        let env = (1.0 - u).powi(3) * (self.age * 540.0).min(1.0);
        self.phase += TAU * DT * hz * (1.0 + self.glide * u);
        let tone = self.phase.sin() + 0.26 * (self.phase * 1.64).sin();
        let grit = follow(&mut self.filter, white, bandwidth) * 1.6;
        self.gain * env * ((1.0 - grain) * tone + grain * grit)
    }
}

#[derive(Default)]
struct Channel {
    deep: f32,
    low: f32,
    mid: f32,
    high: f32,
    water_filter: f32,
}

impl Channel {
    fn shore(&mut self, noise: f32, s: &Scene, wind: f32, swell: f32, side: f32) -> f32 {
        let deep = follow(&mut self.deep, noise, 0.005);
        let low = follow(&mut self.low, noise, 0.025);
        let mid = follow(&mut self.mid, noise, 0.095);
        let high = follow(&mut self.high, noise, 0.34);
        let breeze = (low - deep) * 0.065 * s.wind + (high - mid) * 0.012 * s.canopy;
        let wash = (low - deep) * 0.15 + (mid - low) * 0.048 + (high - mid) * 0.020 * swell;
        let rush = (high - low) * 0.038 * s.falls;
        wind * breeze + (1.0 + side * s.pan) * (s.surf * swell * wash + rush)
    }
}

/// Distant rain is a broad, soft band of noise with the sharpest hiss removed.
/// The last filter leaves a muted patter through a solid roof.
#[derive(Default)]
struct RainBand {
    air: f32,
    bed: f32,
    low: f32,
    roof: f32,
}

impl RainBand {
    fn sample(&mut self, white: f32, drop: f32, cover: f32, gust: f32) -> f32 {
        let air = follow(&mut self.air, white, 0.31);
        let bed = follow(&mut self.bed, air, 0.32);
        let low = follow(&mut self.low, bed, 0.035);
        let outside = (bed - low) * (0.047 + gust * 0.015) + drop;
        let inside = follow(&mut self.roof, outside, 0.054);
        outside + (inside - outside) * (0.89 * cover)
    }
}

/// A separate random stream and filters keep the sea and gameplay sounds
/// sample-identical when the shower clears. Drops never take a gameplay voice.
struct Rain {
    seed: u32,
    amount: f32,
    cover: f32,
    pan: f32,
    next: u32,
    drops: Vec<Voice>,
    bands: [RainBand; 2],
}

impl Rain {
    fn new() -> Self {
        Self {
            seed: 0x4f98_528b,
            amount: 0.0,
            cover: 0.0,
            pan: 0.0,
            next: 0,
            drops: Vec::with_capacity(4),
            bands: Default::default(),
        }
    }

    fn quiet(&mut self) {
        self.amount = 0.0;
        self.next = 0;
        self.drops.clear();
        self.bands = Default::default();
    }

    fn sample(&mut self, target: Scene, submerged: f32, gust: f32) -> Vec2 {
        if self.amount == 0.0 && target.rain == 0.0 {
            return Vec2::ZERO;
        }
        // Reach exact silence at the end of a fade, including on short cuts.
        let step = DT / 0.46;
        self.amount += (target.rain - self.amount).clamp(-step, step);
        if self.amount == 0.0 {
            self.quiet();
            return Vec2::ZERO;
        }
        let strength = self.amount * self.amount * (3.0 - 2.0 * self.amount);
        let cover = follow(&mut self.cover, target.cover, 0.0003);
        let pan = follow(&mut self.pan, target.rain_pan, 0.0003);
        if self.next == 0 {
            let random = noise(&mut self.seed);
            self.next = (RATE as f32 * (0.087 + random * 0.055) / (0.27 + strength)) as u32;
            let side = noise(&mut self.seed) * 0.86;
            let pitch = noise(&mut self.seed);
            let volume = 0.036 + noise(&mut self.seed) * 0.013;
            self.drops.push(Voice {
                sound: Timbre(
                    800.0 + pitch * 370.0,
                    0.82,
                    0.25 + pitch * 0.07,
                    0.048 - pitch * 0.018,
                ),
                gain: Vec2::new((1.0 - side).sqrt(), (1.0 + side).sqrt()) * volume,
                phase: 0.0,
                age: 0.0,
                filter: 0.0,
                glide: -0.27,
            });
        }
        self.next -= 1;
        let mut close = Vec2::ZERO;
        for drop in &mut self.drops {
            close += drop.sample(noise(&mut self.seed));
        }
        self.drops.retain(|d| d.age < d.sound.3);
        let shared = noise(&mut self.seed) * 0.50;
        let mut out = Vec2::ZERO;
        for (i, band) in self.bands.iter_mut().enumerate() {
            let white = shared + noise(&mut self.seed) * 0.77;
            out[i] = band.sample(white, close[i], cover, gust);
        }
        out * Vec2::new(1.0 - pan, 1.0 + pan)
            * (strength * (1.0 - cover * 0.65) * (1.0 - submerged).powi(2))
    }
}

pub(super) struct Mixer {
    scene: Scene,
    voices: Vec<Voice>,
    seed: u32,
    clock: f32,
    lap: f32,
    remaining: usize,
    wind: f32,
    swell: f32,
    channels: [Channel; 2],
    rain: Rain,
}

impl Mixer {
    pub fn new() -> Self {
        Self {
            scene: Scene::default(),
            voices: Vec::with_capacity(24),
            seed: 0x1039_d2f1,
            clock: 0.0,
            lap: 0.7,
            remaining: 0,
            wind: 0.0,
            swell: 0.0,
            channels: Default::default(),
            rain: Rain::new(),
        }
    }

    fn add(&mut self, mut sound: Timbre, gain: f32, pan: f32, delay: f32, glide: f32) {
        if self.voices.len() >= 24 {
            return;
        }
        sound.0 *= 1.0 + 0.10 * noise(&mut self.seed);
        let pan = pan.clamp(-0.92, 0.92);
        self.voices.push(Voice {
            sound,
            gain: Vec2::new((1.0 - pan).sqrt(), (1.0 + pan).sqrt()) * gain,
            phase: 0.0,
            age: -delay,
            filter: 0.0,
            glide,
        });
    }

    pub fn play(&mut self, event: Event, pan: f32, volume: f32) {
        match event {
            Event::Break { block, .. } => {
                let sound = material(block);
                self.add(sound, 0.22 * volume, pan, 0.0, -0.55);
                self.add(
                    Timbre(sound.0 * 1.3, 0.90, sound.2, 0.18),
                    0.12 * volume,
                    pan,
                    0.031,
                    -0.3,
                );
            }
            Event::Place { block, .. } => {
                self.add(material(block), 0.21 * volume, pan, 0.0, -0.25);
            }
            Event::Step { block, .. } | Event::Land { block, .. } => {
                let mut sound = material(block);
                sound.0 = 70.0 + sound.0 * 0.23;
                sound.1 = sound.1.max(0.66);
                let gain = match event {
                    Event::Land { speed, .. } => (0.09 + speed * 0.006).min(0.20),
                    _ => 0.092,
                };
                self.add(sound, gain * volume, pan, 0.0, -0.4);
            }
            Event::Jump { .. } => self.add(Timbre(108.0, 0.77, 0.17, 0.19), 0.069, pan, 0.0, 0.28),
            Event::Pick { .. } => self.add(Timbre(405.0, 0.36, 0.20, 0.09), 0.037, pan, 0.0, 0.08),
            Event::Splash { speed, .. } => {
                let gain = (0.10 + speed * 0.012).min(0.28);
                self.add(Timbre(110.0, 0.9, 0.39, 0.53), gain, pan, 0.0, -0.3);
                for i in 0..4 {
                    let x = noise(&mut self.seed);
                    self.add(
                        Timbre(330.0 + x * 140.0, 0.52, 0.25, 0.13),
                        gain * 0.23,
                        x * 0.6,
                        0.04 + i as f32 * 0.052,
                        0.8,
                    );
                }
            }
        }
    }

    /// Wind and wave modulation use the live device's 16 ms cadence, even
    /// when one video frame ends partway through an audio buffer.
    fn begin_buffer(&mut self, target: Scene) {
        self.remaining = FRAMES;
        let duration = FRAMES as f32 * DT;
        self.clock += duration;
        self.lap -= duration;
        let t = self.clock;
        self.wind = 0.69 + 0.20 * (t * 0.51).sin() + 0.10 * (t * 0.87).sin();
        self.swell = 0.59 + 0.30 * (t * 1.25 + (t * 0.45).sin()).sin() + 0.11 * (t * 2.51).sin();
        if self.lap <= 0.0 && target.gain > 0.0 {
            let x = noise(&mut self.seed);
            self.lap = 1.75 + 0.86 * x;
            if target.surf > 0.25 {
                self.add(
                    Timbre(210.0 + x * 70.0, 0.84, 0.24, 0.44),
                    0.037 * target.surf,
                    target.pan + x * 0.25,
                    0.0,
                    0.66,
                );
            }
        }
    }

    /// Produce signed, interleaved stereo. An incoming camera change affects
    /// the next sample, with the same transition filters as live playback.
    pub fn render(&mut self, target: Scene, pcm: &mut [i16]) {
        if target.gain == 0.0 && self.scene.gain < 1e-5 {
            self.voices.clear();
            self.rain.quiet();
            self.scene = Scene::default();
            pcm.fill(0);
            return;
        }
        for frame in pcm.as_chunks_mut::<2>().0 {
            if self.remaining == 0 {
                self.begin_buffer(target);
            }
            let s = &mut self.scene;
            follow(&mut s.gain, target.gain, 0.0018);
            follow(&mut s.submerged, target.submerged, 0.0006);
            follow(&mut s.wind, target.wind, 0.00012);
            follow(&mut s.surf, target.surf, 0.00012);
            follow(&mut s.falls, target.falls, 0.00012);
            follow(&mut s.canopy, target.canopy, 0.00012);
            follow(&mut s.pan, target.pan, 0.00022);
            let mut effects = Vec2::ZERO;
            for voice in &mut self.voices {
                effects += voice.sample(noise(&mut self.seed));
            }
            let shared = noise(&mut self.seed);
            let rain = self.rain.sample(target, s.submerged, self.wind);
            for i in 0..2 {
                let n = 0.66 * shared + 0.68 * noise(&mut self.seed);
                let side = if i == 0 { -1.0 } else { 1.0 };
                let channel = &mut self.channels[i];
                let dry = effects[i] + channel.shore(n, s, self.wind, self.swell, side);
                let wet = follow(&mut channel.water_filter, dry, 0.055);
                let sample = (dry + s.submerged * (wet - dry) + rain[i]) * s.gain;
                frame[i] = (sample / (1.0 + sample.abs()) * 32_767.0) as i16;
            }
            self.remaining -= 1;
            if self.remaining == 0 {
                self.voices.retain(|v| v.age < v.sound.3);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use glam::{IVec3, Vec3};

    #[derive(Default, Debug)]
    struct Levels {
        left: f32,
        right: f32,
        treble: f32,
        peak: i16,
    }

    fn measure(mixer: &mut Mixer, scene: Scene, batches: usize) -> Levels {
        let mut out = Levels::default();
        let mut pcm = [0; 1536];
        let mut previous = 0.0;
        for _ in 0..batches {
            mixer.render(scene, &mut pcm);
            for pair in pcm.as_chunks::<2>().0 {
                let l = pair[0] as f32 / 32767.0;
                let r = pair[1] as f32 / 32767.0;
                out.left += l * l;
                out.right += r * r;
                out.treble += (l - previous).powi(2);
                out.peak = out.peak.max(pair[0].abs()).max(pair[1].abs());
                previous = l;
            }
        }
        for v in [&mut out.left, &mut out.right, &mut out.treble] {
            *v = (*v / (batches * 768) as f32).sqrt();
        }
        out
    }

    #[test]
    fn coast_and_falls_are_distinct_and_diving_filters_the_treble() {
        let hill = Scene {
            gain: 1.0,
            wind: 1.0,
            ..Scene::default()
        };
        let surf = Scene { surf: 0.95, ..hill };
        let falls = Scene { falls: 0.9, ..surf };
        let dive = Scene {
            submerged: 1.0,
            ..falls
        };
        let dry = measure(&mut Mixer::new(), hill, 96);
        let beach = measure(&mut Mixer::new(), surf, 96);
        let rush = measure(&mut Mixer::new(), falls, 96);
        let filtered = measure(&mut Mixer::new(), dive, 96);
        assert!((0.001..0.009).contains(&dry.left), "{dry:?}");
        assert!(
            beach.left > dry.left * 1.5 && beach.left < 0.03,
            "{beach:?}"
        );
        assert!(rush.treble > beach.treble * 1.3, "{rush:?}");
        assert!(filtered.treble < rush.treble * 0.30, "{filtered:?}");
        assert!(rush.peak < 6000);
    }

    #[test]
    fn panned_impacts_decay_and_muting_reaches_digital_silence() {
        let mut m = Mixer::new();
        let scene = Scene {
            gain: 1.0,
            ..Scene::default()
        };
        m.scene = scene;
        m.play(
            Event::Place {
                pos: IVec3::ZERO,
                block: Block::Stone,
            },
            0.87,
            1.0,
        );
        let impact = measure(&mut m, scene, 12);
        assert!(
            impact.right > impact.left * 2.5 && impact.peak < 18_000,
            "{impact:?}"
        );
        assert!(m.voices.is_empty());
        m.play(
            Event::Splash {
                pos: Vec3::ZERO,
                speed: 12.0,
            },
            0.0,
            1.0,
        );
        let splash = measure(&mut m, scene, 4);
        assert!(splash.peak > 800 && splash.peak < 20_000);
        measure(&mut m, Scene::default(), 17);
        assert_eq!(measure(&mut m, Scene::default(), 4).peak, 0);
    }

    #[test]
    fn rain_is_soft_under_cover_and_cuts_out_below_the_surface() {
        let rain = Scene {
            gain: 1.0,
            rain: 1.0,
            ..Scene::default()
        };
        let settled = |s| {
            let mut mixer = Mixer::new();
            measure(&mut mixer, s, 48);
            measure(&mut mixer, s, 96)
        };
        let outside = settled(rain);
        let drizzle = settled(Scene { rain: 0.3, ..rain });
        let roof = settled(Scene { cover: 1.0, ..rain });
        let submerged = settled(Scene {
            submerged: 1.0,
            ..rain
        });
        let doorway = settled(Scene {
            rain_pan: -0.45,
            ..rain
        });
        assert!(
            (0.005..0.016).contains(&outside.left) && outside.peak < 5000,
            "{outside:?}"
        );
        assert!(drizzle.left > 0.0 && drizzle.left < outside.left * 0.4);
        assert!(roof.left < outside.left * 0.25 && roof.treble < outside.treble * 0.12);
        assert_eq!(submerged.peak, 0);
        assert!(doorway.left > 2.0 * doorway.right);
    }

    #[test]
    fn a_shower_fades_and_leaves_the_same_sea_and_gameplay_samples() {
        let clear = Scene {
            gain: 1.0,
            wind: 0.8,
            surf: 0.85,
            ..Scene::default()
        };
        let mut control = Mixer::new();
        let mut weather = Mixer::new();
        let mut dry = vec![0; RATE as usize * 2];
        let mut wet = dry.clone();
        control.render(clear, &mut dry);
        weather.render(Scene { rain: 1.0, ..clear }, &mut wet);
        assert!(dry[..100] == wet[..100]);
        assert!(dry[48_000..] != wet[48_000..]);
        control.render(clear, &mut dry);
        weather.render(clear, &mut wet);
        assert!(dry[..1500] != wet[..1500]);
        assert!(dry[48_000..] == wet[48_000..]);
        let step = Event::Step {
            pos: Vec3::ZERO,
            block: Block::Sand,
        };
        control.play(step, -0.15, 1.0);
        weather.play(step, -0.15, 1.0);
        control.render(clear, &mut dry);
        weather.render(clear, &mut wet);
        assert!(dry == wet);
    }
}
