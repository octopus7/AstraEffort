//! Two distant, wooded slopes behind the playable valley. The outline is
//! genuine world geometry so the near ridge moves against the far one as the
//! camera orbits. One batch per slope, no extra shadow pass.
use super::{Mat4, Rng, TAU, Transform, Vec3, Vertex, World, forward, vec3};

fn ridge(angle: f32, far: bool) -> Vec3 {
    let phi = angle + if far { 0.55 } else { 0. };
    let height = 0.052 * (phi * 5. - 2.1).sin()
        + 0.025 * (phi * 9. + 2.2).cos()
        + 0.012 * (phi * 18.).sin()
        + 0.006 * (phi * 41.).sin();
    let radius = if far { 123. } else { 70. } + 4.6 * (phi * 6.).cos();
    let level = if far { 0.179 } else { 0.113 };
    forward(angle) * radius + Vec3::Y * ((level + height) * radius)
}

#[derive(Default)]
struct Wood {
    vertices: Vec<Vertex>,
    indices: Vec<u32>,
}

impl Wood {
    fn crown(&mut self, center: Vec3, scale: Vec3, color: [u8; 4], rng: &mut Rng) {
        const SIDES: u32 = 7;
        let top = self.vertices.len() as u32;
        let offset = rng.dir() * 0.23;
        self.vertices.push(Vertex::new(
            center + scale * (Vec3::Y + offset),
            Vec3::Y,
            color,
        ));
        self.vertices
            .push(Vertex::new(center - Vec3::Y * scale.y, -Vec3::Y, color));
        for i in 0..SIDES {
            let angle = TAU * i as f32 / SIDES as f32;
            let d = forward(angle);
            let shoulder = d * rng.range(0.56, 0.77) + Vec3::Y * rng.range(0.61, 0.88) + offset;
            let waist =
                forward(angle + 0.34) * rng.range(0.83, 1.12) - Vec3::Y * rng.range(0.15, 0.52);
            for p in [shoulder, waist] {
                self.vertices
                    .push(Vertex::new(center + p * scale, p.normalize(), color));
            }
            let a = top + 2 + i * 2;
            let b = top + 2 + (i + 1) % SIDES * 2;
            self.indices.extend([
                top,
                a,
                b,
                a,
                a + 1,
                b,
                b,
                a + 1,
                b + 1,
                top + 1,
                b + 1,
                a + 1,
            ]);
        }
    }
}

impl World {
    pub(super) fn woods(&mut self) {
        let mut rng = Rng(97074);
        for far in [true, false] {
            let mut wood = Wood::default();
            let count = if far { 354 } else { 196 };
            let tint = if far {
                vec3(46., 99., 161.)
            } else {
                vec3(49., 131., 107.)
            };
            let paint = |scale: f32| (tint * scale).extend(255.).to_array().map(|v| v as u8);
            for i in 0..count {
                let a = TAU * i as f32 / count as f32;
                let p = ridge(a, far);
                let base = p * vec3(0.72, 0., 0.72) - Vec3::Y * 3.;
                let n = (Vec3::Y - forward(a)).normalize();
                let color = paint(0.87);
                wood.vertices.push(Vertex::new(base, n, color));
                wood.vertices.push(Vertex::new(p, n, color));
                let u = 2 * i;
                let v = 2 * ((i + 1) % count);
                wood.indices.extend([u, u + 1, v, v, u + 1, v + 1]);
            }
            for i in 0..count * 3 {
                let a = TAU * i as f32 / (count * 3) as f32;
                let p = ridge(a, far);
                let offset = rng.range(0., 6.);
                let size = rng.range(0.84, 1.95);
                let stretch = vec3(1.15, rng.range(0.71, 1.08), 1.);
                let center = p - (forward(a) + Vec3::Y * 0.73) * offset;
                let tone = rng.range(0.85, 1.18);
                wood.crown(center, size * stretch, paint(tone), &mut rng);
                // Smaller buds break the silhouette, with a lighter sunlit cap.
                for _ in 0..if far { 1 } else { 2 } {
                    let branch =
                        rng.dir() * rng.range(0.51, 0.93) + Vec3::Y * rng.range(0.25, 0.68);
                    let bud = stretch * size * rng.range(0.36, 0.61);
                    let shade = paint(tone * rng.range(1.02, 1.22));
                    wood.crown(center + branch * size * stretch, bud, shade, &mut rng);
                }
            }
            let id = self.mesh(wood.vertices, wood.indices, false);
            self.batches[id]
                .instances
                .push(Transform::new(Mat4::IDENTITY, 14., 1., 0.));
        }
    }
}
