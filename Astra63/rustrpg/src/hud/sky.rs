//! Click regions and drawing share logical canvas coordinates, including on
//! narrow windows. All changes preview immediately on the actual 3D field.
use super::*;
use crate::climate::{Climate, Weather, Weather::*};

const FORECASTS: [Option<Weather>; 6] = [
    None,
    Some(Clear),
    Some(Cloudy),
    Some(Rain),
    Some(Mist),
    Some(Snow),
];
const HALF: f32 = 371.;
const TRACK: f32 = 174.;
const MODES: [(f32, SkyChoice); 3] = [
    (-20., SkyChoice::Hold),
    (89., SkyChoice::Flow(false)),
    (198., SkyChoice::Flow(true)),
];

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum SkyChoice {
    Forecast(Option<Weather>),
    Minute(u32),
    Hold,
    Flow(bool),
    Close,
}
impl SkyChoice {
    pub fn apply(self, sky: &mut Climate) {
        match self {
            Self::Forecast(w) => sky.weather = w,
            Self::Minute(m) => sky.set_minute(m),
            Self::Hold => sky.set_minute(sky.minutes()),
            Self::Flow(fast) => sky.flow(fast),
            Self::Close => {}
        }
    }
}

fn origin(canvas: Vec2) -> Vec2 {
    vec2(canvas.x * 0.5, canvas.y - 253.)
}
fn weather_x(i: usize) -> f32 {
    (i as f32 - 2.5) * 126.
}

impl Hud {
    pub fn sky_canvas(width: u32, height: u32) -> Vec2 {
        // Keep labels legible at 960x540 while leaving the upper field visible.
        let viewport = vec2(width as f32, height as f32);
        let height = (viewport.y / 0.90).clamp(702., 900.);
        viewport * (height / viewport.y).max(1030. / viewport.x)
    }
    pub fn sky_at(cursor: Vec2, width: u32, height: u32, dragging: bool) -> Option<SkyChoice> {
        if width == 0 || height == 0 {
            return None;
        }
        let canvas = Self::sky_canvas(width, height);
        let q = cursor / vec2(width as f32, height as f32) * canvas - origin(canvas);
        let contains =
            |x: f32, y: f32, hw: f32, hh: f32| (q.x - x).abs() <= hw && (q.y - y).abs() <= hh;
        if dragging || contains(0., TRACK, HALF + 10., 18.) {
            let m = (((q.x / HALF + 1.) * 720.).round() as u32).min(1439);
            return Some(SkyChoice::Minute(m));
        }
        if contains(316., 32., 55., 17.) {
            return Some(SkyChoice::Close);
        }
        for (i, choice) in FORECASTS.into_iter().enumerate() {
            if contains(weather_x(i), 82., 56., 20.) {
                return Some(SkyChoice::Forecast(choice));
            }
        }
        MODES
            .iter()
            .find_map(|&(x, choice)| contains(x, 133., 49., 16.).then_some(choice))
    }

    pub(super) fn weather_icon(&mut self, kind: Weather, day: bool, p: Vec2) {
        match kind {
            Clear if day => {
                self.circle(p, 7.5, GOLD, 1.);
                for i in 0..8 {
                    let a = i as f32 * TAU / 8.;
                    let v = vec2(a.cos(), a.sin());
                    self.line(p + v * 10., p + v * 14., 2., GOLD, 1.);
                }
            }
            Clear => {
                let crescent = |a: f32| p + vec2(11. * a.cos(), 11. * a.sin());
                for i in 0..24 {
                    let t = i as f32 / 24.;
                    let arc = |a: f32| crescent(0.19 + a * 4.71);
                    self.tri(p + vec2(-3., 4.), arc(t), arc(t + 1. / 24.), SNOW, 1.);
                }
                self.diamond(p + vec2(8., -8.), 3.6, SKY, 1.);
            }
            Mist => {
                for (x, y, w) in [(0., -7., 21.), (-3., 0., 26.), (2., 7., 20.)] {
                    self.pill(p + vec2(x, y), w, 2.6, SKY, 1.);
                }
            }
            kind => {
                let p = if kind == Cloudy {
                    p + Vec2::Y * 3.
                } else {
                    p - Vec2::Y * 2.
                };
                self.pill(p, 30., 12., SNOW, 1.);
                self.circle(p - vec2(1., 4.), 8., SNOW, 1.);
                for x in [-8., 0., 8.] {
                    let d = p + vec2(x, 11.);
                    if kind == Rain {
                        self.line(d + vec2(1., -2.), d + vec2(-1., 3.), 2., SKY, 1.)
                    }
                    if kind == Snow {
                        self.diamond(d, 2.7, SNOW, 1.)
                    }
                }
            }
        }
    }

    pub(super) fn sky_panel(&mut self, g: &Game, size: Vec2) {
        let t = self.language.strings();
        let sky = &g.climate;
        let origin = origin(size);
        let place = |x: f32, y: f32| origin + vec2(x, y);
        let minute = sky.minutes();
        let day = (360..1080).contains(&minute);
        let gap = origin.x - 403.;
        self.rect(gap, origin.y, 806., 226., 0x0c243c, 0.947);
        for y in [0., 226.] {
            self.line(place(-403., y), place(403., y), 1.6, GOLD, 0.73);
            self.diamond(place(0., y), 4.9, GOLD, 1.);
        }
        self.weather_icon(sky.current(), day, place(-354., 32.));
        self.text(
            t.sky_title,
            origin.x - 323.,
            origin.y + 31.,
            22.,
            SNOW,
            0.,
            false,
            1.,
        );
        self.text(
            t.paused,
            origin.x - 175.,
            origin.y + 32.,
            15.,
            0xa2c3d8,
            0.,
            false,
            1.,
        );
        self.label(t.adjust, origin.x + 93., origin.y + 31., 15., 0xa4cada);
        if self.sky_hover == Some(SkyChoice::Close) {
            self.pill(place(316., 32.), 114., 37., GOLD, 1.);
        }
        self.pill(place(316., 32.), 110., 33., 0x2c5470, 1.);
        self.label(t.close, origin.x + 316., origin.y + 31., 16., SNOW);
        for (i, weather) in FORECASTS.into_iter().enumerate() {
            let active = sky.weather == weather;
            let hovered = self.sky_hover == Some(SkyChoice::Forecast(weather));
            let pos = place(weather_x(i), 82.);
            self.pill(
                pos,
                112.,
                40.,
                if hovered {
                    GOLD
                } else if active {
                    SKY
                } else {
                    0x47657d
                },
                if active { 1. } else { 0.78 },
            );
            self.pill(pos, 108., 36., if active { 0x146285 } else { 0x203e55 }, 1.);
            if let Some(w) = weather {
                self.weather_icon(w, day, pos - Vec2::X * 30.);
                self.label(t.weather_name(w), pos.x + 17., pos.y - 1., 16., SNOW);
            } else {
                self.label(
                    t.forecast,
                    pos.x,
                    pos.y - 1.,
                    16.,
                    if active { SKY } else { SNOW },
                );
            }
        }
        self.text(
            &format!("{:02}:{:02}", minute / 60, minute % 60),
            origin.x - HALF,
            origin.y + 132.,
            27.,
            GOLD,
            0.,
            true,
            1.,
        );
        self.text(
            t.minutes,
            origin.x - 281.,
            origin.y + 132.,
            15.,
            0xa4cada,
            0.,
            false,
            1.,
        );
        for ((x, choice), name) in MODES.into_iter().zip([t.fixed, t.auto, t.fast]) {
            let active = match choice {
                SkyChoice::Hold => sky.fixed.is_some(),
                SkyChoice::Flow(fast) => sky.fixed.is_none() && sky.fast == fast,
                _ => false,
            };
            let pos = place(x, 133.);
            if self.sky_hover == Some(choice) {
                self.pill(pos, 102., 36., GOLD, 1.);
            }
            self.pill(pos, 98., 32., if active { 0x19749b } else { 0x25445b }, 1.);
            self.label(
                name,
                pos.x,
                pos.y - 1.,
                16.,
                if active { SNOW } else { 0xbdd8ed },
            );
            if active {
                self.diamond(pos - Vec2::X * 34., 3.2, GOLD, 1.);
            }
        }
        let preview = match self.sky_hover {
            Some(SkyChoice::Minute(m)) => Some(m),
            _ => None,
        };
        if let Some(m) = preview {
            self.label(
                &format!("{:02}:{:02}", m / 60, m % 60),
                origin.x + 312.,
                origin.y + 132.,
                18.,
                GOLD,
            );
        } else {
            self.text(
                t.drag,
                origin.x + HALF,
                origin.y + 132.,
                14.,
                0xa4cada,
                1.,
                false,
                1.,
            );
        }
        let gradient = [
            (0., 0x425586),
            (4., 0x7577b4),
            (6., 0xf9a089),
            (8., 0xfce39e),
            (12., 0x75ddff),
            (16., 0x67b3e8),
            (18., 0xfb9754),
            (20., 0x8c6ca0),
            (24., 0x425586),
        ];
        let x_at = |h: f32| HALF * (h / 12. - 1.);
        for pair in gradient.windows(2) {
            let [a, b] = [pair[0], pair[1]];
            let corner =
                |(hour, c): (f32, u32), dy| pixel(place(x_at(hour), TRACK + dy), color(c, 1.));
            quad(
                &mut self.ink,
                corner(a, -5.),
                corner(b, -5.),
                corner(b, 5.),
                corner(a, 5.),
            );
        }
        for hour in 0..=24 {
            let x = x_at(hour as f32);
            if hour % 3 == 0 {
                self.line(place(x, TRACK + 6.), place(x, TRACK + 12.), 1., SNOW, 0.73);
                self.text(
                    &format!("{hour:02}"),
                    origin.x + x,
                    origin.y + 201.,
                    16.,
                    SNOW,
                    0.5,
                    true,
                    1.,
                );
            } else {
                self.line(place(x, TRACK + 5.), place(x, TRACK + 8.), 1., SKY, 0.54);
            }
        }
        if let Some(m) = preview {
            let mark = place(x_at(m as f32 / 60.), TRACK);
            self.diamond(mark, 9., INK, 1.);
            self.diamond(mark, 7., GOLD, 1.);
        }
        let thumb = place(x_at(minute as f32 / 60.), TRACK);
        self.diamond(thumb, 14., INK, 1.);
        self.diamond(thumb, 11.5, SNOW, 1.);
        self.diamond(thumb, 7.5, 0x1989c4, 1.);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn sky_panel_coordinates_track_aspect_and_drag_limits() {
        for (w, h) in [(960, 540), (1280, 960), (2560, 1080), (920, 1190)] {
            let screen = vec2(w as f32, h as f32);
            let size = Hud::sky_canvas(w, h);
            let at =
                |x, y, drag| Hud::sky_at((origin(size) + vec2(x, y)) * screen / size, w, h, drag);
            for (i, kind) in FORECASTS.into_iter().enumerate() {
                assert_eq!(
                    at(weather_x(i), 82., false),
                    Some(SkyChoice::Forecast(kind))
                );
            }
            assert_eq!(at(0., TRACK, false), Some(SkyChoice::Minute(720)));
            assert_eq!(at(-500., 20., true), Some(SkyChoice::Minute(0)));
            assert_eq!(at(500., 35., true), Some(SkyChoice::Minute(1439)));
            assert_eq!(at(0., -100., false), None);
            assert_eq!(at(316., 32., false), Some(SkyChoice::Close));
        }
    }
}
