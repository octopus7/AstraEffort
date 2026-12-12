//! Exercise a real but hidden Win32 surface. All inputs are sent to the local
//! session only. No system-wide keystrokes, focus changes or audio playback.
use super::*;
use anyhow::ensure;
use std::{fs, io::Write};
use winit::{event::MouseButton, keyboard::KeyCode};

pub(super) const LAST: u32 = 34;
const PRESET_NAMES: [&str; 4] = ["Noon", "Sunset", "Rain", "Night"];

#[derive(Clone, Copy, PartialEq, Eq)]
enum Shot {
    Keyboard,
    Clean,
    Mouse,
}

// Alternate a Korean preview with its matching F12 capture, then repeat
// the four choices using the English controls and actual client coordinates.
fn preset_frame(frame: u32) -> Option<(usize, Shot)> {
    match frame {
        22..=29 => {
            let shot = if frame.is_multiple_of(2) {
                Shot::Keyboard
            } else {
                Shot::Clean
            };
            Some(((frame - 22) as usize / 2, shot))
        }
        30..=33 => Some(((frame - 30) as usize, Shot::Mouse)),
        _ => None,
    }
}

fn capture_name(frame: u32, mode: Mode) -> Option<String> {
    match frame {
        0..=5 => Some(format!("{mode:?}.png")),
        6..=9 | 11 | 13 | 15 | 18 | 20 | LAST => Some(format!("{frame:02}-{mode:?}.png")),
        _ => preset_frame(frame).map(|(i, shot)| {
            let label = match shot {
                Shot::Keyboard => "Studio-KO",
                Shot::Clean => "Clean",
                Shot::Mouse => "Studio-EN",
            };
            format!("{frame:02}-{label}-{}.png", PRESET_NAMES[i])
        }),
    }
}

// Convert a point on a menu control into a client pixel, then use the
// same inverse as a real CursorMoved event. Studio follows the right edge.
fn probe_cursor(mode: Mode, width: u32, height: u32, x: f64, y: f64) -> [f32; 2] {
    let (w, h) = (width as f64, height as f64);
    let (cw, ch) = (hud::WIDTH as f64, hud::HEIGHT as f64);
    let scale = (w / cw).min(h / ch);
    let px = if mode == Mode::Studio && w * ch > h * cw {
        w - (cw - x) * scale
    } else {
        w * 0.5 + (x - cw * 0.5) * scale
    };
    let py = h * 0.5 + (y - ch * 0.5) * scale;
    hud_coordinates(mode, width, height, px.round(), py.round())
}

impl Desktop {
    fn tap(&mut self, key: KeyCode, events: &ActiveEventLoop) {
        let action = self.session.key(key, true, false);
        self.command(action, events);
        self.session.key(key, false, false);
    }

    fn probe_resize(&mut self, w: u32, h: u32) {
        if let Some(actual) = self.window.request_inner_size(PhysicalSize::new(w, h)) {
            self.resize(actual);
        }
    }

    fn probe_click(&mut self, x: f64, y: f64) {
        self.session.pointer(probe_cursor(
            self.session.mode,
            self.config.width,
            self.config.height,
            x,
            y,
        ));
        self.session.button(MouseButton::Left, true);
        self.session.button(MouseButton::Left, false);
    }

    pub(super) fn probe_step(&mut self, events: &ActiveEventLoop) -> Result<()> {
        use KeyCode::*;
        match self.frame_count {
            0 => {
                let dir = self.test_dir.as_ref().unwrap();
                fs::create_dir_all(dir)?;
                fs::write(
                    dir.join("surface.csv"),
                    "frame,width,height,scale,mode,max_rgb_error\n",
                )?;
            }
            1 => self.tap(KeyE, events),
            2 => self.tap(KeyH, events),
            3 => {
                self.tap(KeyH, events);
                self.tap(KeyE, events);
                self.tap(Escape, events);
            }
            4 => {
                self.tap(Escape, events);
                self.tap(KeyM, events);
            }
            5 => {
                self.tap(KeyM, events);
                self.tap(KeyG, events);
            }
            6 => {
                self.probe_click(642., 308.);
                ensure!((self.session.studio.rain - 0.75).abs() < 0.015);
            }
            7 => self.tap(F12, events),
            8 => {
                self.tap(KeyG, events);
                self.tap(F6, events);
            }
            9 => self.tap(F6, events),
            10 => self.probe_resize(1251, 533),
            11 => {
                ensure!(self.config.width == 1251 && self.config.height == 533);
                self.tap(KeyG, events);
                self.probe_click(594., 308.);
                ensure!((self.session.studio.rain - 0.50).abs() < 0.015);
            }
            12 => {
                self.tap(F6, events);
                self.probe_resize(813, 651);
            }
            13 => {
                ensure!(self.config.width == 813 && self.config.height == 651);
                self.probe_click(546., 128.);
                ensure!((self.session.studio.wind - 0.50).abs() < 0.015);
            }
            14 => {
                self.probe_click(662., 37.);
                ensure!(self.session.active());
            }
            15 => {
                self.tap(KeyE, events);
                self.tap(KeyL, events);
            }
            16 => {
                self.tap(KeyE, events);
                self.tap(F1, events);
            }
            17 => {
                self.tap(F1, events);
                self.tap(KeyF, events);
                self.session.key(KeyW, true, false);
                self.session.look(32., -8.);
            }
            18 => {
                self.session.blur();
                ensure!(!self.session.input.forward);
            }
            19 => {
                self.tap(Escape, events);
                self.tap(KeyF, events);
            }
            20 => ensure!(
                self.session.active() && self.session.render_percent == 100 && !self.session.hidden
            ),
            21 => {
                self.probe_resize(1280, 720);
                self.tap(KeyR, events);
                // Keep the lighthouse in the visible preview beside the panel.
                self.session.look(64., 0.);
                self.tap(KeyL, events);
            }
            22 => {
                self.tap(KeyG, events);
                self.tap(KeyR, events);
            }
            30 => {
                // Reopen after changing language so the temporary language
                // message leaves room for the preset's translated name.
                self.tap(KeyG, events);
                self.tap(KeyL, events);
                self.tap(KeyG, events);
            }
            LAST => {
                self.tap(KeyR, events);
                self.probe_click(662., 37.);
                ensure!(self.session.active());
            }
            _ => {}
        }
        if let Some((i, shot)) = preset_frame(self.frame_count) {
            ensure!((self.config.width, self.config.height) == (1280, 720));
            ensure!(self.session.mode == Mode::Studio);
            ensure!(self.session.korean == (shot != Shot::Mouse));
            let expected = self.session.studio.preset(i);
            match shot {
                Shot::Keyboard => self.tap([Digit1, Digit2, Digit3, Digit4][i], events),
                Shot::Clean => self.tap(F12, events),
                Shot::Mouse => self.probe_click(509. + 34. * i as f64, 33.),
            }
            ensure!(self.screenshot == (shot == Shot::Clean));
            ensure!(
                self.session.studio == expected && self.session.game.time == expected.time,
                "Studio preset {} failed on frame {}",
                PRESET_NAMES[i],
                self.frame_count
            );
        }
        if self.frame_count < 6 {
            ensure!(
                self.session.mode
                    == [
                        Mode::Play,
                        Mode::Palette,
                        Mode::Help,
                        Mode::Pause,
                        Mode::Chart,
                        Mode::Studio
                    ][self.frame_count as usize]
            );
        }
        ensure!(!self.grabbed && self.audio.is_none());
        Ok(())
    }

    pub(super) fn inspect_surface(&self, texture: &wgpu::Texture) -> Result<()> {
        use wgpu::TextureFormat::*;
        let dir = self.test_dir.as_ref().unwrap();
        let (width, height) = (self.config.width, self.config.height);
        let mode = self.session.mode;
        let mut diff = String::from("unsupported");
        let can_read = self.config.usage.contains(wgpu::TextureUsages::COPY_SRC)
            && matches!(self.config.format, Bgra8UnormSrgb | Rgba8UnormSrgb);
        let name = capture_name(self.frame_count, mode);
        let source = &self.renderer.output().texture;
        if can_read {
            let mut rgba = self.gpu.readback(texture)?;
            let master = self.gpu.readback(source)?;
            if self.config.format == Bgra8UnormSrgb {
                for p in rgba.as_chunks_mut::<4>().0 {
                    p.swap(0, 2);
                }
            }
            ensure!(rgba.len() == master.len());
            let worst = rgba
                .iter()
                .zip(master)
                .map(|(a, b)| a.abs_diff(b))
                .max()
                .unwrap_or(255);
            ensure!(
                worst <= 2,
                "Back buffer mismatch at {}: {worst} levels",
                self.frame_count
            );
            diff = worst.to_string();
            if let Some(name) = name {
                image::save_buffer(
                    dir.join(name),
                    &rgba,
                    width,
                    height,
                    image::ColorType::Rgba8,
                )?;
            }
        } else if let Some(name) = name {
            self.gpu.capture(source, &dir.join(name))?;
        }
        let mut report = fs::OpenOptions::new()
            .append(true)
            .open(dir.join("surface.csv"))?;
        writeln!(
            report,
            "{},{width},{height},{},{mode:?},{diff}",
            self.frame_count, self.session.render_percent
        )?;
        Ok(())
    }

    pub(super) fn finish_probe(&self) -> Result<()> {
        self.gpu.device.poll(wgpu::PollType::wait_indefinitely())?;
        ensure!(
            self.session.active() && self.session.render_percent == 100 && !self.session.hidden
        );
        let report = format!(
            "{} frames, {:?}, {:?}, 3 resizes, 3 scales, rain, focus, bilingual menus, 4 Studio presets via keyboard and mouse, 4 clean preset shots",
            LAST + 1,
            self.gpu.adapter.get_info().backend,
            self.config.format
        );
        println!("{report}");
        fs::write(self.test_dir.as_ref().unwrap().join("window.ok"), report)?;
        Ok(())
    }
}

#[test]
fn each_preset_has_two_previews_and_a_matching_clean_frame() {
    let mut counts = [[0; 3]; PRESET_NAMES.len()];
    for frame in 0..=LAST {
        let Some((i, shot)) = preset_frame(frame) else {
            continue;
        };
        let name = capture_name(frame, Mode::Studio).unwrap();
        assert!(name.ends_with(&format!("-{}.png", PRESET_NAMES[i])));
        match shot {
            Shot::Keyboard => counts[i][0] += 1,
            Shot::Clean => {
                assert!(preset_frame(frame - 1) == Some((i, Shot::Keyboard)));
                counts[i][1] += 1;
            }
            Shot::Mouse => counts[i][2] += 1,
        }
    }
    assert!(counts.iter().all(|n| *n == [1, 1, 1]));
    assert_eq!(
        capture_name(LAST, Mode::Play).as_deref(),
        Some("34-Play.png")
    );
}

#[test]
fn studio_probe_reaches_controls_on_resized_windows() {
    for (w, h) in [
        (960, 540),
        (1251, 533),
        (813, 651),
        (1280, 720),
        (2560, 1080),
        (3440, 1440),
    ] {
        let mut studio = crate::studio::Studio::default();
        assert!(studio.press(probe_cursor(Mode::Studio, w, h, 594., 308.)));
        assert_eq!(studio.rain, 0.5);
        assert!(studio.press(probe_cursor(Mode::Studio, w, h, 546., 128.)));
        assert_eq!(studio.wind, 0.5);
        for i in 0..PRESET_NAMES.len() {
            let expected = studio.preset(i);
            let p = probe_cursor(Mode::Studio, w, h, 509. + 34. * i as f64, 33.);
            assert!(!studio.press(p));
            assert_eq!(studio, expected);
        }
        let close = probe_cursor(Mode::Studio, w, h, 662., 37.);
        assert!((close[0] - 662.).abs() < 0.51 && (close[1] - 37.).abs() < 0.51);
    }
}
