//! A frame-indexed tour. An exhibit name is stable across catalog reordering.
//! Time, action and camera are sampled independently of the encoder's speed.
use crate::{
    catalog::{Catalog, PAGE},
    gallery::Gallery,
    lighting::Light::{self, *},
    overlay::Title,
};

pub(crate) const SECONDS: u32 = 3;

#[derive(Clone, Copy)]
enum Motion {
    Rest,
    Operate,
    Unfold,
    Cycle,
}

#[derive(Clone, Copy)]
pub(crate) struct Shot {
    pub(crate) name: &'static str,
    light: Light,
    yaw: [f32; 2],
    pitch: f32,
    magnify: f32,
    pub(crate) drift: Option<f32>,
    motion: Motion,
    start: f32,
}

const fn shot(name: &'static str, light: Light, yaw: [f32; 2], pitch: f32, magnify: f32) -> Shot {
    Shot {
        name,
        light,
        yaw,
        pitch,
        magnify,
        drift: None,
        motion: Motion::Rest,
        start: 1.5,
    }
}

impl Shot {
    const fn act(mut self, motion: Motion) -> Self {
        self.motion = motion;
        self
    }
    const fn start(mut self, start: f32) -> Self {
        self.start = start;
        self
    }
}

use Motion::*;

pub(crate) const SHOTS: [Shot; 20] = [
    shot("River oak", Daylight, [-14., 14.], 0., 1.05),
    shot("Poppy field", Daylight, [12., -14.], 4., 1.03),
    shot("Field poppy", Daylight, [-19., 21.], 3., 1.16),
    shot("Tea terraces", Daylight, [14., -13.], 3., 1.07),
    shot("Rice paddies", Overcast, [17., -12.], 10., 1.04),
    shot("Mill wheel", Overcast, [-22., 8.], 0., 1.04),
    shot("Water lilies", Overcast, [20., -14.], 17., 1.04).act(Unfold),
    shot("Rose vase", Daylight, [-20., 21.], 2., 1.02).act(Unfold),
    shot("Tower mill", Daylight, [9., -24.], -3., 1.08),
    shot("Orchard apple", Daylight, [18., -14.], 5., 1.04).act(Operate),
    shot("Lever espresso", Daylight, [7., -20.], -2., 1.05).act(Cycle),
    shot("Market bicycle", Daylight, [-7., -46.], 1., 1.05).act(Operate),
    shot("Instant camera", Daylight, [-18., 12.], 4., 1.1).act(Cycle),
    shot("Coastal sloop", Sunset, [-25., 15.], 0., 1.04).act(Operate),
    shot("Treasure chest", Sunset, [12., -18.], 2., 1.03).act(Operate),
    shot("Hourglass", Sunset, [-10., 18.], 0., 1.02).start(15.34),
    shot("Clockwork orrery", Moonlight, [18., -15.], 3., 1.04),
    shot("Arcade cabinet", Moonlight, [7., -26.], -1., 1.05),
    shot("Bell buoy", Moonlight, [-17., 23.], 2., 1.04),
    shot("Lighthouse", Moonlight, [12., -19.], -2., 1.03),
];

/// The second route shares the duration and edit points of the first.
/// The array sizes keep the music bars and the film in sync at compile time.
const ENCORE: [Shot; SHOTS.len()] = [
    shot("Cherry blossom", Daylight, [-14., 17.], -1., 1.062).start(3.28),
    shot("Poppy field", Daylight, [-16., 10.], 3., 1.076),
    shot("Tea terraces", Daylight, [18., -11.], 4., 1.066),
    shot("Weeping willow", Daylight, [-18., 12.], 2., 1.064),
    shot("Banana plant", Daylight, [16., -11.], 2., 1.066).act(Unfold),
    shot("Coconut palm", Daylight, [-16., 18.], 3., 1.05),
    shot("Silver birch", Daylight, [18., -12.], 1., 1.07).act(Unfold),
    shot("Forklift", Overcast, [-19., 17.], 4., 1.065).act(Operate),
    shot("Postal scooter", Overcast, [25., -14.], 6., 1.068).act(Operate),
    shot("Double decker", Daylight, [16., -11.], 0., 1.04).act(Operate),
    shot("Cable car", Daylight, [16., -18.], 0., 1.065).act(Operate),
    shot("Coastal camper", Daylight, [-21., 12.], 2., 1.057).act(Operate),
    shot("Steam engine", Sunset, [16., -18.], -3., 1.067).start(0.79),
    shot("Hot air balloon", Sunset, [21., -19.], 1., 1.034).act(Unfold),
    shot("Ticket booth", Sunset, [12., -21.], -1., 1.032).act(Operate),
    shot("Big top", Sunset, [-14., 16.], -2., 1.059).act(Operate),
    shot("Prize wheel", Sunset, [-14., 8.], -1., 1.045).act(Cycle),
    shot("Claw machine", Moonlight, [7., -18.], 0., 1.05).act(Cycle),
    shot("Swing ride", Moonlight, [-14., 16.], 1., 1.034),
    shot("Ferris wheel", Moonlight, [17., -16.], -1., 1.024),
];

// Each detail uses the very same planted bed as the wide shot. Drift is
// the horizontal travel in screen widths. Its sign alternates with the cut.
const fn detail(
    name: &'static str,
    light: Light,
    yaw: [f32; 2],
    pitch: f32,
    zoom: f32,
    drift: f32,
) -> Shot {
    let mut s = shot(name, light, yaw, pitch, zoom);
    s.drift = Some(drift);
    s.start = 4.5;
    s
}

const FIELDS: [Shot; SHOTS.len()] = [
    shot("Poppy field", Daylight, [-19., 7.], 3., 1.06),
    detail("Poppy field", Daylight, [7., 11.], 13., 5.73, -0.168),
    shot("Field poppy", Daylight, [-13., 18.], 2., 1.108),
    shot("Tea terraces", Daylight, [16., -10.], 11., 1.076),
    detail("Tea terraces", Daylight, [-10., -15.], 18., 5.39, 0.161),
    shot("Tea blossom", Daylight, [-18., 12.], 3., 1.056),
    shot("Canola field", Daylight, [-17., 14.], 1., 1.045),
    detail("Canola field", Daylight, [14., 18.], 7., 5.73, -0.184),
    shot("Sunflowers", Daylight, [11., -14.], 1., 1.041),
    detail("Sunflowers", Daylight, [-14., -9.], 9., 6.639, 0.117),
    shot("Sunflower", Daylight, [13., -14.], 1., 1.048),
    shot("Lavender rows", Overcast, [16., -13.], 11., 1.068),
    detail("Lavender rows", Overcast, [-13., -17.], 15., 5.17, 0.137),
    shot("Green barley", Daylight, [-18., 14.], -5., 1.04),
    detail("Green barley", Daylight, [14., 19.], 6., 5.51, -0.156),
    shot("Golden wheat", Sunset, [15., -14.], 1., 1.04),
    detail("Golden wheat", Sunset, [-14., -18.], 7., 5.91, 0.146),
    shot("Wheat ear", Sunset, [17., -14.], 5., 1.05),
    detail("Buckwheat field", Moonlight, [15., 11.], 17., 5.61, 0.136),
    shot("Buckwheat field", Moonlight, [11., -14.], 8., 1.056),
];

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub(crate) enum Program {
    #[default]
    Classic,
    Encore,
    Fields,
}
impl Program {
    pub fn shots(self) -> &'static [Shot; SHOTS.len()] {
        match self {
            Self::Classic => &SHOTS,
            Self::Encore => &ENCORE,
            Self::Fields => &FIELDS,
        }
    }
}

impl Shot {
    pub(crate) fn location(self, c: &Catalog) -> Result<(usize, usize), String> {
        let id = c
            .models
            .iter()
            .position(|m| m.name == self.name)
            .ok_or_else(|| format!("Missing film exhibit {}", self.name))?;
        Ok(c.location(id))
    }
}

pub(crate) struct Tour {
    pub paused: bool,
    pub program: Program,
    seconds: f32,
    clean: bool,
    exhibits: usize,
    entries: Vec<(usize, usize)>,
}

impl Tour {
    pub(crate) fn new(c: &Catalog, clean: bool, program: Program) -> Result<Self, String> {
        let entries = program
            .shots()
            .iter()
            .map(|s| s.location(c))
            .collect::<Result<_, _>>()?;
        Ok(Self {
            paused: false,
            program,
            seconds: 0.,
            clean,
            entries,
            exhibits: c.models.len(),
        })
    }

    pub(crate) fn sample(&self, i: usize, seconds: f32, width: u32) -> Gallery {
        let shot = self.program.shots()[i];
        let (tab, index) = self.entries[i];
        let t = seconds / SECONDS as f32;
        // Keep some angular velocity through a cut, with a gentle ease
        // near the ends of the camera path.
        let t = 0.6 * t + 0.4 * t * t * (3. - 2. * t);
        let [a, b] = shot.yaw;
        let motion = match shot.motion {
            Rest => 0.,
            Operate => ((seconds - 0.64) / 1.37).clamp(0., 1.),
            Unfold => 1. - ((seconds - 0.25) / 2.14).clamp(0., 1.),
            Cycle => ((seconds - 0.12) / 2.58).clamp(0., 1.),
        };
        let pan = match shot.drift {
            Some(travel) => travel * (t - 0.5),
            None if self.clean => 0.,
            None => 0.152,
        } * width as f32;
        Gallery {
            tab,
            page: index / PAGE,
            focus: Some(index),
            pose: motion,
            time: shot.start + seconds,
            light: shot.light,
            spinning: true,
            hidden: true,
            title: Some(Title {
                clean: self.clean || shot.drift.is_some(),
                program: self.program,
                playing: None,
                index: i,
                shots: SHOTS.len(),
                exhibits: self.exhibits,
            }),
            yaw: (a + (b - a) * t).to_radians(),
            pitch: shot.pitch.to_radians(),
            zoom: shot.magnify * (0.946 + 0.054 * t),
            pan: egui::vec2(pan, 0.),
            ..Gallery::new()
        }
    }
}

impl Tour {
    const DURATION: f32 = (SECONDS as usize * SHOTS.len()) as f32;
    pub fn advance(&mut self, dt: f32) {
        if !self.paused {
            self.seconds = (self.seconds + dt).rem_euclid(Self::DURATION);
        }
    }
    pub fn step(&mut self, dir: i32) {
        let span = SECONDS as f32;
        let shot = (self.seconds / span).floor() + dir as f32;
        let phase = if self.paused { self.seconds % span } else { 0. };
        self.seconds = (shot * span + phase).rem_euclid(Self::DURATION);
    }
    fn current(&self) -> (usize, f32) {
        let span = SECONDS as f32;
        (
            (self.seconds / span) as usize % SHOTS.len(),
            self.seconds % span,
        )
    }
    pub fn frame(&self, width: u32) -> Gallery {
        let (i, time) = self.current();
        let mut frame = self.sample(i, time, width);
        if let Some(title) = &mut frame.title {
            title.playing = Some(!self.paused);
        }
        frame
    }
    /// Return to the real object, keeping the light, moment, angle and
    /// direction of any one-shot mechanical action.
    pub fn inspect(&self, c: &Catalog) -> Gallery {
        let (i, time) = self.current();
        let mut g = self.sample(i, time, 0);
        let id = c.groups[g.tab][g.focus.unwrap()];
        g.cycle_seconds = c.models[id].cycle_seconds;
        g.opened = matches!(self.program.shots()[i].motion, Operate | Cycle) && g.pose > 0.;
        g.title = None;
        g.hidden = false;
        g.spinning = false;
        g.zoom = 1.;
        g.paused = self.paused;
        g
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use winit::keyboard::KeyCode as Key;
    #[test]
    fn fields_cut_from_the_same_bed_and_reopen_at_inspection_scale() {
        let c = Catalog::new();
        let mut g = Gallery::new();
        g.key(&c, Key::KeyG);
        let tour = g.tour.as_ref().unwrap();
        assert_eq!(tour.program, Program::Fields);
        let mut fields = std::collections::HashSet::new();
        for (i, s) in FIELDS.iter().enumerate() {
            let f = tour.sample(i, 1.5, 1920);
            assert_eq!(f.tab, crate::gallery::CROP_TAB);
            assert_eq!(f.title.unwrap().clean, s.drift.is_some());
            if s.drift.is_some() {
                assert!(fields.insert(f.focus.unwrap()));
                assert!(FIELDS.iter().any(|w| w.name == s.name && w.drift.is_none()));
                assert!(f.zoom > 4.);
            }
        }
        assert_eq!(fields.len(), 8);
        g.key(&c, Key::ArrowRight);
        g.key(&c, Key::Space);
        g.key(&c, Key::Enter);
        assert_eq!(g.focus, Some(0));
        assert!(g.paused && g.pan == egui::Vec2::ZERO && g.zoom == 1.);
    }
    #[test]
    fn encore_visits_its_own_models_and_retains_actions_on_inspect() {
        let c = Catalog::new();
        let mut g = Gallery::new();
        g.key(&c, Key::KeyE);
        let mut seen = std::collections::HashSet::new();
        for (i, shot) in ENCORE.iter().enumerate() {
            let tour = g.tour.as_ref().unwrap();
            let frame = tour.frame(1440);
            let title = frame.title.unwrap();
            assert_eq!(title.program, Program::Encore);
            assert_eq!(title.index, i);
            let id = c.groups[frame.tab][frame.focus.unwrap()];
            assert_eq!(c.models[id].name, shot.name);
            assert!(seen.insert(id));
            if !matches!(shot.motion, Rest) {
                assert!(c.models[id].interaction.is_some());
            }
            g.advance(SECONDS as f32);
        }
        assert_eq!(g.tour.as_ref().unwrap().current(), (0, 0.));
        g.key(&c, Key::KeyD);
        assert_eq!(g.tour.as_ref().unwrap().program, Program::Classic);
        g.key(&c, Key::KeyE);
        let ride = ENCORE.iter().position(|s| s.name == "Prize wheel").unwrap();
        g.advance(ride as f32 * SECONDS as f32 + 1.5);
        g.key(&c, Key::Enter);
        assert!(g.tour.is_none() && g.opened && g.cycle_seconds.is_some());
        assert_eq!(
            c.models[c.groups[g.tab][g.focus.unwrap()]].name,
            "Prize wheel"
        );
        assert!((0.45..0.6).contains(&g.pose));
        g.key(&c, Key::KeyE);
        g.key(&c, Key::KeyE);
        assert!(g.tour.is_none());
    }
    #[test]
    fn tour_runs_once_around_then_returns_to_the_same_inspection() {
        let c = Catalog::new();
        let mut g = Gallery::new();
        g.yaw = 0.44;
        g.time = 9.6;
        g.paused = true;
        assert!(!g.key(&c, Key::KeyD));
        assert!(g.needs_frame());
        for (i, shot) in SHOTS.iter().enumerate() {
            let p = g.tour.as_ref().unwrap().frame(1440);
            assert_eq!(p.title.unwrap().index, i);
            assert_eq!(c.models[c.groups[p.tab][p.focus.unwrap()]].name, shot.name);
            g.advance(SECONDS as f32);
        }
        assert_eq!(g.tour.as_ref().unwrap().current(), (0, 0.));
        g.key(&c, Key::ArrowLeft);
        g.advance(0.375);
        g.key(&c, Key::Space);
        assert!(!g.needs_frame());
        g.advance(2.);
        assert_eq!(g.tour.as_ref().unwrap().current(), (SHOTS.len() - 1, 0.375));
        g.key(&c, Key::ArrowRight);
        assert_eq!(g.tour.as_ref().unwrap().current(), (0, 0.375));
        assert!(!g.key(&c, Key::Escape));
        assert!(g.tour.is_none() && g.paused && g.yaw == 0.44 && g.time == 9.6);
        g.key(&c, Key::KeyD);
        let camera = SHOTS
            .iter()
            .position(|s| s.name == "Instant camera")
            .unwrap();
        g.advance(camera as f32 * SECONDS as f32 + 1.5);
        let frame = g.tour.as_ref().unwrap().frame(1440);
        g.key(&c, Key::Enter);
        assert_eq!(
            (g.tab, g.focus, g.time, g.pose),
            (frame.tab, frame.focus, frame.time, frame.pose)
        );
        assert!(g.tour.is_none() && g.title.is_none() && !g.hidden && !g.spinning);
        assert!(g.opened && g.cycle_seconds.is_some());
        g.advance(4.);
        assert_eq!(g.pose, 1.);
    }
}
