//! A small instrumental score for the optional MP4 track. One 4/4 bar per
//! shot, with a three-note motif passed from felt keys to high metal tines.
//! All notes and room reflections are synthesized locally at export time.
use super::{Program, SECONDS, SHOTS};
use std::{
    f32::consts::TAU,
    fs::File,
    io::{self, Write},
    path::{Path, PathBuf},
};

pub(super) const RATE: usize = 48_000;
const BAR: f32 = SECONDS as f32;
const EIGHTH: f32 = BAR / 8.;
type Stereo = [f32; 2];

// MIDI note numbers. Bass, open voicing, then eighth-note melody (0 rests).
struct Bar(u8, [u8; 4], [u8; 8]);
const SONG: [Bar; SHOTS.len()] = [
    Bar(38, [50, 57, 64, 66], [0, 0, 69, 74, 0, 76, 0, 0]),
    Bar(43, [50, 59, 62, 66], [78, 0, 0, 0, 76, 74, 71, 0]),
    Bar(35, [54, 57, 62, 66], [0, 69, 0, 71, 0, 0, 66, 0]),
    Bar(45, [52, 57, 61, 64], [64, 0, 0, 0, 69, 0, 0, 0]),
    Bar(40, [52, 59, 62, 66], [0, 0, 67, 71, 0, 74, 0, 0]),
    Bar(35, [54, 57, 62, 66], [73, 0, 71, 0, 0, 69, 66, 0]),
    Bar(43, [50, 57, 59, 66], [67, 0, 69, 0, 74, 0, 71, 0]),
    Bar(42, [50, 57, 62, 64], [69, 0, 0, 0, 0, 0, 74, 76]),
    Bar(43, [50, 59, 62, 66], [78, 0, 0, 74, 0, 0, 69, 71]),
    Bar(45, [52, 57, 61, 64], [73, 0, 76, 0, 0, 73, 69, 0]),
    Bar(42, [54, 57, 61, 64], [0, 0, 66, 69, 0, 73, 0, 76]),
    Bar(35, [54, 57, 62, 66], [74, 0, 0, 0, 71, 0, 69, 66]),
    Bar(40, [52, 55, 59, 62], [67, 0, 0, 71, 0, 0, 74, 0]),
    Bar(45, [52, 59, 61, 64], [76, 0, 0, 0, 0, 73, 69, 0]),
    Bar(38, [50, 57, 62, 66], [0, 0, 69, 74, 0, 76, 0, 0]),
    Bar(43, [50, 57, 59, 66], [78, 0, 0, 0, 0, 79, 78, 0]),
    Bar(35, [54, 57, 62, 66], [0, 0, 74, 0, 71, 0, 66, 0]),
    Bar(40, [52, 59, 62, 67], [67, 0, 71, 74, 0, 0, 71, 0]),
    Bar(45, [52, 57, 61, 64], [69, 0, 0, 73, 0, 76, 0, 0]),
    Bar(38, [50, 57, 64, 66], [74, 0, 0, 0, 0, 0, 0, 0]),
];

// A lighter 3+3+2 melody for the second route. The opening C-G-E figure
// returns in the last two shots, with a bell an octave above the felt keys.
const FAIR: [Bar; SHOTS.len()] = [
    Bar(36, [48, 55, 62, 64], [72, 0, 0, 79, 0, 0, 76, 0]),
    Bar(41, [53, 57, 60, 64], [0, 72, 76, 77, 0, 76, 72, 0]),
    Bar(40, [52, 55, 60, 62], [69, 0, 67, 64, 0, 67, 0, 0]),
    Bar(43, [50, 55, 59, 62], [0, 67, 69, 71, 0, 74, 0, 0]),
    Bar(45, [52, 57, 60, 64], [76, 0, 0, 81, 0, 0, 79, 0]),
    Bar(38, [50, 53, 57, 60], [77, 0, 76, 74, 0, 72, 69, 0]),
    Bar(41, [53, 57, 60, 64], [0, 69, 72, 76, 0, 77, 76, 0]),
    Bar(43, [55, 59, 62, 65], [74, 0, 71, 0, 67, 0, 69, 71]),
    Bar(36, [52, 55, 60, 64], [72, 0, 0, 79, 0, 0, 76, 0]),
    Bar(40, [52, 55, 59, 62], [71, 74, 0, 79, 0, 76, 74, 0]),
    Bar(45, [52, 57, 60, 64], [69, 0, 72, 76, 0, 81, 0, 0]),
    Bar(43, [55, 59, 62, 65], [79, 0, 0, 77, 0, 76, 74, 0]),
    Bar(41, [53, 57, 60, 64], [0, 69, 72, 77, 0, 76, 0, 0]),
    Bar(40, [52, 55, 60, 64], [67, 0, 0, 72, 0, 76, 79, 0]),
    Bar(38, [50, 53, 57, 60], [77, 0, 74, 69, 0, 74, 0, 77]),
    Bar(43, [50, 55, 59, 62], [79, 0, 71, 74, 0, 0, 67, 0]),
    Bar(45, [52, 57, 60, 64], [69, 72, 76, 81, 0, 79, 76, 0]),
    Bar(41, [53, 57, 60, 64], [77, 0, 72, 69, 0, 72, 74, 0]),
    Bar(43, [50, 55, 59, 65], [71, 0, 74, 79, 0, 77, 74, 0]),
    Bar(36, [48, 55, 60, 64], [72, 0, 0, 79, 0, 0, 76, 0]),
];

#[derive(Clone, Copy)]
enum Voice {
    Bass,
    Pluck,
    Felt,
    Chime,
}

fn note(mix: &mut [Stereo], start: f32, key: u8, voice: Voice, gain: f32, pan: f32) {
    let hz = 440. * 2_f32.powf((key as f32 - 69.) / 12.);
    let skip = (start * RATE as f32).round() as usize;
    let left = (0.5 - pan * 0.5).sqrt() * gain;
    let right = (0.5 + pan * 0.5).sqrt() * gain;
    let (attack, decay, partials) = match voice {
        Voice::Bass => (0.023, 1.08, [(1., 1.), (2., 0.41), (3., 0.17), (4., 0.077)]),
        Voice::Pluck => (
            0.005,
            0.46,
            [(1., 1.), (2.001, 0.47), (3., 0.21), (5.012, 0.069)],
        ),
        Voice::Felt => (
            0.012,
            0.86,
            [(1., 1.), (2.001, 0.35), (3.006, 0.106), (4.012, 0.042)],
        ),
        Voice::Chime => (
            0.004,
            1.32,
            [(1., 1.), (2.006, 0.166), (3.93, 0.124), (5.37, 0.071)],
        ),
    };
    let rate = RATE as f32;
    // A damped oscillator for each resonance. Decay shortens with frequency.
    // Complex rotation keeps each partial in tune throughout the note.
    for (ratio, amplitude) in partials {
        let rad = TAU * hz * ratio / rate;
        let (s, c) = rad.sin_cos();
        let loss = (-ratio.sqrt() / (rate * decay)).exp();
        let (s, c) = (s * loss, c * loss);
        let (mut x, mut y) = (amplitude, 0.);
        let length = (rate * decay * 6.4 / ratio.sqrt()) as usize;
        for (i, out) in mix.iter_mut().skip(skip).take(length).enumerate() {
            let env = (i as f32 / (rate * attack)).min(1.) * ((length - i) as f32 / 480.).min(1.);
            let a = env * y;
            out[0] += left * a;
            out[1] += right * a;
            (x, y) = (x * c - y * s, x * s + y * c);
        }
    }
}

fn room(mix: &mut [Stereo]) {
    // Four delays, mixed by a normalized Hadamard matrix, with a gentle
    // high-frequency rolloff on successive trips through the room.
    let mut taps = [2287, 2797, 3187, 3793].map(|n| vec![0_f32; n]);
    let mut low = [0.; 4];
    for (i, [l, r]) in mix.iter_mut().enumerate() {
        for (j, tap) in taps.iter().enumerate() {
            low[j] += 0.46 * (tap[i % tap.len()] - low[j]);
        }
        let [a, b, c, d] = low;
        let echoes = [a + b + c + d, a - b + c - d, a + b - c - d, a - b - c + d];
        for (j, tap) in taps.iter_mut().enumerate() {
            let p = i % tap.len();
            tap[p] = echoes[j] * 0.36 + [*l, *r, *l, -*r][j];
        }
        *l += 0.144 * (a + d);
        *r += 0.144 * (b - c);
    }
}

fn render(program: Program) -> Vec<Stereo> {
    let song = match program {
        Program::Classic | Program::Fields => &SONG,
        Program::Encore => &FAIR,
    };
    use Voice::*;
    let length = RATE * song.len() * SECONDS as usize;
    let mut mix = vec![[0.; 2]; length];
    for (i, &Bar(bass, keys, tune)) in song.iter().enumerate() {
        let start = i as f32 * BAR;
        let end = i == song.len() - 1;
        let accent = if (8..=14).contains(&i) { 1. } else { 0.78 };
        note(&mut mix, start, bass, Bass, 0.33, 0.);
        if (5..=14).contains(&i) {
            note(&mut mix, start + 4. * EIGHTH, bass + 7, Bass, 0.142, -0.05);
        }
        for (j, key) in keys.into_iter().enumerate() {
            note(
                &mut mix,
                start + 0.024 * j as f32,
                key,
                Felt,
                0.115,
                j as f32 * 0.32 - 0.48,
            );
        }
        if !end {
            let order = if program == Program::Fields {
                [0, 3, 1, 2, 0, 2, 1, 3]
            } else if program == Program::Encore {
                [0, 2, 1, 3, 1, 2, 3, 1]
            } else if i % 2 == 0 {
                [0, 1, 3, 2, 1, 3, 2, 1]
            } else {
                [0, 2, 1, 3, 2, 1, 3, 2]
            };
            for (k, j) in order.into_iter().enumerate() {
                if k == 0 || (k % 2 == 0 && !(7..=15).contains(&i)) {
                    continue;
                }
                let delay = [0., 0.022, 0.013, 0.018, 0., 0.024, 0.009, 0.015][k];
                let time = start + k as f32 * EIGHTH + delay;
                let gain = if k % 2 == 0 { 0.126 } else { 0.173 };
                note(
                    &mut mix,
                    time,
                    keys[j],
                    Pluck,
                    gain * accent,
                    0.53 - j as f32 * 0.113,
                );
            }
        }
        for (k, key) in tune.into_iter().enumerate() {
            if key == 0 {
                continue;
            }
            let time = start + EIGHTH * k as f32 + if k % 2 == 1 { 0.027 } else { 0.006 };
            let volume = if k % 2 == 1 { 0.236 } else { 0.277 };
            if program == Program::Fields {
                note(&mut mix, time, key, Pluck, volume * 0.86, -0.191);
                note(&mut mix, time + 0.082, key, Felt, volume * 0.47, 0.183);
            } else {
                note(&mut mix, time, key, Felt, volume, -0.176);
            }
            if i >= 15 || i == 0 || i == 6 || k == 0 {
                note(&mut mix, time + 0.032, key + 12, Chime, 0.048, 0.35);
            }
        }
    }
    room(&mut mix);
    let peak = mix
        .iter()
        .flatten()
        .copied()
        .map(f32::abs)
        .fold(0., f32::max);
    for (i, frame) in mix.iter_mut().enumerate() {
        let out = ((length - i - 1) as f32 / (RATE as f32 * 1.62)).min(1.);
        let fade = out * out * (3. - 2. * out);
        for x in frame {
            *x = (1.35 * *x / peak.max(0.001)).tanh() * 0.61 * fade;
        }
    }
    mix
}

/// FFmpeg consumes video on stdin. Reserve the accompanying raw audio
/// exclusively and remove just this private file when the process exits.
pub(super) struct Track(pub(super) PathBuf);
impl Track {
    pub(super) fn create(movie: &Path, program: Program) -> io::Result<Self> {
        let path = movie.with_extension(format!("{}.f32le", std::process::id()));
        let mut file = File::create_new(&path)?;
        let track = Self(path);
        let data = render(program);
        let result = file.write_all(bytemuck::cast_slice(&data));
        drop(file);
        result?;
        Ok(track)
    }
}
impl Drop for Track {
    fn drop(&mut self) {
        if let Err(e) = std::fs::remove_file(&self.0) {
            eprintln!("Could not remove {}: {e}", self.0.display());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn score_has_headroom_every_bar_and_a_silent_tail() {
        for program in [Program::Classic, Program::Encore, Program::Fields] {
            let data = render(program);
            assert_eq!(data.len(), RATE * SHOTS.len() * SECONDS as usize);
            assert_eq!(data.first(), Some(&[0., 0.]));
            assert_eq!(data.last(), Some(&[0., 0.]));
            for bar in data.as_chunks::<{ RATE * SECONDS as usize }>().0 {
                assert!(
                    bar.iter()
                        .flatten()
                        .all(|v| v.is_finite() && v.abs() < 0.56)
                );
                for channel in 0..2 {
                    let power =
                        bar.iter().map(|f| f[channel].powi(2)).sum::<f32>() / bar.len() as f32;
                    assert!((0.0005..0.08).contains(&power), "{power}");
                }
            }
        }
    }
}
