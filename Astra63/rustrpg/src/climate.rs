//! Sky time is independent of the combat timer. Fronts interpolate continuously,
//! including when the player switches modes in the middle of a transition.
use glam::{Vec3, Vec4, vec3, vec4};

#[derive(Clone, Copy, Debug, Eq, Ord, PartialOrd, PartialEq)]
pub enum Weather {
    Clear,
    Cloudy,
    Rain,
    Mist,
    Snow,
}
use Weather::*;

impl Weather {
    fn profile(self) -> Vec4 {
        // Cloud cover, rainfall, low mist, snowfall.
        match self {
            Clear => vec4(0.08, 0., 0., 0.),
            Cloudy => vec4(0.68, 0., 0.07, 0.),
            Rain => vec4(0.99, 1., 0.24, 0.),
            Mist => vec4(0.32, 0., 1., 0.),
            Snow => vec4(0.76, 0., 0.31, 1.),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum DayTime {
    Noon,
    Sunset,
    Night,
    Dawn,
    At(u16),
}
use DayTime::*;
impl DayTime {
    fn hour(self) -> f64 {
        match self {
            Noon => 12.25,
            Sunset => 17.52,
            Night => 22.0,
            Dawn => 6.12,
            At(minutes) => f64::from(minutes) / 60.,
        }
    }
}

// A front lasts 36 seconds at normal speed. Keep snowfall and rain separated.
const FORECAST: [Weather; 8] = [Clear, Cloudy, Rain, Mist, Clear, Snow, Cloudy, Mist];
const FRONT: f64 = 36.;
const HOUR: f64 = 30.;

#[derive(Clone, Copy)]
pub struct Climate {
    hour: f64,
    forecast: f64,
    pub weather: Option<Weather>,
    pub fixed: Option<DayTime>,
    pub fast: bool,
    pub sky: Vec4,
    pub wet: f32,
    pub snow: f32,
    pub wind: f32,
    pub drift: f32,
    pub notice: f32,
    pub seconds: f32,
}

impl Default for Climate {
    fn default() -> Self {
        Self {
            hour: 9.4,
            forecast: 0.,
            weather: None,
            fixed: None,
            fast: false,
            sky: Clear.profile(),
            wet: 0.,
            snow: 0.,
            wind: 0.,
            drift: 0.,
            notice: 0.,
            seconds: 0.,
        }
    }
}

impl Climate {
    pub fn preset(weather: Weather, hour: f64) -> Self {
        Self {
            weather: Some(weather),
            hour,
            sky: weather.profile(),
            wet: if weather == Rain { 1. } else { 0. },
            snow: if weather == Snow { 1. } else { 0. },
            ..Self::default()
        }
    }

    pub fn change_weather(&mut self) {
        self.weather = match self.weather {
            None => Some(Cloudy),
            Some(Cloudy) => Some(Rain),
            Some(Rain) => Some(Mist),
            Some(Mist) => Some(Snow),
            Some(Snow) => Some(Clear),
            Some(Clear) => None,
        };
        self.notice = 2.8;
    }
    pub fn change_hour(&mut self) {
        self.fast = false;
        self.fixed = match self.fixed {
            None => Some(Noon),
            Some(Noon) => Some(Sunset),
            Some(Sunset) => Some(Night),
            Some(Night) => Some(Dawn),
            Some(Dawn | At(_)) => None,
        };
        self.notice = 2.8;
    }
    /// Direct manipulation of the timeline should follow the pointer without
    /// easing past the requested minute. F4 still blends between presets.
    pub fn set_minute(&mut self, minute: u32) {
        let minute = (minute % 1440) as u16;
        self.hour = f64::from(minute) / 60.;
        self.fixed = Some(At(minute));
        self.fast = false;
    }
    pub fn shift_minutes(&mut self, delta: i32) {
        self.set_minute((self.minutes() as i32 + delta).rem_euclid(1440) as u32);
    }
    pub fn flow(&mut self, fast: bool) {
        self.fixed = None;
        self.fast = fast;
    }
    pub fn toggle_speed(&mut self) {
        self.fast = !self.fast;
        if self.fast {
            self.fixed = None;
            self.weather = None;
        }
        self.notice = 2.8;
    }
    fn current_front(&self) -> usize {
        (self.forecast / FRONT) as usize % FORECAST.len()
    }
    pub fn current(&self) -> Weather {
        self.weather.unwrap_or_else(|| {
            let progress = self.forecast % FRONT;
            let next = usize::from(progress >= 30.35);
            FORECAST[(self.current_front() + next) % FORECAST.len()]
        })
    }
    pub fn minutes(&self) -> u32 {
        (self.hour * 60. + 1e-8) as u32 % 1440
    }
    pub fn tick(&mut self, dt: f32) {
        self.seconds += dt;
        let speed = if self.fast { 12. } else { 1. };
        let delta = f64::from(dt) * speed;
        self.notice = (self.notice - dt).max(0.);
        if let Some(time) = self.fixed {
            let diff = (time.hour() - self.hour + 12.).rem_euclid(24.) - 12.;
            self.hour = (self.hour + diff * (1. - (-f64::from(dt) * 3.35).exp())).rem_euclid(24.);
            if diff.abs() < 0.0002 {
                self.hour = time.hour();
            }
        } else {
            self.hour = (self.hour + delta / HOUR).rem_euclid(24.);
        }
        self.forecast = (self.forecast + delta).rem_euclid(FRONT * FORECAST.len() as f64);
        let target = if let Some(w) = self.weather {
            w.profile()
        } else {
            let i = self.current_front();
            let t = (((self.forecast % FRONT) as f32 - 24.) / 12.).clamp(0., 1.);
            FORECAST[i].profile().lerp(
                FORECAST[(i + 1) % FORECAST.len()].profile(),
                t * t * (3. - 2. * t),
            )
        };
        self.sky = self.sky.lerp(target, 1. - (-3.15 * dt).exp());
        // The field dries or thaws more slowly than the sky clears.
        let settle = |v: f32, goal: f32| {
            let rate = if goal > v { 0.62 } else { 0.16 };
            v + (goal - v) * (1. - (-rate * dt * (speed as f32).sqrt()).exp())
        };
        self.wet = settle(self.wet, self.sky.y);
        self.snow = settle(self.snow, self.sky.w);
        let gust = 0.70 + 0.43 * self.sky.x + 0.85 * self.sky.y - 0.40 * self.sky.z;
        self.wind += dt * gust;
        self.drift += dt * gust * (speed as f32).sqrt();
    }
    pub fn sun(&self) -> Vec3 {
        let (s, c) = (((self.hour as f32) - 6.) * std::f32::consts::TAU / 24.).sin_cos();
        (vec3(-0.49, 0., 0.872) * c + vec3(-0.32, 0.93, -0.18) * s).normalize()
    }
    pub fn moon(&self) -> Vec3 {
        let (s, c) = (((self.hour as f32) - 6.) * std::f32::consts::TAU / 24.).sin_cos();
        vec3(0.53 + 0.52 * c, -0.37 * s, -0.88 - 0.07 * c).normalize()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn play(c: &mut Climate, seconds: u32) {
        for _ in 0..seconds * 120 {
            c.tick(crate::STEP)
        }
    }

    #[test]
    fn minute_selection_round_trips_and_wraps() {
        let mut sky = Climate {
            weather: Some(Snow),
            ..Climate::default()
        };
        for minute in 0..1440 {
            sky.set_minute(minute);
            sky.tick(crate::STEP);
            assert_eq!(sky.minutes(), minute);
        }
        sky.shift_minutes(5);
        assert_eq!(sky.minutes(), 4);
        sky.shift_minutes(-5);
        assert_eq!(sky.minutes(), 1439);
        sky.flow(true);
        play(&mut sky, 1);
        assert_eq!(sky.minutes(), 23);
        assert_eq!(sky.current(), Snow);
    }
    #[test]
    fn day_wraps_and_sun_crosses_horizon() {
        let mut c = Climate::default();
        let h = c.hour;
        play(&mut c, 720);
        assert!((c.hour - h).abs() < 0.001);
        assert!(Climate::preset(Clear, 12.).sun().y > 0.9);
        assert!(Climate::preset(Clear, 0.).sun().y < 0.);
        assert!(Climate::preset(Clear, 0.).moon().y > 0.);
    }

    #[test]
    fn fronts_and_controls_are_continuous() {
        let mut c = Climate::default();
        let mut seen = [false; 5];
        for _ in 0..288 * 120 {
            let old = c.sky;
            c.tick(crate::STEP);
            seen[c.current() as usize] = true;
            assert!((old - c.sky).abs().max_element() < 0.01);
            assert!(
                c.sky.is_finite() && (0.0..=1.).contains(&c.snow) && (0.0..=1.).contains(&c.wet)
            );
        }
        assert!(seen.into_iter().all(|v| v));
        c.change_weather();
        c.change_weather();
        play(&mut c, 10);
        assert_eq!(c.current(), Rain);
        assert!(c.wet > 0.97);
        c.change_weather();
        play(&mut c, 2);
        assert!(c.sky.y < 0.01 && c.wet > 0.5);
        c.change_hour();
        c.change_hour();
        c.change_hour();
        play(&mut c, 5);
        assert_eq!(c.minutes(), 22 * 60);
        c.toggle_speed();
        assert!(c.weather.is_none() && c.fixed.is_none());
        play(&mut c, 10);
        assert_eq!(c.minutes(), 2 * 60);
    }
}
