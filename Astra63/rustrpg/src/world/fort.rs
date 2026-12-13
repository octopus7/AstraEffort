//! The fortress flies the two-leaf insignia from the heroine's shield.
use super::{Transform, Vertex, World};
use crate::game::{Rng, at};
use glam::{Mat4, Vec3, vec3};
use std::f32::consts::FRAC_PI_2;

impl World {
    pub(super) fn standards(&mut self) {
        let mut vertices = Vec::new();
        let mut indices = Vec::new();
        const X: u32 = 18;
        const Y: u32 = 26;
        for row in 0..=Y {
            for col in 0..=X {
                let u = col as f32 / X as f32;
                let v = row as f32 / Y as f32;
                let tail = (v - 0.78).max(0.) * (u * 2. - 1.).abs();
                let p = vec3(u - 0.5, -v + tail, 0.036 * (u * 18.4).cos());
                let normal = vec3((u * 18.4).sin() * 0.37, 0., 1.).normalize();
                vertices.push(Vertex::new(
                    p,
                    normal,
                    [(u * 255.) as u8, (v * 255.) as u8, 0, 255],
                ));
                if row < Y && col < X {
                    let i = row * (X + 1) + col;
                    indices.extend([i, i + X + 1, i + 1, i + 1, i + X + 1, i + X + 2]);
                }
            }
        }
        let cloth = self.mesh(vertices, indices, true);
        let mut hang = |base: Vec3, theta: f32, width: f32, height: f32| {
            let m = Mat4::from_translation(base)
                * Mat4::from_rotation_y(theta)
                * Mat4::from_scale(vec3(width, height, width));
            self.batches[cloth]
                .instances
                .push(Transform::new(m, 11., 1., 0.));
        };
        let tower = at(-19.7, -23.4);
        for yaw in [0.48_f32, 2.00, -1.0] {
            hang(
                tower + vec3(yaw.sin() * 2.63, 14.49, yaw.cos() * 2.63),
                yaw,
                1.54,
                5.36,
            );
        }
        let gate = at(-35., -1.);
        for side in [-1., 1.] {
            hang(gate + vec3(2.27, 9.78, side * 5.5), FRAC_PI_2, 1.59, 4.48);
        }
        for z in [-13., 11., 19., 27.] {
            hang(at(-35., z) + vec3(0.96, 4.93, 0.), FRAC_PI_2, 1.29, 3.0);
        }
        for i in [0., 2.] {
            hang(
                at(-24. - i * 7., -21.6 + i * 3.7) + vec3(0.46, 5.35, 0.87),
                0.49,
                1.43,
                3.36,
            );
        }
    }

    pub(super) fn escarpment_plants(&mut self) {
        // Find grass caps in model space. Each candidate already lies on the
        // limestone surface, so a change to a cliff's transform moves its scrub.
        let mut rng = Rng(7141);
        let mut seeds = Vec::new();
        for key in ["cliff1", "cliff2"] {
            let b = &self.batches[self.landscape[key].id];
            for instance in &b.instances {
                let m = Mat4::from_cols_array(&instance.m);
                if m.w_axis.truncate().length() > 66. {
                    continue;
                }
                for &i in b
                    .indices
                    .clone()
                    .step_by(3)
                    .map(|j| &self.indices[j as usize])
                {
                    let vert = self.vertices[b.offset as usize + i as usize];
                    if vert.color[1] <= vert.color[0] || vert.normal[1] < 0.32 || rng.value() > 0.33
                    {
                        continue;
                    }
                    let p = m.transform_point3(vert.pos.into());
                    if p.y < 1.
                        || p.z < -47.
                        || seeds.iter().any(|q: &Vec3| q.distance_squared(p) < 2.9)
                    {
                        continue;
                    }
                    seeds.push(p);
                }
            }
        }
        for p in seeds {
            let size = rng.range(0.64, 1.52);
            self.place(
                "bush",
                p - Vec3::Y * (0.44 * size),
                rng.range(0., std::f32::consts::TAU),
                vec3(size, 0.89 * size, size),
                rng.range(0.83, 1.01),
            );
        }
        for _ in 0..34 {
            let x = rng.range(-26., 5.);
            let z = rng.range(-31., -28.);
            let scale = rng.range(0.55, 1.78);
            self.place(
                "bush",
                at(x, z) - Vec3::Y * 0.15,
                rng.range(0., std::f32::consts::TAU),
                Vec3::splat(scale),
                rng.range(0.77, 0.94),
            );
        }
    }
}
