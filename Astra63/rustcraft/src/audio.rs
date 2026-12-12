//! Local, procedural stereo audio. The game thread only publishes listening
//! conditions and one-shot events. The output worker owns every device buffer.
use crate::{
    block::Block,
    game::{Event, Game},
    world::{HEIGHT, World},
};
use glam::{IVec3, Vec3};
use std::{
    sync::{Arc, Mutex},
    thread::{self, JoinHandle},
    time::{Duration, Instant},
};

mod mixer;
#[cfg(windows)]
mod output;

/// Samples per channel per second in both the game and offline captures.
pub const SAMPLE_RATE: u32 = mixer::RATE;

fn rain_amount(value: f32) -> f32 {
    if value.is_finite() {
        value.clamp(0.0, 1.0)
    } else {
        0.0
    }
}

/// Persistent ambience for a sequence of camera shots. Only requested samples
/// advance time, so rendering speed and pauses in the capture process are safe.
pub struct Soundtrack {
    mixer: mixer::Mixer,
    rain: f32,
}

impl Soundtrack {
    pub fn trigger(&mut self, event: Event) {
        self.mixer.play(event, 0., 1.);
    }

    pub fn new() -> Self {
        Self {
            mixer: mixer::Mixer::new(),
            rain: 0.0,
        }
    }

    /// Target rainfall for the next camera frame, from clear (0) to heavy (1).
    pub fn set_rain(&mut self, rain: f32) {
        self.rain = rain_amount(rain);
    }

    /// Generate exactly `frames` stereo pairs, interleaved left then right.
    pub fn frame(
        &mut self,
        world: &World,
        eye: Vec3,
        forward: Vec3,
        underwater: bool,
        frames: usize,
    ) -> Vec<i16> {
        if frames == 0 {
            return Vec::new();
        }
        let right = forward.cross(Vec3::Y).normalize_or_zero();
        let mut scene = Scene::probe(world, eye, right);
        scene.gain = 1.0;
        scene.rain = self.rain;
        scene.submerged = underwater as u8 as f32;
        let mut pcm = vec![0; frames * 2];
        self.mixer.render(scene, &mut pcm);
        pcm
    }
}

#[derive(Default, Clone, Copy)]
struct Scene {
    gain: f32,
    wind: f32,
    surf: f32,
    falls: f32,
    canopy: f32,
    pan: f32,
    submerged: f32,
    rain: f32,
    cover: f32,
    rain_pan: f32,
}

impl Scene {
    /// Sparse radial probes respond to construction, flooding and shelter.
    /// Recompute at 10 Hz. Underwater transitions are sampled every frame.
    fn listen(game: &Game) -> Self {
        Self::probe(&game.world, game.eye(), right(game.yaw))
    }

    fn probe(world: &World, eye: Vec3, right: Vec3) -> Self {
        let ear = eye.floor().as_ivec3();
        let sheltered = (1..=8).any(|dy| {
            let roof = world.get(ear + IVec3::Y * dy);
            roof.is_solid() && !roof.is_leaf()
        });
        let mut scene = Scene {
            wind: if sheltered { 0.15 } else { 1.0 },
            ..Self::default()
        };
        let mut focus = Vec3::ZERO;
        for x in -1..=1 {
            for z in -1..=1 {
                let dir = IVec3::new(x, 0, z);
                for r in [1, 2, 4, 7, 10] {
                    if r > 1 && dir == IVec3::ZERO {
                        break;
                    }
                    for dy in [-10, -7, -5, -4, -3, -2, -1, 0, 2, 4, 6] {
                        let offset = (dir * r).with_y(dy);
                        let b = world.get(ear + offset);
                        let weight = 1.0 / (1.0 + 0.025 * offset.length_squared() as f32);
                        if b.is_leaf() {
                            scene.canopy = scene.canopy.max(weight);
                        } else if b.is_water() || b == Block::Kelp {
                            let cascade = !matches!(b, Block::Water | Block::Kelp);
                            if cascade {
                                scene.falls = scene.falls.max(weight);
                            }
                            scene.surf = scene.surf.max(weight);
                            focus += dir.as_vec3() * weight * if cascade { 3.0 } else { 1.0 };
                        }
                    }
                }
            }
        }
        if sheltered {
            scene.canopy *= 0.2;
            scene.surf *= 0.55;
        }
        scene.pan = right.dot(focus.clamp_length_max(1.0)) * 0.55;
        // The roof above the listener muffles rain. Open sides of a doorway
        // admit a little of the sound from the corresponding direction.
        let sky = |p: IVec3| {
            let mut open = 1.0;
            for y in (p.y + 1).max(0)..HEIGHT {
                let b = world.get(p.with_y(y));
                if b.is_leaf() {
                    open = 0.48;
                } else if b.is_solid() {
                    return 0.0;
                }
            }
            open
        };
        let offset = (right * 2.0).round().as_ivec3();
        let left = sky(ear - offset);
        let right = sky(ear + offset);
        scene.cover = 1.0 - (0.80 * sky(ear) + 0.10 * (left + right));
        scene.rain_pan = (right - left) * 0.45;
        scene
    }
}

fn right(yaw: f32) -> Vec3 {
    Vec3::new(yaw.cos(), 0.0, yaw.sin())
}

#[derive(Default)]
struct Bus {
    scene: Scene,
    effects: Vec<(Event, f32, f32)>,
    stop: bool,
    online: bool,
}

pub struct Audio {
    bus: Arc<Mutex<Bus>>,
    worker: Option<JoinHandle<()>>,
    enabled: bool,
    rain: f32,
    underwater: Option<bool>,
    probe: Option<(Instant, Scene)>,
}

impl Audio {
    pub fn new() -> Self {
        let bus = Arc::new(Mutex::new(Bus::default()));
        #[cfg(windows)]
        let worker = if cfg!(test) {
            // Unit tests exercise the listener and DSP without opening a device.
            None
        } else {
            let shared = Arc::clone(&bus);
            thread::Builder::new()
                .name("Tideglass audio".into())
                .spawn(move || output::run(shared))
                .ok()
        };
        #[cfg(not(windows))]
        let worker = None;
        Self {
            bus,
            worker,
            enabled: true,
            rain: 0.0,
            underwater: None,
            probe: None,
        }
    }

    pub fn available(&self) -> bool {
        self.worker.as_ref().is_some_and(|t| !t.is_finished())
            && self.bus.lock().is_ok_and(|bus| bus.online)
    }

    pub fn enabled(&self) -> bool {
        self.enabled
    }

    /// Target rainfall for the next update. The mixer eases weather changes.
    pub fn set_rain(&mut self, rain: f32) {
        self.rain = rain_amount(rain);
    }

    /// Use the rendered camera's submersion for the next update only.
    pub fn set_underwater(&mut self, underwater: bool) {
        self.underwater = Some(underwater);
    }

    pub fn set_enabled(&mut self, enabled: bool) {
        self.enabled = enabled;
        if !enabled {
            self.mute();
        }
    }

    fn mute(&self) {
        if let Ok(mut bus) = self.bus.lock() {
            bus.scene.gain = 0.0;
            bus.effects.clear();
        }
    }

    /// Call before draining Game::events, once per displayed simulation frame.
    pub fn update(&mut self, game: &Game, paused: bool) {
        let underwater = self.underwater.take();
        if !self.enabled || paused {
            self.mute();
            return;
        }
        let now = Instant::now();
        let mut scene = match self.probe {
            Some((then, cached)) if now.duration_since(then) < Duration::from_millis(100) => cached,
            _ => {
                let new = Scene::listen(game);
                self.probe = Some((now, new));
                new
            }
        };
        scene.gain = 1.0;
        scene.rain = self.rain;
        scene.submerged = underwater.unwrap_or_else(|| game.underwater()) as u8 as f32;
        if let Ok(mut bus) = self.bus.lock() {
            bus.scene = scene;
            for &event in &game.events {
                if bus.effects.len() >= 16 {
                    break;
                }
                let (pan, volume) = match event {
                    Event::Break { pos, .. } | Event::Place { pos, .. } => {
                        let v = pos.as_vec3() + Vec3::splat(0.5) - game.eye();
                        (
                            right(game.yaw).dot(v.normalize_or_zero()),
                            1.0 / (1.0 + 0.10 * v.length()),
                        )
                    }
                    _ => (0.0, 1.0),
                };
                bus.effects.push((event, pan, volume));
            }
        }
    }
}

impl Drop for Audio {
    fn drop(&mut self) {
        if let Some(worker) = self.worker.take() {
            self.bus.lock().unwrap_or_else(|p| p.into_inner()).stop = true;
            worker.thread().unpark();
            let _ = worker.join();
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rendered_underwater_state_lasts_one_audio_update_even_when_paused() {
        let mut game = Game::new(618);
        game.feet = Vec3::new(0.0, 87.29, 0.0);
        game.world.set(IVec3::new(0, 88, 0), Block::Water);
        assert!(!game.underwater());
        let crest = crate::game::eye_underwater(&game.world, game.eye(), 13.9, 2.0);
        assert!(crest);
        let mut audio = Audio::new();
        let submerged = |a: &Audio| a.bus.lock().unwrap().scene.submerged;
        audio.set_underwater(crest);
        audio.update(&game, false);
        assert_eq!(submerged(&audio), 1.0);
        audio.update(&game, false);
        assert_eq!(submerged(&audio), 0.0);
        game.feet.y -= 0.02;
        assert!(game.underwater());
        audio.set_underwater(false);
        audio.update(&game, false);
        assert_eq!(submerged(&audio), 0.0);
        audio.set_underwater(false);
        audio.update(&game, true);
        audio.update(&game, false);
        assert_eq!(submerged(&audio), 1.0);
    }

    #[test]
    fn film_frames_match_live_pcm_across_arbitrary_sample_boundaries() {
        let mut game = Game::new(618);
        game.feet = Vec3::new(-36.5, 42.8, 8.5);
        game.yaw = 0.0;
        game.pitch = 0.0;
        let mut scene = Scene::listen(&game);
        assert!(scene.falls > 0.5);
        scene.gain = 1.0;
        let frames = SAMPLE_RATE as usize * 2;
        let mut expected = vec![0; frames * 2];
        let mut mixer = mixer::Mixer::new();
        for buffer in expected.chunks_mut(mixer::FRAMES * 2) {
            mixer.render(scene, buffer);
        }
        assert!(expected.iter().any(|&sample| sample != 0));
        for steps in [&[1600][..], &[800][..], &[1601, 1602, 17, 386][..]] {
            let mut soundtrack = Soundtrack::new();
            let mut offset = 0;
            for &step in steps.iter().cycle() {
                let count = step.min(frames - offset);
                let samples =
                    soundtrack.frame(&game.world, game.eye(), game.forward(), false, count);
                assert_eq!(samples.len(), count * 2);
                assert!(samples == expected[offset * 2..(offset + count) * 2]);
                offset += count;
                if offset == frames {
                    break;
                }
            }
        }
    }

    #[test]
    fn offline_camera_pan_and_underwater_changes_do_not_wait_for_a_device_buffer() {
        let mut game = Game::new(618);
        let eye = Vec3::new(50.5, 88.5, 50.5);
        game.world
            .set(eye.floor().as_ivec3() + IVec3::X, Block::Falling);
        let capture = |forward| {
            let mut track = Soundtrack::new();
            assert!(track.frame(&game.world, eye, forward, false, 0).is_empty());
            let pcm = track.frame(&game.world, eye, forward, false, SAMPLE_RATE as usize);
            let energy = |i: usize| {
                pcm.as_chunks::<2>()
                    .0
                    .iter()
                    .map(|pair| (pair[i] as f64).powi(2))
                    .sum::<f64>()
            };
            (energy(0), energy(1))
        };
        let (left, right) = capture(Vec3::NEG_Z);
        assert!(right > left * 2.0);
        let (left, right) = capture(Vec3::Z);
        assert!(left > right * 2.0);
        let mut a = Soundtrack::new();
        let mut b = Soundtrack::new();
        let sample = |track: &mut Soundtrack, underwater, frames| {
            track.frame(&game.world, eye, Vec3::NEG_Z, underwater, frames)
        };
        let warmup = 20 * mixer::FRAMES + 100;
        assert!(sample(&mut a, false, warmup) == sample(&mut b, false, warmup));
        assert!(sample(&mut a, false, 300) != sample(&mut b, true, 300));
        let treble = |pcm: Vec<i16>| {
            pcm.windows(3)
                .map(|w| (w[2] as f64 - w[0] as f64).powi(2))
                .sum::<f64>()
        };
        let dry = treble(sample(&mut a, false, 48_000));
        let wet = treble(sample(&mut b, true, 48_000));
        assert!(wet < 0.20 * dry);
    }

    #[test]
    fn listener_responds_to_the_environment_and_can_mute_without_a_device() {
        let mut game = Game::new(618);
        game.feet = Vec3::new(50.5, 88.0, 50.5);
        let p = game.eye().floor().as_ivec3();
        let air = Scene::listen(&game);
        game.world.set(p + IVec3::X, Block::Falling);
        game.world.set(p + IVec3::Z, Block::Blossom);
        let beach = Scene::listen(&game);
        assert!(beach.surf > air.surf && beach.canopy > air.canopy);
        assert!(beach.pan > 0.0 && beach.falls > 0.5);
        game.world.set(p + IVec3::Y, Block::Planks);
        assert!(Scene::listen(&game).wind < beach.wind);
        let mut audio = Audio::new();
        assert!(!audio.available());
        assert!(audio.enabled());
        game.events.push(Event::Break {
            pos: p + IVec3::X,
            block: Block::Grass,
        });
        audio.update(&game, false);
        assert!(audio.bus.lock().unwrap().effects[0].1 > 0.0);
        audio.update(&game, true);
        assert!(audio.bus.lock().unwrap().effects.is_empty());
        audio.set_enabled(false);
        audio.update(&game, false);
        assert_eq!(audio.bus.lock().unwrap().scene.gain, 0.0);
    }

    #[test]
    fn rain_uses_the_same_shelter_and_sample_clock_in_capture_and_play() {
        let mut game = Game::new(618);
        game.feet = Vec3::new(50.5, 86.0, 50.5);
        game.yaw = 0.0;
        game.pitch = 0.0;
        let p = game.eye().floor().as_ivec3() + IVec3::Y * 3;
        let open = Scene::listen(&game);
        game.world.set(p, Block::Leaves);
        let leaves = Scene::listen(&game);
        game.world.set(p, Block::Roof);
        game.world.set(p - IVec3::X * 2, Block::Roof);
        let doorway = Scene::listen(&game);
        assert!(doorway.cover > leaves.cover && leaves.cover > open.cover);
        assert!(doorway.rain_pan > 0.0);
        assert!(Scene::probe(&game.world, game.eye(), Vec3::NEG_X).rain_pan < 0.0);

        let mut live = Audio::new();
        let mut film = Soundtrack::new();
        let mut mixer = mixer::Mixer::new();
        for (value, expected) in [(1.5, 1.0), (0.6, 0.6), (-0.1, 0.0), (f32::NAN, 0.0)] {
            live.set_rain(value);
            film.set_rain(value);
            live.update(&game, false);
            let scene = live.bus.lock().unwrap().scene;
            assert_eq!(scene.rain, expected);
            let mut pcm = vec![0; 48_000];
            for chunk in pcm.chunks_mut(mixer::FRAMES * 2) {
                mixer.render(scene, chunk);
            }
            for expected in pcm.chunks(3200) {
                let samples = film.frame(&game.world, game.eye(), game.forward(), false, 1600);
                assert!(samples == expected);
            }
        }
    }
}
