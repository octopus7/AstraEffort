//! One catalogue for live projection, command-line capture and gallery stills.
use crate::{
    camera::{self, Camera},
    people::{Avatar, Village},
};
mod apple;

#[derive(Clone, Copy)]
pub enum Cast<'a> {
    Residents,
    Landscape,
    Orchard,
    Playing(&'a Avatar),
}

#[derive(Clone, Copy)]
pub struct Shot<'a> {
    pub camera: Camera,
    pub time: f32,
    pub cast: Cast<'a>,
}
impl Shot<'_> {
    pub fn village(camera: Camera, time: f32) -> Self {
        Self {
            camera,
            time,
            cast: Cast::Residents,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Reel {
    Tour,
    Morning,
    Details,
    Apple,
    Village,
    Swallow,
}

pub const REELS: [Reel; 6] = [
    Reel::Tour,
    Reel::Morning,
    Reel::Details,
    Reel::Apple,
    Reel::Village,
    Reel::Swallow,
];

impl Reel {
    pub fn slug(self) -> &'static str {
        match self {
            Self::Tour => "tour",
            Self::Morning => "morning",
            Self::Details => "details",
            Self::Apple => "apple",
            Self::Village => "village-cut",
            Self::Swallow => "swallow-cut",
        }
    }
    pub fn find(slug: &str) -> Option<Self> {
        REELS.into_iter().find(|r| r.slug() == slug)
    }
    pub fn title(self) -> &'static str {
        match self {
            Self::Tour => "Where the Rill Bends",
            Self::Morning => "Morning Rounds",
            Self::Details => "Motion Studies",
            Self::Apple => "Original Cut",
            Self::Village => "Village Cut",
            Self::Swallow => "Swallow Cut",
        }
    }
    pub fn series(self) -> &'static str {
        match self {
            Self::Tour => "Village tour",
            Self::Morning => "The residents",
            Self::Details => "Nature study",
            _ => "One Little Apple",
        }
    }
    pub fn shot_index(self, value: &str) -> usize {
        match value.parse::<usize>() {
            Ok(i) if (1..self.cuts().len()).contains(&i) => i - 1,
            _ => {
                eprintln!(
                    "Choose a shot from 1 to {} for {}",
                    self.cuts().len() - 1,
                    self.title()
                );
                std::process::exit(2)
            }
        }
    }
    pub fn index(self) -> usize {
        REELS.iter().position(|&r| r == self).unwrap()
    }
    pub fn shot_names(self) -> &'static [&'static str] {
        match self {
            Self::Tour => &[
                "Along the brook",
                "The cascades",
                "Over the bridge",
                "Oak on the bank",
                "The balcony house",
                "The village well",
                "A view from above",
            ],
            Self::Morning => &[
                "Chimney smoke",
                "At the well",
                "The first splash",
                "Water carrier",
                "Two swallows",
                "Crossing the brook",
                "Wash day",
                "The herbalist",
                "Dust and stone",
                "The farmer",
                "A mirrored step",
                "Back to the well",
                "Morning overhead",
            ],
            Self::Details => &[
                "Flowing water",
                "Roots and shallows",
                "Falling water",
                "Wind in the leaves",
            ],
            Self::Apple => &[
                "Over the rooftops",
                "The apple crate",
                "A curious swallow",
                "Down the lane",
                "First contact",
                "Ripples in the sky",
                "At the water’s edge",
                "Above the village",
            ],
            Self::Village => &[
                "Through the treetops",
                "The cascades",
                "Across the bridge",
                "Around the well",
                "Swallow in flight",
                "The apple crate",
                "A little nudge",
                "Over the edge",
                "The splash",
                "A closer look",
                "Laundry in the breeze",
                "Beneath the oak",
                "Chimney smoke",
                "Back to the rooftops",
            ],
            Self::Swallow => &[
                "By the brook",
                "The village well",
                "Over the rooftops",
                "The apple crate",
                "A curious swallow",
                "A rolling apple",
                "The splash",
                "Following the apple",
                "Reflections",
                "The village from above",
            ],
        }
    }
    pub fn duration(self) -> u32 {
        match self {
            Self::Tour | Self::Morning => camera::DURATION as u32,
            Self::Details => 12,
            _ => 20,
        }
    }
    pub fn fps(self) -> u32 {
        if self == Self::Details { 24 } else { 60 }
    }
    pub fn cuts(self) -> &'static [f32] {
        const VILLAGE: [f32; apple::BEATS.len()] = {
            let mut result = [0.; apple::BEATS.len()];
            let mut i = 0;
            while i < result.len() {
                result[i] = apple::BEATS[i] as f32 / 60.;
                i += 1;
            }
            result
        };
        match self {
            Self::Tour => &camera::SHOTS,
            Self::Morning => &crate::morning::CUTS,
            Self::Details => &[0., 3., 6., 9., 12.],
            Self::Apple => &apple::ORIGINAL,
            Self::Swallow => &apple::SWALLOW,
            Self::Village => &VILLAGE,
        }
    }
    pub fn seek(self, t: f32, next: bool) -> f32 {
        let cuts = self.cuts();
        let count = cuts.len() - 1;
        let i = cuts[1..].partition_point(|&x| x <= t).min(count - 1);
        cuts[if next {
            (i + 1) % count
        } else {
            (i + count - 1) % count
        }]
    }
    pub fn audio_file(self) -> Option<&'static str> {
        match self {
            Self::Tour | Self::Morning => Some("assets/audio/film.wav"),
            Self::Details => None,
            Self::Apple => Some("assets/audio/apple.wav"),
            Self::Village => Some("assets/audio/village-cut.wav"),
            Self::Swallow => Some("assets/audio/swallow-cut.wav"),
        }
    }
    pub fn soundtrack(self) -> Option<&'static [u8]> {
        match self {
            Self::Tour | Self::Morning => Some(include_bytes!("../assets/audio/film.wav")),
            Self::Details => None,
            Self::Apple => Some(include_bytes!("../assets/audio/apple.wav")),
            Self::Village => Some(include_bytes!("../assets/audio/village-cut.wav")),
            Self::Swallow => Some(include_bytes!("../assets/audio/swallow-cut.wav")),
        }
    }
    pub fn shot(self, village: &Village, t: f32) -> Shot<'static> {
        let t = t.clamp(0., self.duration() as f32);
        let (camera, time, cast) = match self {
            Self::Tour => (camera::film(t), t, Cast::Landscape),
            Self::Morning => {
                let (c, s) = crate::morning::shot(village, t);
                (c, s, Cast::Residents)
            }
            Self::Details => (
                camera::preset([8, 16, 7, 17][((t / 3.) as usize).min(3)]),
                t % 3.,
                Cast::Landscape,
            ),
            version => {
                let (c, s) = match version {
                    Self::Apple => apple::original(t),
                    Self::Village => apple::village(t),
                    Self::Swallow => apple::swallow(t),
                    _ => unreachable!(),
                };
                (c, s, Cast::Orchard)
            }
        };
        Shot { camera, time, cast }
    }
}
