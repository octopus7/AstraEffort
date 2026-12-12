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

/// Keep the joiner's original random stream and order. Extract each work
/// separately so its construction pivot and UVs never depend on the gallery.
pub fn models() -> Vec<crate::catalog::Model> {
    use crate::catalog::Model;
    let mut items = Vec::new();
    let mut s = Shop {
        m: &mut Mesh::default(),
        rng: Rng::new(6305),
    };
    let mut take = |s: &mut Shop<'_>, name: &str, yaw, pitch| {
        items.push(
            Model::new(name, std::mem::take(s.m))
                .ground(0.)
                .view(yaw, pitch),
        );
    };
    s.cottage();
    take(&mut s, "Cottage", 0.58, 0.37);
    s.shed();
    take(&mut s, "Tool shed", -0.66, 0.37);
    s.washhouse();
    take(&mut s, "Washhouse ruins", -0.64, 0.42);
    s.guildhall();
    take(&mut s, "Timber hall", -0.62, 0.34);
    s.farm();
    take(&mut s, "Farmhouse", 0.68, 0.36);
    s.loft_house();
    take(&mut s, "Loft house", -0.32, 0.36);
    // The swinging bucket's pivot is expressed in the source well's space.
    s.at(vec3(0., 1.45, -8.85), 0., |s| s.well());
    items.push(
        Model::new("Covered well", std::mem::take(s.m))
            .ground(1.45)
            .view(-0.16, 0.33),
    );
    crate::landmarks::bridge(s.m, &mut Rng::new(8230));
    items.push(Model::new("Footbridge", std::mem::take(s.m)).view(0.61, 0.46));
    items
}

pub fn objects() -> Vec<crate::catalog::Model> {
    let mut items = Vec::new();
    let mut s = Shop {
        m: &mut Mesh::default(),
        rng: Rng::new(6305),
    };
    let mut take = |s: &mut Shop<'_>, name: &str, yaw, pitch| {
        items.push(crate::catalog::Model::new(name, std::mem::take(s.m)).view(yaw, pitch));
    };
    s.cooper(Vec3::ZERO, 0.31, 0.82, false, false);
    take(&mut s, "Oak barrel", -0.38, 0.41);
    s.cooper(Vec3::ZERO, 0.18, 0.31, true, true);
    take(&mut s, "Well bucket", 0.55, 0.41);
    s.tub(Vec3::ZERO);
    take(&mut s, "Flower tub", -0.49, 0.49);
    s.lantern(Vec3::ZERO);
    take(&mut s, "Lantern", 0.58, 0.27);
    s.planter(Vec3::ZERO, 0.83);
    take(&mut s, "Window box", 0.43, 0.32);
    s.ivy(Vec3::ZERO, 1.25, 0.38, 7);
    take(&mut s, "Climbing ivy", -0.35, 0.27);
    crate::washline::build(s.m);
    take(&mut s, "Clothesline", 0.18, 0.26);
    crate::washline::basket(s.m);
    take(&mut s, "Linen hamper", 0.24, 0.39);
    crate::landmarks::rail(s.m);
    take(&mut s, "Split rail", 0.47, 0.27);
    crate::landmarks::paving(s.m, &mut s.rng);
    take(&mut s, "Flagstones", 0.2, 0.72);
    s.door(1.08, 1.87, detail::Door::Round, OAK);
    take(&mut s, "Round door", 0.40, 0.22);
    s.window(Vec3::ZERO, 0.85, 1.06, 0x4a8874, true, true);
    take(&mut s, "Shutters", -0.39, 0.28);
    s.chimney(Vec3::ZERO, 0., 1.34, 0.54, 1);
    take(&mut s, "Chimney", 0.49, 0.40);
    items.splice(8..8, crate::props::exhibits());
    items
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
