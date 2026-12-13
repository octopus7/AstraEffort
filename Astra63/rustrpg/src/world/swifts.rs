//! A loose flock circling above the valley. Body and wing pivots are shared
//! across birds. The flight path stays in world space even during a camera pan.
use super::{Transform, Vertex, World};
use crate::{climate::Climate, game::angle};
use glam::{Mat4, Vec3, vec3};

#[derive(Default)]
pub(super) struct Flock {
    body: usize,
    wing: usize,
}

impl Flock {
    pub(super) fn new(world: &mut World) -> Self {
        let mut mesh = |points: &[Vec3], indices: &[u32]| {
            let vertices = points
                .iter()
                .map(|&p| Vertex::new(p, Vec3::Y, [52, 67, 101, 255]))
                .collect();
            world.mesh(vertices, indices.to_vec(), false)
        };
        let body = mesh(
            &[
                vec3(0., 0.026, -0.25),
                vec3(0., 0.074, -0.06),
                vec3(-0.07, 0., -0.064),
                vec3(0., -0.073, -0.063),
                vec3(0.07, 0., -0.064),
                vec3(0., 0., 0.235),
                vec3(-0.126, 0.024, 0.355),
                vec3(0.126, 0.024, 0.355),
            ],
            &[
                0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 5, 1, 4, 5, 4, 3, 5, 3, 2, 5, 2, 1, 5, 2, 6, 5,
                7, 4,
            ],
        );
        let wing = mesh(
            &[
                vec3(0., 0., -0.108),
                vec3(0.268, 0.068, -0.18),
                vec3(0.488, 0.061, -0.085),
                vec3(0.714, -0.052, 0.17),
                vec3(0.366, 0.012, 0.04),
                vec3(0., 0., 0.108),
            ],
            &[0, 1, 5, 1, 4, 5, 1, 2, 4, 2, 3, 4],
        );
        Self { body, wing }
    }
}

impl World {
    pub(super) fn fly(&mut self, sky: &Climate) {
        // Retreat before heavy precipitation and at night. The same gentle
        // transition also applies to a manually selected weather front.
        let daylight = ((sky.sun().y + 0.10) * 5.).clamp(0., 1.);
        let fair = (1. - sky.sky.y - sky.sky.w - 0.87 * sky.sky.z).clamp(0., 1.);
        let visibility = daylight * fair;
        if visibility < 0.05 {
            return;
        }
        let t = sky.seconds;
        for (i, (trail, height, spread)) in [
            (0., 0., 0.),
            (2.2, 0.63, 2.1),
            (4., -0.81, -2.8),
            (6.5, -0.08, 2.7),
            (8.1, 1.1, -1.7),
        ]
        .into_iter()
        .enumerate()
        {
            let phase = i as f32 * 2.37;
            let theta = t * 0.126 - trail * 0.042;
            let (s, c) = theta.sin_cos();
            let radius = 30. + spread;
            let lift = (t * 0.81 + phase).sin();
            let p = vec3(
                20. + radius * s,
                19.8 + height + 1.34 * s + 0.38 * lift,
                -20. - radius * c * 0.65,
            );
            let heading = angle(vec3(c, 0., 0.65 * s));
            let bank = -0.13 + 0.24 * (theta * 3. + phase).sin();
            let glide = ((1.22 * t + phase).sin() * 1.4 + 0.48).clamp(0., 1.);
            let flap = 0.14 + 0.73 * glide * (t * (15.8 + i as f32 * 0.45) + phase).sin();
            let model = Mat4::from_translation(p)
                * Mat4::from_rotation_y(-heading)
                * Mat4::from_rotation_z(bank)
                * Mat4::from_scale(Vec3::splat(visibility * (0.97 + 0.076 * phase.cos())));
            let flock = &self.swifts;
            self.batches[flock.body]
                .instances
                .push(Transform::new(model, 13., 1., 0.));
            for side in [-1., 1.] {
                let wing =
                    model * Mat4::from_scale(vec3(side, 1., 1.)) * Mat4::from_rotation_z(flap);
                self.batches[flock.wing]
                    .instances
                    .push(Transform::new(wing, 13., 1., 0.));
            }
        }
    }
}
