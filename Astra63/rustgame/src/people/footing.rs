//! Project soles onto the same triangles that are sent to the renderer.
//! Interactive footsteps and the scripted routes use the same index.
use super::*;
use std::collections::HashMap;

#[derive(Clone, Copy)]
struct Top {
    a: Vec3,
    ab: Vec3,
    ac: Vec3,
    inv: f32,
    material: u8,
}
impl Top {
    fn at(&self, p: Vec2) -> Option<f32> {
        let d = p - self.a.xz();
        let u = d.perp_dot(self.ac.xz()) * self.inv;
        let v = self.ab.xz().perp_dot(d) * self.inv;
        (u >= -0.00001 && v >= -0.00001 && u + v <= 1.00001)
            .then_some(self.a.y + u * self.ab.y + v * self.ac.y)
    }
}

pub(super) struct Surface(HashMap<IVec2, Vec<Top>>);
fn cell(q: Vec2) -> IVec2 {
    (q * 3.).floor().as_ivec2()
}
impl Surface {
    pub fn new(m: &Mesh) -> Self {
        let mut index = HashMap::<IVec2, Vec<Top>>::new();
        for face in m.vertices.as_chunks::<3>().0 {
            let k = face[0].pigment[3];
            if k != Mat::Grass as u8 && k != Mat::Path as u8 && k != Mat::Wood as u8 {
                continue;
            }
            let [a, b, c] = face.map(|v| Vec3::from(v.p));
            if a.x.abs() > 11. || a.z < -17. || a.z > 4. {
                continue;
            }
            if k == Mat::Wood as u8 {
                let [start, end] = terrain::SPAN;
                if face[0].n[1] < 0.8
                    || a.y > 1.36
                    || terrain::line_distance((a + b + c).xz() / 3., start, end) > 0.65
                {
                    continue;
                }
            }
            let ab = b - a;
            let ac = c - a;
            let area = ab.xz().perp_dot(ac.xz());
            if area.abs() < 1e-8 {
                continue;
            }
            let tri = Top {
                a,
                ab,
                ac,
                inv: area.recip(),
                material: k,
            };
            let lo = cell(a.min(b).min(c).xz());
            let hi = cell(a.max(b).max(c).xz());
            for i in lo.x..=hi.x {
                for j in lo.y..=hi.y {
                    index.entry(ivec2(i, j)).or_default().push(tri);
                }
            }
        }
        Self(index)
    }
    pub fn support(&self, p: Vec2) -> (f32, u8) {
        let top = self
            .0
            .get(&cell(p))
            .and_then(|s| {
                s.iter()
                    .filter_map(|t| t.at(p).map(|y| (y, t.material)))
                    .max_by(|a, b| a.0.total_cmp(&b.0))
            })
            .unwrap_or_else(|| (terrain::height(p.x, p.y), Mat::Grass as u8));
        let [start, end] = terrain::SPAN;
        let u = (p - start).dot(end - start) / (end - start).length_squared();
        if (0.0..=1.).contains(&u) && p.distance(start.lerp(end, u)) < 0.55 {
            // A boot spans the expansion gaps between successive deck planks.
            (top.0.max(0.966 + 1.425 * u * (1. - u)), Mat::Wood as u8)
        } else {
            top
        }
    }
    fn height(&self, p: Vec2) -> f32 {
        self.support(p).0
    }

    // Decide once at load time. A cobble can be inside the dirt path mask.
    pub fn impact(&self, foot: Foot, scale: f32) -> Vec4 {
        let p = foot.at + foot.rot * vec3(0., -0.087, 0.018) * scale;
        let (floor, kind) = self.support(p.xz());
        if let Some(y) = crate::street::wet(p.xz()) {
            if y > floor {
                return vec4(p.x, y, p.z, 1.);
            }
        } else if kind == Mat::Grass as u8
            && p.xz().distance(terrain::WELL) > 2.54
            && terrain::shore(p.x, p.z) > 0.54
            && terrain::trail(p.x, p.z) < -0.04
        {
            return vec4(p.x, floor + 0.003, p.z, -1.);
        }
        Vec4::ZERO
    }

    // Match the boot last: a flat heel, then a slightly raised forefoot.
    pub fn gap(&self, foot: Foot, size: f32) -> f32 {
        let mut gap = f32::MAX;
        for (z, y, w) in [
            (-0.059, 0., 0.033),
            (0.008, 0., 0.045),
            (0.099, 0.012, 0.048),
            (0.169, 0.015, 0.034),
        ] {
            for side in [-w, 0., w] {
                let q = foot.at + foot.rot * (vec3(side, y - 0.09, z) * size);
                gap = gap.min(q.y - self.height(q.xz()));
            }
        }
        gap
    }
    // Fit heel, instep and ball. Rest on the high points without tilting the
    // whole leg for every crack between two stones.
    pub fn plant(&self, center: Vec2, yaw: f32, scale: f32) -> Foot {
        let (s, c) = yaw.sin_cos();
        let (forward, lateral) = (vec2(s, c), vec2(c, -s));
        let rows = [-0.064, 0.020, 0.088, 0.164];
        let probes = rows.map(|z| {
            [-0.047, 0., 0.047].map(|x| self.height(center + scale * (z * forward + x * lateral)))
        });
        let levels = probes.map(|row| row.into_iter().fold(-10.0f32, f32::max));
        let rise = ((levels[3] - levels[0]) / (0.228 * scale)).clamp(-0.42, 0.42);
        let bank = (probes.iter().map(|q| q[2] - q[0]).sum::<f32>() / (4. * 0.094 * scale))
            .clamp(-0.21, 0.21);
        let high = rows
            .into_iter()
            .zip(levels)
            .map(|(z, y)| y - rise * z * scale)
            .fold(-10.0f32, f32::max);
        let rot = Quat::from_rotation_y(yaw)
            * Quat::from_rotation_x(-rise.atan())
            * Quat::from_rotation_z(bank.atan());
        let sole = center.extend_y(high - 0.003);
        let mut foot = Foot {
            at: sole + rot * (Vec3::Y * (0.09 * scale)),
            rot,
        };
        foot.at.y -= self.gap(foot, scale) + 0.002;
        foot
    }
}

#[derive(Clone, Copy, Debug)]
pub(super) struct Foot {
    pub at: Vec3,
    pub rot: Quat,
}
impl Foot {
    pub fn blend(self, next: Self, t: f32) -> Self {
        Self {
            at: self.at.lerp(next.at, t),
            rot: self.rot.slerp(next.rot, t),
        }
    }
    fn envelope(t: f32) -> f32 {
        smooth(0., 0.38, t) * smooth(1., 0.78, t)
    }
    // Estimate clearance at toe-off, then spread it over the swing so an
    // edge in the road cannot push the knee up at the last instant.
    pub fn clearance(self, next: Self, field: &Surface, scale: f32) -> f32 {
        let mut rise = 0f32;
        for i in 1..20 {
            let t = i as f32 / 20.;
            let mut f = self.stride(next, t, scale, 0.);
            f.roll(0.5 + t, 1., scale);
            rise = rise.max((-field.gap(f, scale) - 0.001) / Self::envelope(t));
        }
        rise.min(0.055 * scale)
    }
    pub fn stride(self, next: Self, u: f32, scale: f32, extra: f32) -> Self {
        let t = smooth(0., 1., u);
        let wave = (PI * (u + 0.24 * u * (1. - u))).sin().powi(2);
        let effort =
            (self.at.distance(next.at) * 2.6 + self.rot.angle_between(next.rot) * 0.94).min(1.);
        let height = (0.091 * scale + 0.22 * (next.at.y - self.at.y).abs()) * effort;
        let mut foot = self.blend(next, t);
        foot.at.y += height * wave + extra * Self::envelope(u);
        foot.rot *= Quat::from_rotation_x(0.14 * (TAU * u).sin() * effort * wave);
        foot
    }
    // Roll around the heel on arrival and the ball of the boot on departure.
    // The pivot stays at its world contact even while the ankle rises.
    pub fn roll(&mut self, phase: f32, amount: f32, scale: f32) {
        let phase = (phase + 1.).rem_euclid(2.) - 1.;
        let (pivot, pitch) = if phase > 0. {
            (
                vec3(0., -0.075, 0.169),
                0.39 * smooth(0.15, 0.62, phase) * smooth(1., 0.62, phase),
            )
        } else {
            (
                vec3(0., -0.09, -0.059),
                -0.13 * smooth(-0.98, -0.49, phase) * smooth(-0.22, -0.49, phase),
            )
        };
        let offset = pivot * scale;
        let contact = self.at + self.rot * offset;
        self.rot *= Quat::from_rotation_x(pitch * amount);
        self.at = contact - self.rot * offset;
    }
}
