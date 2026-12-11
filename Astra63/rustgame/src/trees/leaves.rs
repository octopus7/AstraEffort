use super::{
    Detail, Forest, Tree,
    bark::{Node, sweep},
    grain, radial,
    rig::Wood,
};
use crate::mesh::*;
use glam::*;
use std::f32::consts::{PI, TAU};

// The interior, concealed leaves form a soft supporting volume. A staggered
// set of individually folded leaves describes its visible scalloped contour.
struct Crown {
    pivot: Vec3,
    radii: Vec3,
    phase: f32,
    shaded: Vec3,
    sunny: Vec3,
    bone: usize,
}

impl Crown {
    fn surface(&self, az: f32, polar: f32) -> (Vec3, Vec3) {
        let (r, h) = polar.sin_cos();
        let bump = 1.0
            + r * (0.058 * (3.0 * az + self.phase).cos()
                + 0.038 * (5.0 * az - polar + self.phase).sin());
        let y = h + r * (0.104 * (2.0 * az + self.phase).sin() + 0.082 * az.cos());
        let q = radial(az) * (r * bump) + Vec3::Y * y;
        let p = self.pivot + self.radii * q;
        (p, (q / self.radii).normalize())
    }

    fn paint(&self, n: Vec3) -> Vec3 {
        self.shaded
            .lerp(self.sunny, smooth(-0.82, 0.92, n.y + n.x * 0.13))
    }

    fn interior(&self, m: &mut Mesh, arcs: usize, latitudes: usize) {
        let v = |i: usize, j: usize| {
            let az = TAU * (i % arcs) as f32 / arcs as f32;
            let polar = PI * j as f32 / latitudes as f32;
            let (p, n) = self.surface(az, polar);
            let uv = vec2(
                (self.radii.x * TAU).round() * i as f32 / arcs as f32,
                polar * self.radii.y,
            ) + self.phase;
            V::new(
                self.pivot.lerp(p, 0.94),
                n,
                uv,
                self.paint(n) * 0.80,
                Mat::Moss,
            )
            .motion(grain(self.bone, self.bone, 0.0))
        };
        for j in 0..latitudes {
            for i in 0..arcs {
                m.panel([v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)]);
            }
        }
    }
}

fn blade(
    m: &mut Mesh,
    steps: usize,
    bone: usize,
    flutter: f32,
    shade: Vec3,
    geometry: impl Fn(f32, f32) -> (Vec3, Vec3),
) {
    // A single midrib and two curved margins. V is measured from the petiole,
    // so the shader can read a whole leaf and flutter only its unsupported end.
    let section = |j: usize| {
        let (t, profile) = if steps == 10 {
            // Two rounded lateral lobes and a smaller terminal lobe. Extra
            // rows near the tip prevent the edge reading as a straight fan.
            [
                (0., 0.),
                (0.13, 0.46),
                (0.27, 0.83),
                (0.34, 0.63),
                (0.48, 0.99),
                (0.58, 0.92),
                (0.63, 0.68),
                (0.74, 0.94),
                (0.88, 0.78),
                (0.967, 0.42),
                (1., 0.),
            ][j]
        } else if steps == 7 {
            [
                (0., 0.),
                (0.16, 0.50),
                (0.35, 0.98),
                (0.49, 0.72),
                (0.68, 0.97),
                (0.85, 0.77),
                (0.955, 0.43),
                (1., 0.),
            ][j]
        } else {
            let t = j as f32 / steps as f32;
            let width = if j == 0 || j == steps {
                0.0
            } else {
                (t * PI).sin().powf(0.56)
            };
            (t, width)
        };
        [-1.0, 0.0, 1.0].map(|s| {
            let (p, n) = geometry(t, s * profile);
            let uv = vec2(0.5 + 0.5 * s * profile, t);
            let color = shade * (0.84 + 0.19 * smooth(0.0, 0.69, t) + 0.032 * (1.0 - s * s));
            let skin = vec4(bone as f32, bone as f32, 0.0, flutter * t * t);
            V::new(p, n, uv, color, Mat::Leaf).motion(skin)
        })
    };
    let mut old = section(0);
    for j in 1..=steps {
        let row = section(j);
        for i in 0..2 {
            m.panel([old[i], old[i + 1], row[i + 1], row[i]]);
        }
        old = row;
    }
}

pub(super) fn cluster(m: &mut Mesh, tree: &Tree, tip: Node, size: f32, rng: &mut Rng) {
    let mut rng = Rng::new(rng.unit().to_bits().rotate_left(9) ^ tip.p.x.to_bits());
    let offset = (tip.p - tree.base) / tree.scale;
    let light = smooth(2.74, 5.77, offset.y + 0.18 * offset.x - 0.11 * offset.z);
    let phase = rng.range(0.0, TAU);
    let radii = vec3(
        rng.range(0.83, 1.03),
        rng.range(0.60, 0.74),
        rng.range(0.79, 0.99),
    ) * (tree.scale * size);
    let fresh = if tree.detail == Detail::Distant {
        rgb(0xa8c34e)
    } else {
        rgb(0xc4cb49)
    };
    let crown = Crown {
        pivot: tip.p,
        radii,
        phase,
        bone: tip.bone,
        shaded: tree.shade * rng.range(0.81, 1.08),
        sunny: tree.light.lerp(fresh, light * 0.70) * (0.76 + 0.24 * light) * rng.range(0.89, 1.05),
    };
    let (arcs, latitudes, steps, rows) = match tree.detail {
        Detail::Bank => (10, 6, 10, [10, 16, 20, 14]),
        Detail::Bridge => (10, 6, 7, [8, 12, 14, 10]),
        Detail::Grove => (9, 5, 5, [8, 11, 14, 8]),
        Detail::Distant if tree.base.z > -18.0 => (8, 5, 5, [4, 8, 11, 5]),
        Detail::Distant => (8, 5, 4, [4, 7, 10, 4]),
    };
    crown.interior(m, arcs, latitudes);
    for (row, count) in rows.into_iter().enumerate() {
        let stagger = rng.range(0.0, 0.77);
        for i in 0..count {
            let az = phase + TAU * (i as f32 + stagger + rng.range(-0.17, 0.17)) / count as f32;
            let start = [0.09, 0.54, 1.16, 1.64][row] + rng.range(-0.145, 0.14);
            let travel = [0.83, 0.82, 0.779, 0.641][row] * rng.range(0.804, 1.207);
            let width = TAU / count as f32 * rng.range(0.51, 0.71);
            let twist = rng.range(-0.34, 0.34);
            let height = rng.range(0.067, 0.163);
            let drop = rng.range(0.058, 0.29);
            let bank = rng.range(-0.12, 0.12);
            let (_, n) = crown.surface(az, start + travel * 0.55);
            let base = crown.paint(n).lerp(tree.light, rng.range(0.0, 0.10));
            let paint = base * rng.range(0.88, 1.12);
            let flutter = rng.range(0.010, 0.018);
            blade(m, steps, tip.bone, flutter, paint, |t, s| {
                let a = az + twist * t + s * width;
                let polar = start + travel * t - 0.047 * s * s + bank * s;
                let (p, n) = crown.surface(a, polar);
                let tier = [0.19, 0.145, 0.065, 0.012][row];
                let curl = height * (PI * t).sin() + tier * smooth(0.0, 0.67, t)
                    - 0.085 * s.abs()
                    - 0.102 * (1.0 - t).powi(3);
                let tail = radial(a) * (0.21 * t * t) - Vec3::Y * (drop * t * t);
                let bend = (n + radial(a + PI * 0.5) * (s * 0.31) + Vec3::Y * (0.16 - 0.24 * t))
                    .normalize();
                (p + (n * curl + tail) * radii, bend)
            });
        }
    }
}

/// Pencil-thin sprays along the open lower edge leave sky between the masses.
pub(super) fn spray(
    m: &mut Mesh,
    rig: &mut Forest,
    tree: &Tree,
    from: Node,
    to: Vec3,
    rng: &mut Rng,
) {
    let shoot = Node {
        radius: 0.021 * tree.scale,
        ..from
    }
    .grow(rig, to, 0.005 * tree.scale, Wood::Shoot);
    let a = Node {
        radius: 0.019 * tree.scale,
        ..from
    };
    sweep(m, &[a, shoot], tree.bark * 0.91, 5, None);
    let axis = (to - from.p).normalize();
    let right = axis.cross(Vec3::Y).normalize();
    let count = if tree.detail == Detail::Grove { 5 } else { 8 };
    let base = tree.shade.lerp(tree.light, rng.range(0.32, 0.8));
    for j in 0..=count {
        let f = 0.27 + 0.73 * (j as f32 / count as f32);
        let origin = from.p.lerp(to, f);
        let sign = if j % 2 == 0 { 1.0 } else { -1.0 };
        let advance = if j == count {
            0.0
        } else {
            sign * rng.range(0.74, 1.49)
        };
        let dir = (axis + right * advance + Vec3::Y * rng.range(-0.35, 0.30)).normalize();
        let side = dir.cross(Vec3::Y).normalize();
        let normal = side.cross(dir);
        let length = rng.range(0.19, 0.34) * tree.scale;
        let width = length * rng.range(0.22, 0.34);
        let drop = rng.range(0.1, 0.32);
        let paint = base.lerp(tree.light, f * 0.42) * rng.range(0.96, 1.12);
        blade(m, 4, shoot.bone, rng.range(0.011, 0.018), paint, |t, s| {
            let rise = 0.135 * (PI * t).sin() - drop * t * t - 0.066 * s.abs();
            let p = origin + (dir * t + normal * rise) * length + side * s * width;
            let n = (normal + dir * (t * 0.9 - 0.31) + side * s * 0.28).normalize();
            (p, n)
        });
    }
}
