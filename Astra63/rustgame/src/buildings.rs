//! Village architecture. Everything is modelled at the joiner's bench in local
//! metres. Repeated joinery is shared, floor plans and elevations are individual.
use crate::mesh::*;
use glam::*;
use std::f32::consts::{FRAC_PI_2, PI, TAU};

mod detail;
mod houses;
mod roofs;
mod washhouse;
mod well;

const OAK: u32 = 0x9e653d;
const OILED: u32 = 0x784a30;
const BEAM: u32 = 0x825938;
const HONEY: u32 = 0xbf8451;
const IRON: u32 = 0x403b36;
const RUST: u32 = 0x71543c;
const LIME: u32 = 0xf7deb1;
const FIELD: u32 = 0xbaa999;
const CLAY: u32 = 0xdf7249;
const X: Vec3 = Vec3::X;
const Y: Vec3 = Vec3::Y;
const Z: Vec3 = Vec3::Z;

pub fn build(m: &mut Mesh) {
    assemble(m, false);
}

const INCLINE: f32 = 0.443;
pub fn sheet() -> (Mesh, Mesh, crate::trees::Forest) {
    let mut m = Mesh::default();
    assemble(&mut m, true);
    m.finish_range(0);
    m.quad(
        vec3(-42., 0., -42.),
        vec3(-42., 0., 42.),
        vec3(42., 0., 42.),
        vec3(42., 0., -42.),
        Vec3::ONE,
        Mat::Backdrop,
    );
    (m, Mesh::default(), crate::trees::Forest::default())
}
pub fn study_camera() -> crate::camera::Camera {
    let mut cam = crate::camera::Camera::orbit(vec3(0., 0., -7.7), 52., 0., INCLINE);
    cam.ortho_width = Some(27.20);
    cam
}
// The review plate reuses precisely the same builders, random sequence and UVs
// as the village. Alter only placement, angle and one uniform scale per item.
fn assemble(m: &mut Mesh, sheet: bool) {
    let mut boundaries = vec![m.vertices.len()];
    let mut s = Shop {
        m,
        rng: Rng::new(6_305),
    };
    s.at(vec3(3.96, 1.05, -4.86), -0.265, |s| s.cottage());
    boundaries.push(s.m.vertices.len());
    s.at(vec3(-5.21, 1.54, -7.61), 0.415, |s| s.shed());
    boundaries.push(s.m.vertices.len());
    s.at(vec3(-7.25, 1.02, 1.4), 0., |s| s.washhouse());
    if sheet {
        let point = |x: f32, z: f32| {
            V::new(
                vec3(-7.25 + x, 1.029, 1.4 + z),
                Y,
                vec2(x, z),
                rgb(0x9db94b),
                Mat::Grass,
            )
            .data(vec4(1., 0.9, 0., 0.))
        };
        for i in 0..28 {
            let rim = |j: usize| {
                let (a, b) = (TAU * j as f32 / 28.).sin_cos();
                point(
                    1.68 * a.signum() * a.abs().powf(0.49),
                    1.43 * b.signum() * b.abs().powf(0.49),
                )
            };
            s.m.tri(point(0., 0.), rim(i), rim(i + 1));
        }
    }
    boundaries.push(s.m.vertices.len());
    s.at(vec3(-9.61, 1.94, -13.34), 0.59, |s| s.guildhall());
    boundaries.push(s.m.vertices.len());
    s.at(vec3(9.37, 1.90, -13.26), -0.73, |s| s.farm());
    if sheet {
        crate::meadow::garden(s.m, &mut Rng::new(612), true);
    }
    boundaries.push(s.m.vertices.len());
    s.at(vec3(0.5, 2.32, -17.35), -0.12, |s| s.loft_house());
    boundaries.push(s.m.vertices.len());
    s.at(vec3(0., 1.45, -8.85), 0., |s| s.well());
    if !sheet {
        return;
    }
    crate::landmarks::paving(s.m, &mut Rng::new(8230), true);
    boundaries.push(s.m.vertices.len());
    let (sn, cs) = INCLINE.sin_cos();
    // x,y in the plate, maximum width and height, yaw relative to current
    for (i, (x, y, w, h, yaw)) in [
        (9.16, 3.92, 7.39, 5.77, -0.316),
        (2.68, 3.91, 4.36, 4.91, 0.255),
        (-9.12, 3.91, 7.42, 5.52, 0.637),
        (-9.04, -3.41, 7.24, 7.04, 0.03),
        (8.33, -3.51, 8.82, 6.41, 0.052),
        (-0.59, -3.45, 7.91, 7.12, 0.384),
        (-2.19, 3.93, 4.68, 4.42, 0.457),
    ]
    .into_iter()
    .enumerate()
    {
        let part = &mut s.m.vertices[boundaries[i]..boundaries[i + 1]];
        let turn = Quat::from_rotation_y(yaw);
        let mut min = Vec3::splat(f32::INFINITY);
        let mut max = -min;
        for v in &mut *part {
            let p = turn * Vec3::from(v.p);
            let q = vec3(p.x, p.y * cs - p.z * sn, p.y);
            min = min.min(q);
            max = max.max(q);
            v.p = p.to_array();
            v.n = (turn * Vec3::from(v.n)).to_array();
        }
        let mid = (max + min) * 0.5;
        let scale = (w / (max.x - min.x)).min(h / (max.y - min.y));
        let floor = [1.05, 1.54, 1.02, 1.94, 1.90, 2.32, 1.45][i];
        let offset = vec3(
            x - scale * mid.x,
            -floor * scale,
            -7.7 + (scale * (mid.y - floor * cs) - y) / sn,
        );
        for v in part {
            v.p = (Vec3::from(v.p) * scale + offset).to_array();
        }
    }
}

struct Shop<'a> {
    m: &'a mut Mesh,
    rng: Rng,
}

impl Shop<'_> {
    fn place(&mut self, p: Vec3, q: Quat, make: impl FnOnce(&mut Self)) {
        let start = self.m.vertices.len();
        make(self);
        for v in &mut self.m.vertices[start..] {
            v.p = (q * Vec3::from_array(v.p) + p).to_array();
            v.n = (q * Vec3::from_array(v.n)).to_array();
        }
    }
    fn at(&mut self, p: Vec3, yaw: f32, make: impl FnOnce(&mut Self)) {
        self.place(p, Quat::from_rotation_y(yaw), make);
    }
    fn r(&mut self, lo: f32, hi: f32) -> f32 {
        self.rng.range(lo, hi)
    }
    fn patina(&mut self, c: u32, amount: f32) -> Vec3 {
        let warm = self.r(-amount, amount) * 0.58;
        rgb(c) * self.r(1. - amount, 1. + amount) * vec3(1. + warm * 0.44, 1., 1. - warm)
    }
    fn block(&mut self, p: Vec3, size: Vec3, c: u32, mat: Mat) {
        self.m.block(p, size, Quat::IDENTITY, rgb(c), mat);
    }
    // Choose a longitudinal axis explicitly for square-section beams, and the
    // longest dimension for boards. Local +Y carries the grain.
    fn board(&mut self, p: Vec3, size: Vec3, c: u32) {
        let (rot, s) = if size.y >= size.x.max(size.z) {
            (Quat::IDENTITY, size)
        } else if size.x >= size.z {
            (Quat::from_rotation_z(-FRAC_PI_2), size.yxz())
        } else {
            (Quat::from_rotation_x(FRAC_PI_2), size.xzy())
        };
        let stain = self.patina(c, 0.055);
        self.m.block(p, s, rot, stain, Mat::Wood);
    }
    fn beam(&mut self, a: Vec3, b: Vec3, w: f32, h: f32, c: u32) {
        let stain = self.patina(c, 0.056);
        self.m.beam(a, b, w, h, stain, Mat::Wood);
    }
    fn round(&mut self, a: Vec3, b: Vec3, r: f32, c: u32, mat: Mat) {
        self.m
            .cylinder(a, b, r, r, if r < 0.031 { 7 } else { 12 }, rgb(c), mat);
    }
    fn nail(&mut self, p: Vec3, r: f32) {
        self.m.cylinder(
            p - Z * 0.004,
            p + Z * 0.008,
            r,
            r * 0.76,
            6,
            rgb(IRON),
            Mat::Metal,
        );
    }

    // Tubular sweeps with shared end rings, including bent iron, rope and hoops.
    // Axis vectors are parallel transported to prevent flips at vertical bends.
    fn tube(&mut self, points: &[Vec3], radius: f32, sides: usize, c: u32, mat: Mat) {
        let len = points.len();
        let closed = points[0].distance_squared(points[len - 1]) < 1e-8;
        let direction = |i: usize| {
            let prev = if i == 0 {
                if closed { len - 2 } else { 0 }
            } else {
                i - 1
            };
            let next = if i + 1 == len {
                if closed { 1 } else { i }
            } else {
                i + 1
            };
            (points[next] - points[prev]).normalize()
        };
        let mut u = direction(0).any_orthonormal_vector();
        let mut t = 0.;
        let mut last = Vec::new();
        for i in 0..len {
            let axis = direction(i);
            let v = axis.cross(u).normalize();
            u = v.cross(axis);
            if i > 0 {
                t += points[i - 1].distance(points[i]);
            }
            let next = (0..=sides)
                .map(|k| {
                    let a = k as f32 * TAU / sides as f32;
                    let n = u * a.cos() + v * a.sin();
                    V::new(points[i] + n * radius, n, vec2(a * radius, t), rgb(c), mat)
                })
                .collect::<Vec<_>>();
            if i > 0 {
                for j in 0..sides {
                    self.m.panel([last[j], last[j + 1], next[j + 1], next[j]]);
                }
            }
            last = next;
        }
    }
    fn ring(&mut self, p: Vec3, u: Vec3, v: Vec3, r: f32, c: u32, mat: Mat) {
        let steps = if u.length() < 0.095 { 12 } else { 20 };
        let pts = (0..=steps)
            .map(|i| {
                let t = TAU * i as f32 / steps as f32;
                p + u * t.cos() + v * t.sin()
            })
            .collect::<Vec<_>>();
        self.tube(&pts, r, if r < 0.014 { 5 } else { 7 }, c, mat);
    }

    fn stone(&mut self, p: Vec3, size: Vec3, c: u32) {
        self.ashlar(p, size, c, Mat::Stone, 0.16);
    }

    // A chisel cut at each corner, two uneven courses of bevels, a pressed top
    // and soft normals on the arrises. No two stones share the same break.
    fn ashlar(&mut self, p: Vec3, size: Vec3, c: u32, mat: Mat, moss: f32) {
        let h = size * 0.5;
        let k = (h.min_element() * 0.28).min(0.049);
        let mut plan = [Vec3::ZERO; 8];
        for (i, (sx, sz)) in [(-1., -1.), (1., -1.), (1., 1.), (-1., 1.)]
            .into_iter()
            .enumerate()
        {
            let dx = vec3(sx * (h.x - k * self.r(0.68, 1.6)), 0., sz * h.z);
            let dz = vec3(sx * h.x, 0., sz * (h.z - k * self.r(0.68, 1.6)));
            plan[i * 2] = if i % 2 == 0 { dz } else { dx };
            plan[i * 2 + 1] = if i % 2 == 0 { dx } else { dz };
        }
        let color = self.patina(c, if mat == Mat::Brick { 0.123 } else { 0.088 });
        let data = vec4(
            self.r(0.07, 0.55),
            self.r(0.3, 1.) * moss,
            (moss - 0.31).max(0.),
            0.,
        );
        let uv0 = vec2(self.r(0., 3.), self.r(0., 3.));
        let mut rings = [[Vec3::ZERO; 8]; 4];
        let mut normals = [[Vec3::ZERO; 8]; 4];
        for i in 0..8 {
            let base = plan[i];
            let side = (plan[(i + 1) % 8] - plan[(i + 7) % 8]).cross(Y).normalize();
            let side = vec3(side.x, 0., side.z) * -1.;
            for j in 0..4 {
                let sy = if j < 2 { -1. } else { 1. };
                let rim = if j == 0 || j == 3 { 1. } else { 0. };
                let rim_width = k * self.r(0.42, 0.91);
                let q = base * (Vec3::ONE - vec3(1. / h.x, 0., 1. / h.z) * rim * rim_width);
                rings[j][i] = q
                    + vec3(self.r(-0.15, 0.15), 0., self.r(-0.14, 0.14)) * k
                    + Y * sy * (h.y - (1. - rim) * k * self.r(0.47, 1.1));
                normals[j][i] = (side + sy * Y * (0.26 + rim * 1.46)).normalize();
            }
        }
        for j in 0..3 {
            for i in 0..8 {
                let n = (i + 1) % 8;
                let a = rings[j][i];
                let face = (rings[j + 1][i] - a)
                    .cross(rings[j][n] - a)
                    .normalize_or_zero();
                let pick = |i: usize, j: usize| {
                    let q = rings[j][i];
                    let normal = face.lerp(normals[j][i], 0.46).normalize_or_zero();
                    let uv = vec2(q.x + q.z * 0.89, q.y + 0.16 * q.z);
                    V::new(p + q, normal, uv + uv0, color, mat).data(data)
                };
                self.m
                    .panel([pick(i, j), pick(i, j + 1), pick(n, j + 1), pick(n, j)]);
            }
        }
        for (j, sy) in [(0, -1.), (3, 1.)] {
            let pick = |i: usize| {
                let q = rings[j][i];
                V::new(p + q, Y * sy, q.xz() + uv0, color, mat).data(data)
            };
            for i in 2..8 {
                if j == 0 {
                    self.m.tri(pick(0), pick(i - 1), pick(i));
                } else {
                    self.m.tri(pick(0), pick(i), pick(i - 1));
                }
            }
        }
    }
    // Break a stone course into differently sized blocks with alternating joints.
    fn joints(&mut self, x0: f32, x1: f32, pitch: f32, odd: bool) -> Vec<(f32, f32)> {
        let span = x1 - x0;
        let count = (span / pitch).round().max(1.) as usize;
        let mut out = Vec::new();
        let mut a = x0;
        for i in 1..count {
            let stagger = if odd { -0.21 } else { 0.21 };
            let b = x0 + span * (i as f32 + stagger + self.r(-0.15, 0.15)) / count as f32;
            out.push(((a + b) * 0.5, b - a));
            a = b;
        }
        out.push(((a + x1) * 0.5, x1 - a));
        out
    }
    #[allow(clippy::too_many_arguments)]
    fn course(&mut self, x0: f32, x1: f32, p: f32, y: f32, h: f32, depth: f32, odd: bool, c: u32) {
        for (x, w) in self.joints(x0, x1, p, odd) {
            let set = self.r(-0.014, 0.014);
            let moss = if y < 0.28 { 0.55 } else { 0.11 };
            self.ashlar(
                vec3(x, y, set),
                vec3(w - 0.004, h - 0.002, depth),
                c,
                Mat::Stone,
                moss,
            );
        }
    }
    fn plinth(&mut self, w: f32, d: f32, cap: f32, n: usize, c: u32) {
        self.block(
            vec3(0., (cap - 0.48) * 0.5, 0.),
            vec3(2. * w + 0.034, cap + 0.42, 2. * d + 0.034),
            0x887869,
            Mat::Stone,
        );
        let h = (cap + 0.126) / n as f32;
        for i in 0..n {
            let y = cap - (i as f32 + 0.5) * h;
            let wide = i % 2 == 0;
            for sign in [-1., 1.] {
                let ex = if wide { w + 0.09 } else { w - 0.136 };
                let ez = if wide { d - 0.136 } else { d + 0.09 };
                self.at(vec3(0., 0., sign * (d - 0.023)), 0., |s| {
                    s.course(-ex, ex, 0.51, y, h, 0.224, wide, c)
                });
                self.at(vec3(sign * (w - 0.023), 0., 0.), FRAC_PI_2, |s| {
                    s.course(-ez, ez, 0.51, y, h, 0.224, wide, c)
                });
            }
        }
    }
    // Vertical tint gradients continue through the plaster texture so eaves,
    // ground damp and small spalls remain local to their construction details.
    fn render(&mut self, half: f32, bottom: f32, top: f32, c: u32) {
        let rows = [
            (bottom, 0.79, 0.37, 0.46, 0.88),
            (bottom + 0.15, 0.53, 0.19, 0.26, 0.98),
            (bottom + 0.44, 0.24, 0.04, 0.06, 1.),
            (top - 0.24, 0.16, 0., 0., 1.),
            (top, 0.36, 0.07, 0.04, 0.81),
        ];
        for pair in rows.windows(2) {
            let point = |x: f32, (y, a, m, d, t): (f32, f32, f32, f32, f32)| {
                V::new(vec3(x, y, 0.), Z, vec2(x, y), rgb(c) * t, Mat::Plaster)
                    .data(vec4(a, m, d, 0.))
            };
            self.m.panel([
                point(-half, pair[0]),
                point(half, pair[0]),
                point(half, pair[1]),
                point(-half, pair[1]),
            ]);
        }
    }
    fn walls(&mut self, w: f32, d: f32, bottom: f32, top: f32, c: u32) {
        for (yaw, extent, run) in [
            (0., d, w),
            (PI, d, w),
            (FRAC_PI_2, w, d),
            (-FRAC_PI_2, w, d),
        ] {
            self.at(Quat::from_rotation_y(yaw) * Z * extent, yaw, |s| {
                s.render(run, bottom, top, c)
            });
        }
        for x in [-w, w] {
            for z in [-d, d] {
                self.board(
                    vec3(x, (top + bottom) * 0.5, z),
                    vec3(0.146, top - bottom + 0.04, 0.148),
                    BEAM,
                );
            }
        }
    }
    fn split(&mut self, p: Vec3, half: Vec2, base: u32) {
        let count = 13;
        let mut rim = Vec::new();
        for i in 0..count {
            let angle = TAU * i as f32 / count as f32;
            let d = self.r(0.61, 1.21) * vec2(angle.cos(), angle.sin()) * half;
            rim.push(vec3(d.x, d.y + 0.18 * d.x, 0.));
        }
        let color = self.patina(base, 0.08);
        for i in 0..count {
            let a = rim[i];
            let b = rim[(i + 1) % count];
            self.m.face(p, p + a, p + b, color, Mat::Plaster);
            self.m.quad(
                p + a,
                p + a * 1.105 + Z * 0.001,
                p + b * 1.105 + Z * 0.001,
                p + b,
                color * 1.22,
                Mat::Plaster,
            );
        }
    }
    fn chips(&mut self, x0: f32, x1: f32, y: f32, n: usize) {
        for _ in 0..n {
            let x = self.r(x0, x1);
            let q = self.r(0.021, 0.116);
            let z = self.r(0.002, 0.005);
            let p = vec3(x, y + self.r(-0.047, 0.155), z);
            self.split(p, vec2(q, q * 0.68), 0xb28963);
            if q > 0.073 {
                self.split(
                    p + vec3(q * 1.38, q * 0.4, 0.0016),
                    vec2(q * 0.22, q * 0.3),
                    0xba946e,
                );
            }
        }
    }
}
