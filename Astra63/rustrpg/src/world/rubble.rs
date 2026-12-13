//! Ballistic fragments turn about their centers and settle on the terrain.
use super::*;

impl World {
    fn stone(&mut self, key: &str, p: Vec3, rotation: Mat4, scale: Vec3, tint: f32) {
        let pivot = if key == "rock2" {
            vec3(-0.056, 0.32, 0.074)
        } else {
            vec3(0.085, 0.39, -0.035)
        };
        let m = Mat4::from_translation(p)
            * rotation
            * Mat4::from_scale(scale)
            * Mat4::from_translation(-pivot);
        self.batches[self.landscape[key].id]
            .instances
            .push(Transform::new(m, 0., tint, 0.));
    }

    pub(super) fn rubble(&mut self, g: &Game) {
        for rock in &g.rocks {
            let start = Mat4::from_rotation_y(rock.yaw);
            let pivot = start.transform_vector3(vec3(-0.056, 0.32, 0.074) * 1.56);
            let spin =
                Mat4::from_rotation_x(-rock.age * 7.33) * Mat4::from_rotation_z(rock.age * 1.17);
            self.stone(
                "rock2",
                rock.pos() + pivot,
                start * spin,
                Vec3::splat(1.56),
                0.93,
            );
        }
        for fx in g.fx.iter().filter(|f| f.kind == FxKind::Dust) {
            let t = fx.time / fx.life;
            let mut rng = Rng((fx.p.x + fx.p.z * 17.4).to_bits());
            for i in 0..19 {
                let a = i as f32 * 2.4 + rng.range(-0.36, 0.36);
                let pos = floor(fx.p + forward(a) * (t * rng.range(1.5, 5.31)));
                let distance = t * rng.range(0.79, 1.64);
                let arch = (distance * (1. - distance)).max(0.);
                let height = arch * rng.range(1.6, 7.06);
                let radius = rng.range(0.14, 0.48) * (1. - t.powi(3));
                let scale = vec3(radius, radius * rng.range(0.51, 1.14), radius);
                let spin = Mat4::from_rotation_y(a + 2.51 * t)
                    * Mat4::from_rotation_z(a + t * rng.range(3., 9.));
                let tint = rng.range(0.61, 0.91);
                self.stone(
                    if i % 3 == 0 { "rock2" } else { "rock1" },
                    pos + Vec3::Y * (height + radius * 0.35),
                    spin,
                    scale,
                    tint,
                );
            }
        }
    }
}
