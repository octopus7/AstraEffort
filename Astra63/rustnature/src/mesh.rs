use glam::*;
use std::f32::consts::TAU;

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mat {
    Grass,
    Soil,
    Stone = 3,
    Bark,
    Wood,
    EndGrain,
    Plaster,
    Tile,
    Brick,
    Metal,
    Glass,
    Leaf,
    Blade,
    Flower,
    Moss,
    Water = 17,
    Foam,
    CutWater,
    Rope = 20,
    Fabric,
    WellWater,
    Path,
    Backdrop,
    Petal,
    Cloth = 26,
    CutEarth,
    Puddle = 28,
    Brass,
    Leather,
    Canvas,
    Enamel,
    LampGlass,
    Chart,
    Potion,
    Crystal,
    ClearGlass,
    Sand,
    Optic,
    Brew,
    Vinyl,
    Planet,
    Beacon,
    Sea,
    Sail,
    Signal,
    Fruit,
    Cotton,
    Latte,
    Pastry,
    Syrup,
    Gelato,
    Display,
    Neon,
    Photo,
    Flash,
    Straw,
    Marquee,
}

pub fn rgb(hex: u32) -> Vec3 {
    let [_, r, g, b] = hex.to_be_bytes();
    vec3(f32::from(r), f32::from(g), f32::from(b)) * (1.0 / 255.0)
}

pub fn smooth(a: f32, b: f32, x: f32) -> f32 {
    let u = ((x - a) / (b - a)).clamp(0., 1.);
    u * u * (3. - 2. * u)
}

pub struct Rng(u32);
impl Rng {
    pub fn new(seed: u32) -> Self {
        Self(seed.max(1))
    }
    pub fn unit(&mut self) -> f32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 17;
        self.0 ^= self.0 << 5;
        (self.0 >> 8) as f32 / 16777216.
    }
    pub fn range(&mut self, a: f32, b: f32) -> f32 {
        a + (b - a) * self.unit()
    }
}

#[derive(Clone, Copy)]
pub struct V {
    pub p: Vec3,
    pub n: Vec3,
    pub uv: Vec2,
    pub color: Vec3,
    pub mat: Mat,
    pub motion: Vec4,
    pub data: Vec4,
}

impl V {
    pub fn new(p: Vec3, n: Vec3, uv: Vec2, color: Vec3, mat: Mat) -> Self {
        Self {
            p,
            n,
            uv,
            color,
            mat,
            motion: Vec4::ZERO,
            data: Vec4::ZERO,
        }
    }
    pub fn motion(mut self, v: Vec4) -> Self {
        self.motion = v;
        self
    }
    pub fn data(mut self, v: Vec4) -> Self {
        self.data = v;
        self
    }
}

// Author explicit triangle corners. The GPU upload only shares vertices with
// identical bytes and compatible wireframe coordinates.
#[derive(Clone, Copy, bytemuck::Pod, bytemuck::Zeroable)]
#[repr(C)]
pub struct Packed {
    pub p: [f32; 3],
    pub n: [f32; 3],
    pub uv: [f32; 2],
    pub pigment: [u8; 4],
    pub motion: [f32; 4],
    pub data: [f32; 4],
}

impl From<V> for Packed {
    fn from(v: V) -> Self {
        let [r, g, b] = v.color.to_array().map(|x| (255. * x).round() as u8);
        Self {
            p: v.p.to_array(),
            n: v.n.to_array(),
            uv: v.uv.to_array(),
            pigment: [r, g, b, v.mat as u8],
            motion: v.motion.to_array(),
            data: v.data.to_array(),
        }
    }
}

#[derive(Default)]
pub struct Mesh {
    pub vertices: Vec<Packed>,
}

impl Mesh {
    // Small bevel corners may collapse when a local-space vertex is moved
    // to the final f32 world grid. Always compact complete triangles.
    pub fn finish_range(&mut self, first: usize) {
        let mut out = first;
        for i in (first..self.vertices.len()).step_by(3) {
            let p = |k: usize| Vec3::from(self.vertices[k].p);
            let cross = (p(i + 1) - p(i)).cross(p(i + 2) - p(i));
            if cross.length_squared() < 1e-19 {
                continue;
            }
            if i != out {
                self.vertices.copy_within(i..i + 3, out);
            }
            out += 3;
        }
        self.vertices.truncate(out);
    }
    pub fn tri(&mut self, a: V, b: V, c: V) {
        let cross = (b.p - a.p).cross(c.p - a.p);
        if cross.length_squared() < 1e-19 {
            return;
        }
        for mut v in [a, b, c] {
            if v.n.length_squared() < 1e-10 {
                v.n = cross.normalize();
            }
            self.vertices.push(v.into());
        }
    }

    pub fn face(&mut self, a: Vec3, b: Vec3, c: Vec3, color: Vec3, mat: Mat) {
        let n = (b - a).cross(c - a).normalize_or_zero();
        let abs = n.abs();
        let [a, b, c] = [a, b, c].map(|p| {
            let uv = if abs.y > abs.x.max(abs.z) {
                p.xz()
            } else if abs.x > abs.z {
                p.zy()
            } else {
                p.xy()
            };
            V::new(p, n, uv, color, mat)
        });
        self.tri(a, b, c);
    }

    pub fn quad(&mut self, a: Vec3, b: Vec3, c: Vec3, d: Vec3, color: Vec3, mat: Mat) {
        self.face(a, b, c, color, mat);
        self.face(a, c, d, color, mat);
    }

    pub fn panel(&mut self, q: [V; 4]) {
        self.tri(q[0], q[1], q[2]);
        self.tri(q[0], q[2], q[3]);
    }

    // Four eased arrises let even a slim post catch a warm stripe of sunlight.
    pub fn block(&mut self, center: Vec3, size: Vec3, rotation: Quat, color: Vec3, mat: Mat) {
        let h = size.abs() * 0.5;
        let bevel = (h.x.min(h.z) * 0.145).min(0.021);
        let (x, z) = (h.x, h.z);
        let corners = [
            vec2(-x + bevel, -z),
            vec2(x - bevel, -z),
            vec2(x, -z + bevel),
            vec2(x, z - bevel),
            vec2(x - bevel, z),
            vec2(-x + bevel, z),
            vec2(-x, z - bevel),
            vec2(-x, -z + bevel),
        ];
        let origin = vec2(
            center.x * 0.39 + center.z * 0.17,
            center.y + center.z * 0.63,
        );
        let pt = |q: Vec2, y: f32| center + rotation * vec3(q.x, y, q.y);
        let mut u = 0.;
        let end = if mat == Mat::Wood { Mat::EndGrain } else { mat };
        for i in 0..8 {
            let a = corners[i];
            let b = corners[(i + 1) % 8];
            let delta = b - a;
            let len = delta.length();
            let n = rotation * vec3(delta.y, 0., -delta.x).normalize_or_zero();
            let side = |q, y, s| V::new(pt(q, y), n, origin + vec2(s, y), color, mat);
            self.panel([
                side(a, -h.y, u),
                side(a, h.y, u),
                side(b, h.y, u + len),
                side(b, -h.y, u + len),
            ]);
            for sign in [-1., 1.] {
                let tip = |q| V::new(pt(q, h.y * sign), rotation * Vec3::Y * sign, q, color, end);
                self.tri(tip(Vec2::ZERO), tip(a), tip(b));
            }
            u += len;
        }
    }
    pub fn beam(&mut self, a: Vec3, b: Vec3, width: f32, depth: f32, color: Vec3, mat: Mat) {
        let axis = b - a;
        if axis.length_squared() < 1e-10 {
            return;
        }
        let y = axis.normalize();
        let x = if y.y.abs() > 0.995 {
            vec3(y.y, -y.x, 0.)
        } else {
            y.cross(Vec3::Y)
        }
        .normalize();
        let rot = Quat::from_mat3(&Mat3::from_cols(x, y, x.cross(y)));
        self.block(
            (a + b) * 0.5,
            vec3(width, axis.length(), depth),
            rot,
            color,
            mat,
        );
    }
    #[allow(clippy::too_many_arguments)]
    pub fn cylinder(
        &mut self,
        a: Vec3,
        b: Vec3,
        r0: f32,
        r1: f32,
        sides: usize,
        color: Vec3,
        mat: Mat,
    ) {
        let d = (b - a).length();
        if d < 1e-6 {
            return;
        }
        let axis = (b - a) / d;
        let (u, v) = axis.any_orthonormal_pair();
        let radial = |i: usize| {
            let (s, c) = (TAU * ((i % sides) as f32 / sides as f32)).sin_cos();
            u * c + v * s
        };
        let end = if mat == Mat::Wood { Mat::EndGrain } else { mat };
        for i in 0..sides {
            let side = |k: usize, t: f32| {
                let dir = radial(k);
                let n = (dir + axis * ((r0 - r1) / d)).normalize();
                V::new(
                    a.lerp(b, t) + dir * r0.lerp(r1, t),
                    n,
                    vec2(k as f32 * TAU * r0.max(r1) / sides as f32, t * d),
                    color,
                    mat,
                )
            };
            self.panel([side(i, 0.), side(i + 1, 0.), side(i + 1, 1.), side(i, 1.)]);
            for (center, n, r) in [(a, -axis, r0), (b, axis, r1)] {
                let tip = |j: usize| {
                    let q = radial(j) * r;
                    V::new(center + q, n, vec2(q.dot(u), q.dot(v)), color, end)
                };
                self.tri(
                    V::new(center, n, Vec2::ZERO, color, end),
                    tip(i),
                    tip(i + 1),
                );
            }
        }
    }

    // A compressed, asymmetrical stone cut from an irregular ellipsoid.
    pub fn rock(
        &mut self,
        center: Vec3,
        radii: Vec3,
        rotation: Quat,
        seed: f32,
        color: Vec3,
        mat: Mat,
    ) {
        let large = radii.max_element() > 0.33;
        let sectors = if large { 13 } else { 8 };
        let rings = if large { 7 } else { 4 };
        let skew = vec3(0.15 * (seed * 1.03).sin(), 0., 0.2 * (seed * 1.89).cos());
        let point = |i: usize, j: usize| {
            let t = j as f32 / rings as f32;
            let ang = TAU * (i % sectors) as f32 / sectors as f32
                + seed * 0.41
                + 0.28 * (t * 5. + seed).sin();
            let (s, c) = ang.sin_cos();
            let (y, h) = ((t - 0.5) * TAU * 0.5).sin_cos();
            let q = vec3(c * h, y, s * h);
            let q = q.signum() * q.abs().powf(0.81 + 0.125 * seed.sin());
            let facets = 1.
                + 0.095 * (ang * 3. + seed + t).sin()
                + 0.06 * (ang * 5. - seed * 1.79 + t * 4.).sin();
            let mut shape = q * vec3(facets, 1., facets) + skew * y;
            shape.y += h * (0.125 * (ang * 2. + seed).sin() + 0.075 * (ang * 4.3 + seed).cos());
            shape.y = shape
                .y
                .min(0.915 + 0.116 * shape.x - 0.042 * shape.z)
                .max(-0.79);
            let n = rotation * (q / radii.max(Vec3::splat(0.001))).normalize_or_zero();
            let p = center + rotation * (shape * radii);
            (p, n)
        };
        for j in 0..rings {
            let mut prev = [point(0, j), point(0, j + 1)];
            for i in 1..=sectors {
                let next = [point(i, j), point(i, j + 1)];
                for [a, b, c] in [[prev[0], prev[1], next[1]], [prev[0], next[1], next[0]]] {
                    let mut plane = (b.0 - a.0).cross(c.0 - a.0).normalize_or_zero();
                    if plane.dot(a.1 + b.1 + c.1) < 0. {
                        plane = -plane;
                    }
                    let [a, b, c] = [a, b, c].map(|(p, n)| {
                        let n = n.lerp(plane, 0.38).normalize_or_zero();
                        V::new(
                            p,
                            n,
                            vec2(p.x + 0.44 * p.z, p.y + p.z * 0.72) + seed,
                            color,
                            mat,
                        )
                    });
                    self.tri(a, b, c);
                }
                prev = next;
            }
        }
    }
}
