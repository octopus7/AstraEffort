//! Phase curves share combat time with the preview, live mesh and trail.
//! Separate the load on the feet from the ribcage turn and the arm follow-through.
use super::smooth;
use crate::game::{Hero, Role};
use glam::{Vec3, vec3};

#[derive(Default)]
pub(super) struct Action {
    pub pivot: Vec3,
    pub lower: Vec3,
    pub upper: Vec3,
    pub clavicle: [Vec3; 2],
    pub reach: f32,
    pub elbow: f32,
}

pub(super) fn window(t: f32, a: f32, b: f32, c: f32, d: f32) -> f32 {
    smooth((t - a) / (b - a)) * (1. - smooth((t - c) / (d - c)))
}

#[derive(Default, Copy, Clone)]
pub(super) struct Draw {
    pub lift: f32,
    pub pull: f32,
    pub follow: f32,
}

impl Draw {
    pub fn sample(t: f32) -> Self {
        Self {
            lift: window(t, 0., 0.30, 0.72, 1.),
            pull: window(t, 0.14, 0.475, 0.51, 0.59),
            follow: window(t, 0.51, 0.60, 0.63, 0.91),
        }
    }
}

impl Action {
    pub fn sample(h: &Hero) -> Self {
        if h.swing <= 0. {
            return Self::default();
        }
        let t = h.progress();
        let mut pose = Self::default();
        if h.role == Role::Elf {
            let Draw { lift, pull, follow } = Draw::sample(t);
            let brace = window(t, 0., 0.24, 0.55, 0.97);
            let tension = window(t, 0.11, 0.44, 0.53, 0.78);
            let power = if h.stage == 4 { 1.32 } else { 1. };
            pose.pivot = vec3(
                -0.046 * brace,
                -0.018 * brace,
                0.04 * brace - 0.035 * follow,
            );
            pose.lower = vec3(0., -0.24 * brace, -0.06 * brace);
            pose.upper = vec3(
                -0.12 * lift + power * (0.13 * tension - 0.14 * follow),
                -0.52 * lift - 0.27 * tension + 0.115 * follow,
                0.055 * pull - 0.045 * follow,
            );
            pose.clavicle = [
                vec3(0., -0.18 * lift + 0.1 * follow, -0.16 * brace),
                vec3(
                    0.,
                    -0.15 * pull - 0.29 * follow,
                    0.12 * tension - 0.12 * follow,
                ),
            ];
            return pose;
        }
        let side = if h.stage == 1 { -1. } else { 1. };
        let load = window(t, 0., 0.13, 0.14, 0.32);
        let drive = window(t, 0.095, 0.31, 0.40, 0.85);
        let swing = window(t, 0.158, 0.39, 0.48, 0.97);
        let reach = window(t, 0.15, 0.33, 0.43, 0.78);
        match h.stage {
            0 | 1 => {
                pose.pivot = vec3(
                    side * (0.068 * load - 0.057 * drive),
                    -0.057 * load - 0.042 * drive,
                    0.042 * load - 0.085 * drive,
                );
                pose.lower = vec3(
                    -0.06 * load,
                    side * (0.42 * drive - 0.26 * load),
                    side * (0.076 * load - 0.062 * drive),
                );
                pose.upper = vec3(
                    -0.115 * load - 0.30 * drive + 0.055 * swing,
                    side * (1.16 * swing - 0.61 * load),
                    side * (0.15 * swing - 0.13 * load),
                );
                pose.reach = 0.42 * load + 0.26 * reach;
            }
            2 => {
                // Sink before the rising beat, then unfold over the launch.
                pose.pivot = vec3(
                    0.042 * load,
                    -0.137 * load + 0.038 * swing,
                    0.07 * load - 0.063 * drive,
                );
                pose.lower = vec3(-0.13 * load, 0.22 * drive - 0.25 * load, 0.);
                pose.upper = vec3(
                    -0.45 * load + 0.31 * swing,
                    0.54 * swing - 0.53 * load,
                    0.078 * swing - 0.14 * load,
                );
                pose.reach = 0.26 * swing - 0.25 * load;
            }
            _ => {
                let plant = window(t, 0.55, 0.75, 0.78, 1.);
                pose.pivot = vec3(-0.029 * drive, -0.084 * load - 0.075 * plant, 0.04 * plant);
                pose.lower = vec3(0., -0.31 * load + 0.19 * drive, 0.07 * drive);
                pose.upper = vec3(
                    -0.32 * load - 0.21 * drive - 0.28 * plant,
                    -0.52 * load - 0.26 * drive + 0.44 * plant,
                    0.15 * swing - 0.13 * plant,
                );
                pose.reach = 0.19 * drive;
            }
        }
        pose.clavicle = [
            vec3(0., 0.13 * load - 0.12 * drive, -0.06 * drive),
            vec3(0., 0.16 * load + 0.23 * reach, 0.12 * swing),
        ];
        pose.elbow = 0.39 * load - 0.22 * reach;
        pose
    }
}
