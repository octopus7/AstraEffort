//! Eight cultivated species at three scales. Each page keeps the same order.
//! Large plantings share a handful of detailed, deterministically varied meshes.
use crate::{
    catalog::Model,
    instances::{Batch, Placement},
    mesh::*,
};
use glam::*;
use std::f32::consts::{PI, TAU};

mod bloom;
mod botany;
mod grain;
mod lavender;
mod poppy;
mod soil;
mod sunflower;
mod tea;

pub(crate) use botany::Leaf;
use botany::*;
pub(crate) use soil::Plot;
const X: Vec3 = Vec3::X;
const Y: Vec3 = Vec3::Y;
const Z: Vec3 = Vec3::Z;

#[derive(Clone, Copy, PartialEq)]
enum Detail {
    Field,
    Stand,
    Study,
}

impl Detail {
    fn pick(self, field: usize, stand: usize, study: usize) -> usize {
        [field, stand, study][self as usize]
    }
}

struct Bend {
    height: f32,
    amount: f32,
}

#[derive(Clone, Copy, PartialEq)]
enum Crop {
    Poppy,
    Tea,
    Wheat,
    Lavender,
    Sunflower,
    Barley,
    Canola,
    Buckwheat,
}

const CROPS: [Crop; 8] = [
    Crop::Poppy,
    Crop::Tea,
    Crop::Wheat,
    Crop::Lavender,
    Crop::Sunflower,
    Crop::Barley,
    Crop::Canola,
    Crop::Buckwheat,
];

fn place(batch: &mut Batch, root: Vec3, rotation: Quat, scale: f32, tint: Vec3, rng: &mut Rng) {
    batch.copies.push(Placement {
        origin_scale: root.extend(scale),
        rotation,
        tint: tint.extend(rng.unit() * TAU),
    });
}

impl Crop {
    fn name(self, detail: Detail) -> &'static str {
        let names = match self {
            Self::Poppy => ["Poppy field", "Poppy patch", "Field poppy"],
            Self::Tea => ["Tea terraces", "Tea bush", "Tea blossom"],
            Self::Wheat => ["Golden wheat", "Wheat stand", "Wheat ear"],
            Self::Lavender => ["Lavender rows", "Lavender bush", "Lavender spike"],
            Self::Sunflower => ["Sunflowers", "Sunflower stand", "Sunflower"],
            Self::Barley => ["Green barley", "Barley stand", "Barley ear"],
            Self::Canola => ["Canola field", "Canola patch", "Canola flower"],
            Self::Buckwheat => ["Buckwheat field", "Buckwheat patch", "Buckwheat"],
        };
        names[detail as usize]
    }

    fn prototype(self, detail: Detail, variant: usize) -> Batch {
        let mut m = Mesh::default();
        let seed = 419_318 + 3_617 * variant as u32 + 26_771 * self as u32;
        let mut rng = Rng::new(seed);
        let bend = match self {
            Self::Poppy => poppy::plant(&mut m, &mut rng, detail, variant),
            Self::Tea => tea::plant(&mut m, &mut rng, detail, variant),
            Self::Wheat | Self::Barley => {
                grain::plant(&mut m, &mut rng, detail, variant, self == Self::Barley)
            }
            Self::Lavender => lavender::plant(&mut m, &mut rng, detail, variant),
            Self::Sunflower => sunflower::plant(&mut m, &mut rng, detail, variant),
            Self::Canola | Self::Buckwheat => {
                bloom::plant(&mut m, &mut rng, detail, variant, self == Self::Buckwheat)
            }
        };
        for p in &mut m.vertices {
            p.motion = [-6., bend.height, bend.amount, 0.];
        }
        Batch {
            mesh: m,
            copies: Vec::new(),
        }
    }

    fn plant_grid(self, plot: &Plot, batches: &mut [Batch], rng: &mut Rng) {
        let variation = match self {
            Self::Lavender => 0.15,
            Self::Sunflower => 0.27,
            _ => 0.46,
        };
        for row in 0..plot.rows {
            for col in 0..plot.cols {
                let u =
                    (col as f32 + 0.5 + rng.range(-variation, variation)) / plot.cols as f32 - 0.5;
                let v =
                    (row as f32 + 0.5 + rng.range(-variation, variation)) / plot.rows as f32 - 0.5;
                let root = plot.site(u * 0.956, v * 0.956);
                let tint =
                    0.92 + 0.12 * (root.x * 2.76 + root.z * 3.22).cos() + rng.range(-0.088, 0.081);
                let color = vec3(tint, rng.range(0.913, 1.06), rng.range(0.826, 1.087));
                let yaw = if self == Self::Sunflower {
                    rng.range(-0.47, 0.45)
                } else {
                    rng.unit() * TAU
                };
                let scale = rng.range(0.83, 1.15) * (1. + 0.055 * (u * 12.7 + v * 12.2).sin());
                let angle =
                    Quat::from_rotation_y(yaw) * Quat::from_rotation_x(rng.range(-0.09, 0.107));
                let id = (rng.unit() * batches.len() as f32) as usize;
                place(&mut batches[id], root - Y * 0.017, angle, scale, color, rng);
            }
        }
    }

    fn model(self, detail: Detail) -> Model {
        let mut rng = Rng::new(53_984 + self as u32 * 43_734);
        let mut batches = (0..detail.pick(8, 6, 1))
            .map(|k| self.prototype(detail, k))
            .collect::<Vec<_>>();
        let (base, yaw, pitch) = match detail {
            Detail::Field => {
                let plot = Plot::field(self);
                let mut m = plot.soil(&mut rng);
                if self == Self::Tea {
                    tea::hedge(&plot, &mut m, &mut batches, &mut rng);
                } else {
                    self.plant_grid(&plot, &mut batches, &mut rng);
                }
                let view = match self {
                    Self::Tea => (0.44, 0.51),
                    Self::Sunflower => (-0.39, 0.42),
                    Self::Lavender => (-1.01, 0.57),
                    Self::Wheat | Self::Barley => (0.46, 0.38),
                    _ => (-0.50, 0.52),
                };
                (m, view.0, view.1)
            }
            Detail::Stand => {
                let plot = Plot::stand(self);
                let n = match self {
                    Self::Wheat | Self::Barley => 18,
                    Self::Tea => 17,
                    Self::Lavender => 4,
                    Self::Sunflower => 4,
                    _ => 8,
                };
                for i in 0..n {
                    let phase = 2.4 * i as f32;
                    let radius = (i as f32 / n as f32).sqrt() * 0.36;
                    let root = plot.site(radius * phase.cos(), radius * phase.sin());
                    let yaw = if self == Self::Sunflower {
                        rng.range(-0.57, 0.46)
                    } else {
                        phase
                    };
                    let tilt = if self == Self::Tea {
                        radius * 1.18
                    } else {
                        radius * 0.36
                    };
                    let rot = Quat::from_rotation_arc(Y, (Y + direction(phase) * tilt).normalize())
                        * Quat::from_rotation_y(yaw);
                    let id = i % batches.len();
                    let scale = rng.range(0.88, 1.082) * (1. - 0.34 * radius);
                    place(
                        &mut batches[id],
                        root - Y * 0.006,
                        rot,
                        scale,
                        Vec3::splat(rng.range(0.9, 1.08)),
                        &mut rng,
                    );
                }
                (plot.soil(&mut rng), -0.43, 0.34)
            }
            Detail::Study => {
                batches[0].copies.push(Placement::IDENTITY);
                let pitch = match self {
                    Self::Poppy => 0.394,
                    Self::Buckwheat => 0.34,
                    _ => 0.18,
                };
                (Mesh::default(), 0.12, pitch)
            }
        };
        batches.retain(|b| !b.copies.is_empty());
        let mut model = Model::new(self.name(detail), base).view(yaw, pitch);
        model.batches = batches;
        if detail == Detail::Study {
            model.floor = Some(0.);
        }
        model
    }
}

pub fn models() -> Vec<Model> {
    [Detail::Field, Detail::Stand, Detail::Study]
        .into_iter()
        .flat_map(|detail| CROPS.map(|crop| crop.model(detail)))
        .collect()
}
