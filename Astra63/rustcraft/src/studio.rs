//! Live photographic controls, shared by the session and HUD. Time is a
//! fraction of one day. Wind, clarity, clouds, mist and exposure are factors.
//! Rain runs from zero for a clear day to one for a downpour.
//! Pointer controls live with the slider geometry in hud/studio_panel.rs.

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Studio {
    pub time: f32,
    pub wind: f32,
    pub clarity: f32,
    pub clouds: f32,
    pub mist: f32,
    pub exposure: f32,
    pub fov: f32,
    pub rain: f32,
    pub selected: usize,
}

impl Default for Studio {
    fn default() -> Self {
        Self {
            time: 0.715,
            wind: 1.,
            clarity: 1.,
            clouds: 1.,
            mist: 1.,
            exposure: 1.,
            fov: 65.,
            rain: 0.,
            selected: 0,
        }
    }
}

// Minimum, maximum, keyboard increment. Mouse drags have a finer graduation.
const SCALE: [(f32, f32, f32); 8] = [
    (0., 1., 5. / 1440.),
    (0., 2., 0.05),
    (0.5, 2., 0.05),
    (0., 2., 0.05),
    (0., 2., 0.05),
    (0.5, 1.65, 0.05),
    (40., 90., 1.),
    (0., 1., 0.05),
];

impl Studio {
    pub const ROWS: usize = SCALE.len();
    pub const PRESETS: [&str; 4] = [
        "Clear noon water",
        "Glowing sunset",
        "Rainy harbor",
        "Beacon night",
    ];

    /// Each scene starts from the same weather defaults. Keep the player's
    /// framing and keyboard focus when switching between scenes.
    pub fn preset(self, index: usize) -> Self {
        let base = Self {
            fov: self.fov,
            selected: self.selected,
            ..Self::default()
        };
        match index {
            0 => Self {
                time: 0.54,
                wind: 0.6,
                clarity: 1.4,
                clouds: 0.75,
                ..base
            },
            1 => Self {
                time: 0.713,
                ..base
            },
            2 => Self {
                time: 0.722,
                wind: 0.43,
                rain: 0.87,
                ..base
            },
            3 => Self {
                time: 0.855,
                wind: 0.77,
                ..base
            },
            _ => self,
        }
    }

    pub fn select(&mut self, delta: i32) {
        let previous = self.selected % Self::ROWS;
        self.selected = (previous as i64 + i64::from(delta)).rem_euclid(Self::ROWS as i64) as usize;
    }

    pub fn adjust(&mut self, delta: i32) {
        let i = self.selected.min(Self::ROWS - 1);
        self.set_value(i, self.value(i) + SCALE[i].2 * delta as f32);
    }

    pub fn reset(&mut self) {
        *self = Self::default();
    }

    pub(crate) fn value(&self, i: usize) -> f32 {
        [
            self.time,
            self.wind,
            self.clarity,
            self.clouds,
            self.mist,
            self.exposure,
            self.fov,
            self.rain,
        ][i]
    }

    pub(crate) fn position(&self, i: usize) -> f32 {
        let (min, max, _) = SCALE[i];
        ((self.value(i) - min) / (max - min)).clamp(0., 1.)
    }

    pub(crate) fn seek(&mut self, position: f32) {
        if position.is_finite() {
            let i = self.selected.min(Self::ROWS - 1);
            let (min, max, _) = SCALE[i];
            self.set_value(i, min + (max - min) * position.clamp(0., 1.));
        }
    }

    fn set_value(&mut self, i: usize, value: f32) {
        let (min, max, _) = SCALE[i];
        let value = value.clamp(min, max);
        let value = match i {
            // Preserve seconds when nudging an existing time by five minutes.
            0 => value,
            6 => value.round(),
            _ => (value * 100.).round() / 100.,
        };
        match i {
            0 => self.time = value,
            1 => self.wind = value,
            2 => self.clarity = value,
            3 => self.clouds = value,
            4 => self.mist = value,
            5 => self.exposure = value,
            6 => self.fov = value,
            7 => self.rain = value,
            _ => unreachable!(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn switching_presets_replaces_weather_and_keeps_framing() {
        let mut studio = Studio {
            fov: 73.,
            selected: 6,
            exposure: 1.65,
            mist: 0.,
            ..Studio::default()
        };
        for (i, time, wind, rain, clarity, clouds) in [
            (2, 0.722, 0.43, 0.87, 1., 1.),
            (0, 0.54, 0.6, 0., 1.4, 0.75),
            (3, 0.855, 0.77, 0., 1., 1.),
            (1, 0.713, 1., 0., 1., 1.),
        ] {
            studio = studio.preset(i);
            assert_eq!((studio.time, studio.wind, studio.rain), (time, wind, rain));
            assert_eq!((studio.clarity, studio.clouds), (clarity, clouds));
            assert_eq!((studio.exposure, studio.mist), (1., 1.));
            assert_eq!((studio.fov, studio.selected), (73., 6));
        }
    }

    #[test]
    fn a_time_step_preserves_fractional_minutes() {
        let mut s = Studio::default();
        let original = s.time;
        s.adjust(1);
        assert!(((s.time - original) * 1440. - 5.).abs() < 0.0001);
        s.adjust(-1);
        assert_eq!(s.time, original);
    }

    #[test]
    fn keyboard_rows_wrap_and_adjustments_clamp() {
        let mut s = Studio::default();
        s.select(-1);
        assert_eq!(s.selected, Studio::ROWS - 1);
        s.adjust(1);
        assert_eq!(s.rain, 0.05);
        s.select(1);
        for (i, &(min, max, step)) in SCALE.iter().enumerate() {
            assert_eq!(s.selected, i);
            s.adjust(-1000);
            assert_eq!(s.value(i), min);
            s.adjust(1);
            assert!((s.value(i) - min - step).abs() < 0.00001);
            s.adjust(1000);
            assert_eq!(s.value(i), max);
            s.select(1);
        }
        s.reset();
        assert_eq!(s, Studio::default());
    }
}
