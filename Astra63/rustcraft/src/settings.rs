//! Presentation preferences live beside, not inside, the editable island.
//! Invalid or future entries fall back independently without rejecting a save.
use crate::session::Session;

fn render_scale(percent: u32) -> Option<u32> {
    matches!(percent, 100 | 75 | 50).then_some(percent)
}

impl Session {
    pub fn read_preferences(&mut self) {
        let path = self.save_path.with_file_name("preferences.txt");
        if let Ok(content) = std::fs::read_to_string(path) {
            self.apply_preferences(&content);
        }
    }

    fn apply_preferences(&mut self, content: &str) {
        for line in content.lines() {
            let Some((key, raw)) = line.split_once('=') else {
                continue;
            };
            let (key, raw) = (key.trim(), raw.trim());
            if key == "render_percent" {
                // The renderer accepts only its three discrete resolutions.
                if let Some(percent) = raw.parse().ok().and_then(render_scale) {
                    self.render_percent = percent;
                }
                continue;
            }
            let Ok(value) = raw.parse::<f32>() else {
                continue;
            };
            if !value.is_finite() {
                continue;
            }
            match key {
                "korean" => self.korean = value != 0.,
                "sound" => self.sound_on = value != 0.,
                "pause_sun" => self.frozen = value != 0.,
                "wind" => self.studio.wind = value.clamp(0., 2.),
                "clarity" => self.studio.clarity = value.clamp(0.5, 2.),
                "clouds" => self.studio.clouds = value.clamp(0., 2.),
                "mist" => self.studio.mist = value.clamp(0., 2.),
                "exposure" => self.studio.exposure = value.clamp(0.5, 1.65),
                "field_of_view" => self.studio.fov = value.clamp(40., 90.),
                "rain" => self.studio.rain = value.clamp(0., 1.),
                _ => {}
            }
        }
    }

    fn preferences_text(&self) -> String {
        let s = self.studio;
        let percent = render_scale(self.render_percent).unwrap_or(100);
        format!(
            "korean={}\nsound={}\npause_sun={}\nwind={}\nclarity={}\nclouds={}\n\
             mist={}\nexposure={}\nfield_of_view={}\nrain={}\nrender_percent={percent}\n",
            self.korean as u8,
            self.sound_on as u8,
            self.frozen as u8,
            s.wind,
            s.clarity,
            s.clouds,
            s.mist,
            s.exposure,
            s.fov,
            s.rain
        )
    }

    pub fn save_preferences(&self) {
        if !self.persist_preferences {
            return;
        }
        let path = self.save_path.with_file_name("preferences.txt");
        if let Some(parent) = path.parent()
            && std::fs::create_dir_all(parent).is_err()
        {
            return;
        }
        if let Err(err) = std::fs::write(path, self.preferences_text()) {
            eprintln!("Cannot store display settings: {err}");
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{game::Game, session::SEED};
    #[test]
    fn invalid_preferences_cannot_reach_uniforms() {
        let mut s = Session::from_game(Game::new(SEED), "unused".into());
        s.apply_preferences(
            "wind=NaN\nmist=inf\nclarity=0\nsound=0\nfield_of_view=150\nfuture=5\n",
        );
        assert_eq!(
            (
                s.studio.wind,
                s.studio.mist,
                s.studio.clarity,
                s.sound_on,
                s.studio.fov
            ),
            (1., 1., 0.5, false, 90.)
        );
        // Older preferences omit rain. Malformed values do not change it.
        assert_eq!(s.studio.rain, 0.);
        s.apply_preferences("rain=2.75\nrain=NaN\nrain=-inf\nrain=mist\n");
        assert_eq!(s.studio.rain, 1.);
        s.apply_preferences("rain=-0.5\n");
        assert_eq!(s.studio.rain, 0.);
    }

    #[test]
    fn rain_round_trips_alongside_existing_preferences() {
        let mut s = Session::from_game(Game::new(SEED), "unused".into());
        s.apply_preferences(
            "wind=1.5\nclarity=0.87\nclouds=0.56\nmist=0.35\nexposure=1.18\n\
             field_of_view=71\nrain=0.62\nkorean=0\nsound=0\npause_sun=1\n",
        );
        assert_eq!(s.studio.rain, 0.62);
        let expected = s.studio;
        let saved = s.preferences_text();
        s.studio.reset();
        s.korean = true;
        s.sound_on = true;
        s.frozen = false;
        s.apply_preferences(&saved);
        assert_eq!(s.studio, expected);
        assert!(!s.korean && !s.sound_on && s.frozen);
    }

    #[test]
    fn only_supported_render_scales_round_trip() {
        let mut s = Session::from_game(Game::new(SEED), "unused".into());
        s.apply_preferences("wind=1\n");
        assert_eq!(s.render_percent, 100);
        for percent in [100, 75, 50] {
            s.render_percent = percent;
            let saved = s.preferences_text();
            s.render_percent = 0;
            s.apply_preferences(&saved);
            assert_eq!(s.render_percent, percent);
        }
        for invalid in ["0", "76", "75.01", "100.000001", "-50", "100%", "NaN"] {
            s.apply_preferences(&format!("render_percent={invalid}\n"));
            assert_eq!(s.render_percent, 50);
        }
        s.render_percent = 60;
        assert!(s.preferences_text().contains("render_percent=100\n"));
    }
}
