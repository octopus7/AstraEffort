//! Low rounded field cutaways. The rows, planting points and soil share the
//! same surface function so the root of every instance stays on its ridge.
use super::*;

struct Topsoil {
    seed: u32,
    bend: f32,
    turf: f32,
}
impl From<Crop> for Topsoil {
    fn from(crop: Crop) -> Self {
        let bend = match crop {
            Crop::Tea => 0.085,
            Crop::Lavender => 0.044,
            _ => 0.012,
        };
        let turf = match crop {
            Crop::Poppy | Crop::Buckwheat => 0.72,
            Crop::Tea => 0.53,
            Crop::Barley | Crop::Canola => 0.39,
            _ => 0.18,
        };
        Self {
            seed: 123_007 + crop as u32 * 53,
            bend,
            turf,
        }
    }
}
pub(crate) struct Plot {
    layer: Topsoil,
    pub w: f32,
    pub d: f32,
    pub relief: f32,
    pub rows: usize,
    pub cols: usize,
    pub thickness: f32,
    flooded: bool,
}

impl Plot {
    /// A cutaway in metres for less regular orchard and vegetable rows.
    pub(crate) fn bed(w: f32, d: f32, rows: usize, relief: f32, thickness: f32, turf: f32) -> Self {
        let layer = Topsoil {
            seed: w.to_bits() ^ d.to_bits().rotate_left(7),
            bend: 0.009,
            turf,
        };
        Self {
            w,
            d,
            rows,
            cols: 0,
            layer,
            relief,
            thickness,
            flooded: false,
        }
    }
    pub(crate) fn paddy() -> Self {
        let mut plot = Self::bed(5.42, 4.77, 3, 0.292, 0.308, 0.772);
        plot.flooded = true;
        plot.layer.bend = 0.048;
        plot
    }
    /// Height of the still water surface, measured from the lowest bed.
    pub(crate) fn waterline(&self, row: usize) -> f32 {
        assert!(self.flooded && row < self.rows);
        (self.rows - 1 - row) as f32 * self.relief + 0.081
    }
    pub(super) fn field(crop: Crop) -> Self {
        let (w, d, relief, rows, cols) = match crop {
            Crop::Poppy => (3.85, 3.42, 0.21, 19, 23),
            Crop::Tea => (6.4, 5.8, 1.07, 4, 20),
            Crop::Wheat => (4.16, 3.82, 0.16, 26, 32),
            Crop::Lavender => (4.88, 4.40, 0.45, 5, 18),
            Crop::Sunflower => (5.65, 4.87, 0.26, 8, 10),
            Crop::Barley => (4.23, 3.82, 0.13, 25, 32),
            Crop::Canola => (4.17, 3.57, 0.32, 14, 18),
            Crop::Buckwheat => (3.58, 3.24, 0.25, 16, 19),
        };
        Self {
            layer: crop.into(),
            w,
            d,
            relief,
            rows,
            cols,
            thickness: 0.081 * w,
            flooded: false,
        }
    }

    pub(super) fn stand(crop: Crop) -> Self {
        let extent = match crop {
            Crop::Sunflower => 1.44,
            Crop::Tea => 1.05,
            Crop::Lavender => 0.95,
            Crop::Wheat | Crop::Barley => 0.58,
            _ => 0.79,
        };
        Self {
            layer: crop.into(),
            w: extent,
            d: extent * 0.90,
            relief: 0.043 * extent,
            rows: 1,
            cols: 1,
            thickness: 0.128 * extent,
            flooded: false,
        }
    }

    /// Signed plot coordinates in [-0.5,0.5] in each direction. A broad arc
    /// in depth makes the contour planting readable from a low viewpoint.
    pub fn site(&self, u: f32, v: f32) -> Vec3 {
        // Map only the corner square onto a quarter disk. The mapping is
        // monotone, so adjacent triangles do not fold over at the cut edge.
        let edge = if self.rows == 1 { 0.32 } else { 0.41 };
        let sx = (u.abs() - edge).max(0.);
        let sz = (v.abs() - edge).max(0.);
        let radius = 0.5 - edge;
        let rx = u - u.signum() * sx * (1. - (1. - 0.5 * (sz / radius).powi(2)).sqrt());
        let rz = v - v.signum() * sz * (1. - (1. - 0.5 * (sx / radius).powi(2)).sqrt());
        let x = self.w * (rx + 0.0027 * (rz * 36.2).sin() + 0.0042 * (rz * 12.7).cos());
        let mut z = self.d * (rz + 0.0036 * (rx * 33.2).sin());
        let bend = self.layer.bend;
        z += self.d * bend * ((5.32 * rx + 0.83).cos() - 0.28) * (1. - 1.75 * rz * rz);
        let hill = self.relief
            * ((0.5 - v) + 0.174 * (x * 1.1 - 0.4 * v).sin() + 0.074 * (z * 2.64 + x * 0.31).sin());
        let ridges = (PI * (v + 0.5) * self.rows as f32).sin().abs();
        let furrow = if self.rows > 1 {
            (0.023 * self.w).min(0.048) * ridges.powf(0.7) * (1. - smooth(0.435, 0.5, u.abs()))
        } else {
            0.
        };
        let rough = 0.0038 * self.w * ((x * 11.6 + 0.57 * z).cos() + (z * 8.3 - x * 2.98).sin());
        if self.flooded {
            let along = (v + 0.5) * self.rows as f32;
            let mut terrace = 0.;
            let mut bank = smooth(0.404, 0.477, u.abs()).max(1. - smooth(0.05, 0.177, along));
            for edge in 1..=self.rows {
                let q = along - edge as f32;
                if edge != self.rows {
                    terrace += self.relief * (1. - smooth(-0.022, 0.127, q));
                }
                bank = bank.max(smooth(-0.188, -0.068, q) * (1. - smooth(0.061, 0.163, q)));
            }
            return vec3(x, terrace + 0.159 * bank + rough * 0.61, z);
        }
        vec3(x, hill + furrow + rough, z)
    }

    pub fn soil(&self, rng: &mut Rng) -> Mesh {
        let mut m = Mesh::default();
        let mut art = Rng::new(self.layer.seed);
        let turf = self.layer.turf;
        let nx = if self.rows > 1 { 54 } else { 30 };
        let nz = if self.flooded {
            self.rows * 28
        } else {
            (self.rows * 5).max(32)
        };
        let site =
            |i: usize, j: usize| self.site(i as f32 / nx as f32 - 0.5, j as f32 / nz as f32 - 0.5);
        let point = |i: usize, j: usize| {
            let p = site(i, j);
            let x = site((i + 1).min(nx), j) - site(i.saturating_sub(1), j);
            let z = site(i, (j + 1).min(nz)) - site(i, j.saturating_sub(1));
            let n = z.cross(x).normalize();
            let v = j as f32 / nz as f32;
            let t = (PI * v * self.rows as f32).sin().abs();
            let c = rgb(0x75462f).lerp(
                rgb(0xba8651),
                0.22 + 0.18 * (p.x * 3.4 - p.z * 2.8).sin() + 0.45 * (1. - t),
            );
            let edge = ((i as f32 / nx as f32 - 0.5).abs()).max((v - 0.5).abs());
            let irregular = (p.x * 8.67 - p.z * 5.18).sin() * 0.105 + (p.z * 14.1).cos() * 0.089;
            let belt = smooth(0.344, 0.485, edge) * if self.rows == 1 { 0.46 } else { 0.21 };
            V::new(p, n, p.xz(), c, Mat::Soil).data(vec4(
                0.,
                0.,
                0.,
                (turf + irregular + belt).clamp(0.04, 0.98),
            ))
        };
        for i in 0..nx {
            for j in 0..nz {
                m.panel([
                    point(i, j),
                    point(i, j + 1),
                    point(i + 1, j + 1),
                    point(i + 1, j),
                ]);
            }
        }
        let perimeter = (0..nx)
            .map(|i| site(i, 0))
            .chain((0..nz).map(|j| site(nx, j)))
            .chain((1..=nx).rev().map(|i| site(i, nz)))
            .chain((1..=nz).rev().map(|j| site(0, j)))
            .collect::<Vec<_>>();
        let floor = -self.thickness;
        let mut acc = 0.;
        let mut strips = Vec::new();
        for j in 0..=perimeter.len() {
            let p = perimeter[j % perimeter.len()];
            let next = perimeter[(j + 1) % perimeter.len()];
            let prev = perimeter[(j + perimeter.len() - 1) % perimeter.len()];
            if j > 0 {
                acc += p.distance(prev);
            }
            let tangent = (next - prev).with_y(0.).normalize();
            let outward = Y.cross(tangent);
            let variation =
                (p.x * 5.73 + p.z * 3.18).sin() * 0.045 + (p.z * 13.52 - p.x * 2.7).sin() * 0.034;
            let crust = (p.y - floor).min(1.4 * self.thickness);
            let chip = variation * 0.5 + art.range(-0.023, 0.028);
            let skin = rgb(0x96613e).lerp(rgb(0x829442), (turf + variation * 2.7).clamp(0., 1.));
            let profile = [
                (p.y, 0., skin, 0.38),
                (p.y - (0.101 + chip) * crust, chip, rgb(0x754831), 0.11),
                (
                    p.y - (0.216 + variation * 1.4) * crust,
                    0.01 - chip,
                    rgb(0x65412f),
                    0.,
                ),
                (
                    p.y - (0.342 + variation * 1.2) * crust,
                    0.01 - 0.73 * chip,
                    rgb(0x9f6541),
                    0.,
                ),
                (
                    floor + 0.138 * self.thickness,
                    chip * 0.4,
                    rgb(0x795039),
                    -0.08,
                ),
                (floor, -0.064, rgb(0x53352d), -0.59),
            ];
            let strip = profile.map(|(y, bevel, hue, up)| {
                let pos = p.with_y(y) + outward * self.thickness * bevel;
                V::new(
                    pos,
                    (outward + Y * up).normalize(),
                    vec2(acc, y) / self.thickness,
                    hue * (1. + variation + 0.82 * chip),
                    Mat::CutEarth,
                )
            });
            strips.push(strip);
        }
        for sides in strips.windows(2) {
            let [a, b] = [sides[0], sides[1]];
            for j in 0..5 {
                m.panel([a[j], b[j], b[j + 1], a[j + 1]]);
            }
            m.face(a[5].p, b[5].p, Y * floor, rgb(0x553328), Mat::Soil);
        }
        // A sparse band of exposed clods and grass at the margins provides a
        // scale cue without turning the study into a composed landscape.
        let count = if self.rows > 1 { 486 } else { 170 };
        for i in 0..count {
            let a = rng.range(-0.48, 0.48);
            let b = if i % 4 == 0 || i % 7 == 2 {
                rng.range(0.089, 0.462)
            } else {
                rng.range(0.388, 0.497)
            };
            let (u, v) = match i % 4 {
                0 => (a, b),
                1 => (a, -b),
                2 => (b, a),
                _ => (-b, a),
            };
            let p = self.site(u, v);
            let s = self.w * rng.range(0.0042, 0.0145) * if self.rows == 1 { 1.37 } else { 1. };
            if rng.unit() < 0.284 {
                let c = rgb(0x775239).lerp(rgb(0xc4a07a), rng.unit());
                m.rock(
                    p,
                    vec3(s, 0.58 * s, 0.91 * s),
                    Quat::from_rotation_y(a),
                    i as f32,
                    c,
                    Mat::Stone,
                );
            } else {
                let col = rgb(0x5f822d).lerp(rgb(0xa6b832), rng.unit());
                for _ in 0..rng.range(3., 7.) as usize {
                    let d = direction(TAU * rng.unit());
                    let length = s * rng.range(1.71, 3.56);
                    Leaf {
                        base: p - Y * (0.23 * s),
                        span: (d * 0.64 + Y * 0.68) * length,
                        width: s * 0.39,
                        arch: length * 0.24,
                        color: col * rng.range(0.82, 1.10),
                    }
                    .blade(&mut m, 2);
                }
            }
        }
        m
    }
}

#[test]
fn planted_surfaces_keep_positive_projected_area() {
    for kind in CROPS {
        for plot in [Plot::field(kind), Plot::stand(kind)] {
            let n = 144;
            let site = |i: usize, j: usize| {
                plot.site(i as f32 / n as f32 - 0.5, j as f32 / n as f32 - 0.5)
            };
            for i in 0..n {
                for j in 0..n {
                    let (a, b, c, d) = (
                        site(i, j),
                        site(i, j + 1),
                        site(i + 1, j + 1),
                        site(i + 1, j),
                    );
                    for [p, q, r] in [[a, b, c], [a, c, d]] {
                        assert!(
                            (q - p).cross(r - p).y > 0.,
                            "Inverted field patch at {i}, {j}"
                        );
                    }
                }
            }
        }
    }
}

#[test]
fn paddy_water_is_level_and_enclosed_on_every_side() {
    let p = Plot::paddy();
    for row in 0..p.rows {
        let level = p.waterline(row);
        let site = |u, v| p.site(u, (row as f32 + v) / p.rows as f32 - 0.5).y;
        for i in 0..=128 {
            let t = i as f32 / 128.;
            let u = 0.94 * t - 0.47;
            for v in [0.039, 0.942] {
                assert!(site(u, v) > level);
            }
            for x in [-0.47, 0.47] {
                assert!(site(x, t) > level);
            }
            for v in [0.225, 0.498, 0.775] {
                assert!(site(0.8 * t - 0.4, v) < level);
            }
        }
    }
}
