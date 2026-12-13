#[derive(Debug, Clone, Copy)]
pub enum Cue {
    Swing,
    Spirit,
    Hit,
    Finisher,
    Magic,
    Parry,
    Hurt,
    Dash,
    Gem,
    Boom,
    Level,
    Lose,
}

#[cfg(windows)]
mod output {
    use super::Cue;
    use std::{
        f32::consts::TAU,
        sync::mpsc::{Receiver, Sender, channel},
        thread,
        time::Duration,
    };
    use windows_sys::Win32::Media::Audio::*;
    const RATE: usize = 44100;
    const BUFFER: usize = 640;
    pub enum Message {
        Play(Cue),
        Mute(bool),
        Rain(f32),
        Stop,
    }
    pub struct Synth {
        notes: Vec<(Cue, usize)>,
        pos: usize,
        seed: u32,
        mute: bool,
        filtered: f32,
        rumble: f32,
        rain: f32,
        rain_target: f32,
    }
    impl Synth {
        pub fn new() -> Self {
            Self {
                notes: Vec::new(),
                pos: 0,
                seed: 45,
                mute: false,
                filtered: 0.,
                rumble: 0.,
                rain: 0.,
                rain_target: 0.,
            }
        }
        pub fn cue(&mut self, c: Cue) {
            if !self.mute && self.notes.len() < 20 {
                self.notes.push((c, 0));
            }
        }
        pub fn rain(&mut self, strength: f32) {
            self.rain_target = strength;
        }
        pub fn sample(&mut self) -> i16 {
            self.pos += 1;
            if self.mute {
                return 0;
            }
            self.seed = self.seed.wrapping_mul(1664525).wrapping_add(1013904223);
            let random = (self.seed >> 9) as f32 / 4194304. - 1.;
            self.filtered = 0.83 * self.filtered + 0.17 * random;
            self.rumble += 0.009 * (self.filtered - self.rumble);
            self.rain += 0.00032 * (self.rain_target - self.rain);
            let t = self.pos as f32 / RATE as f32;
            let beat = (t * 3.5) as usize;
            let b = (t * 3.5).fract();
            let scale = [0., 7., 12., 16., 19., 12., 7., 14.];
            let roots = [-5., -8., -12., -10., -5., -8., -3., -10.];
            let root = roots[(beat / 8) % 8];
            let hz = 220. * 2.0f32.powf((root + scale[beat % 8]) / 12.);
            let env = b.min(0.025) * 40. * (-3.9 * b).exp();
            let mut x =
                0.05 * env * ((hz * TAU * b / 3.5).sin() + 0.27 * (2. * hz * TAU * b / 3.5).sin());
            x += 0.032
                * (TAU * 110. * 2.0f32.powf(root / 12.) * (t % (8. / 3.5))).sin()
                * (t * 3.5 / 8. * std::f32::consts::PI).sin().abs().sqrt();
            let breeze = 0.82 + 0.11 * (0.69 * t).sin() + 0.07 * (1.18 * t).sin();
            x += self.rain * breeze * (self.filtered * 0.067 + random * 0.008 + self.rumble * 0.21);
            for (cue, age) in &mut self.notes {
                let s = *age as f32 / RATE as f32;
                let sin = |f: f32| (TAU * f * s).sin();
                let bell = |f: f32| sin(f) + 0.35 * sin(f * 2.01) + 0.12 * sin(f * 3.03);
                let a = match cue {
                    Cue::Spirit => {
                        (0.21 * sin(860. - 420. * s)
                            + 0.11 * bell(1320. + 250. * s)
                            + 0.29 * self.filtered)
                            * (-15. * s).exp()
                    }
                    Cue::Swing => self.filtered * 0.73 * vol(s, 17., 0.056),
                    Cue::Dash => self.filtered * 0.43 * vol(s, 13., 0.09),
                    Cue::Hit => {
                        (0.38 * sin(155. * (-5. * s).exp()) + 0.46 * random + 0.15 * bell(1192.))
                            * (-24. * s).exp()
                    }
                    Cue::Finisher => {
                        // A short edge over a descending drum note. Integrate
                        // the pitch so the tail settles at 68 Hz without reversal.
                        let phase = 68. * s + 2.8 * (1. - (-43. * s).exp());
                        let body = (TAU * phase).sin() + 0.26 * (2. * TAU * phase).sin();
                        let edge = 0.33 * random + 0.14 * bell(1594.);
                        0.49 * body * vol(s, 12., 0.004)
                            + edge * (-49. * s).exp()
                            + 0.105 * bell(712.) * vol(s, 16., 0.011)
                    }
                    Cue::Hurt => {
                        (0.30 * sin(110. - 58. * s) + self.filtered * 0.58) * (-11. * s).exp()
                    }
                    Cue::Magic => {
                        (0.12 * bell(615. + 700. * s) + self.filtered * 0.63) * vol(s, 7., 0.06)
                    }
                    Cue::Boom => {
                        (0.48 * sin(72. - 30. * s) + self.filtered * 0.89) * (-7. * s).exp()
                    }
                    Cue::Gem => 0.09 * bell(1318.) * (-14. * s).exp(),
                    Cue::Parry => (0.17 * bell(1174.) + 0.13 * bell(1760.)) * (-6. * s).exp(),
                    Cue::Level => [523., 659., 784., 1046.]
                        .iter()
                        .enumerate()
                        .map(|(i, f)| {
                            let start = 0.107 * i as f32;
                            if s >= start {
                                0.13 * bell(*f) * (-5. * (s - start)).exp()
                            } else {
                                0.
                            }
                        })
                        .sum(),
                    Cue::Lose => {
                        0.19 * (sin(260. - 90. * s) + sin(218. - 60. * s)) * (-3.3 * s).exp()
                    }
                };
                x += a;
                *age += 1;
            }
            self.notes.retain(|(_, n)| *n < RATE);
            (x.clamp(-1., 1.) * 20100.) as i16
        }
    }
    fn vol(t: f32, decay: f32, peak: f32) -> f32 {
        (t / peak).min(1.) * (-decay * (t - peak).max(0.)).exp()
    }
    #[test]
    fn finisher_has_a_full_tail_and_leaves_headroom_for_music() {
        let mut music = Synth::new();
        let mut hit = Synth::new();
        let mut last = Synth::new();
        hit.cue(Cue::Hit);
        last.cue(Cue::Finisher);
        let mut energy = [0f64; 2];
        let mut peak = 0;
        for frame in 0..RATE / 2 {
            let background = music.sample() as i32;
            let sample = last.sample() as i32;
            let ordinary = hit.sample() as i32;
            peak = peak.max(sample.abs());
            if (RATE / 16..RATE / 5).contains(&frame) {
                for (sum, cue) in energy.iter_mut().zip([ordinary, sample]) {
                    *sum += ((cue - background) as f64).powi(2);
                }
            }
            if frame > RATE * 45 / 100 {
                assert!((sample - background).abs() < 80);
            }
        }
        assert!(peak < 20100, "sample clipped at {peak}");
        assert!(energy[1] > 4. * energy[0]);
    }

    pub struct Audio {
        tx: Sender<Message>,
        handle: Option<thread::JoinHandle<()>>,
    }
    impl Audio {
        pub fn start() -> Self {
            let (tx, rx) = channel();
            let handle = thread::spawn(move || play(rx));
            Self {
                tx,
                handle: Some(handle),
            }
        }
        pub fn push(&self, c: Cue) {
            let _ = self.tx.send(Message::Play(c));
        }
        pub fn mute(&self, b: bool) {
            let _ = self.tx.send(Message::Mute(b));
        }
        pub fn rain(&self, strength: f32) {
            let _ = self.tx.send(Message::Rain(strength));
        }
    }
    impl Drop for Audio {
        fn drop(&mut self) {
            let _ = self.tx.send(Message::Stop);
            if let Some(t) = self.handle.take() {
                let _ = t.join();
            }
        }
    }
    fn play(rx: Receiver<Message>) {
        let mut mix = Synth::new();
        let format = WAVEFORMATEX {
            wFormatTag: WAVE_FORMAT_PCM as u16,
            nChannels: 1,
            nSamplesPerSec: RATE as u32,
            nAvgBytesPerSec: RATE as u32 * 2,
            nBlockAlign: 2,
            wBitsPerSample: 16,
            cbSize: 0,
        };
        let mut handle = std::ptr::null_mut();
        let mut blocks = Box::new([[0i16; BUFFER]; 4]);
        // WAVEHDR is packed. Keep dwFlags naturally aligned for polling.
        #[repr(align(8))]
        struct Headers([WAVEHDR; 4]);
        let mut headers = Box::new(Headers([WAVEHDR::default(); 4]));
        let size = size_of::<WAVEHDR>() as u32;
        // waveOut owns each submitted block until WHDR_DONE. Both allocations stay fixed
        // and live on this thread until reset returns all buffers and headers are unprepared.
        unsafe {
            if waveOutOpen(&mut handle, WAVE_MAPPER, &format, 0, 0, 0) != 0 {
                return;
            }
            for (h, b) in headers.0.iter_mut().zip(blocks.iter_mut()) {
                h.lpData = b.as_mut_ptr().cast();
                h.dwBufferLength = (BUFFER * 2) as u32;
            }
            let first = headers.0.as_mut_ptr();
            'stream: loop {
                while let Ok(msg) = rx.try_recv() {
                    match msg {
                        Message::Play(c) => mix.cue(c),
                        Message::Rain(strength) => mix.rain(strength),
                        Message::Mute(m) => {
                            mix.mute = m;
                            mix.notes.clear()
                        }
                        Message::Stop => break 'stream,
                    }
                }
                for i in 0..4 {
                    let h = first.add(i);
                    let flags = std::ptr::read_volatile(std::ptr::addr_of!((*h).dwFlags));
                    if flags & WHDR_INQUEUE != 0 {
                        continue;
                    }
                    if flags & WHDR_PREPARED == 0 && waveOutPrepareHeader(handle, h, size) != 0 {
                        break 'stream;
                    }
                    let samples = std::slice::from_raw_parts_mut((*h).lpData.cast::<i16>(), BUFFER);
                    for v in samples {
                        *v = mix.sample()
                    }
                    if waveOutWrite(handle, h, size) != 0 {
                        break 'stream;
                    }
                }
                thread::sleep(Duration::from_millis(4));
            }
            waveOutReset(handle);
            for h in &mut headers.0 {
                waveOutUnprepareHeader(handle, h, size);
            }
            waveOutClose(handle);
        }
    }
}
#[cfg(windows)]
pub use output::{Audio, Synth};
