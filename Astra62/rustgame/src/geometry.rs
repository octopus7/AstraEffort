use macroquad::prelude::*;
use std::f32::consts::{PI, TAU};

pub fn rgb(hex: u32) -> Color {
    Color::from_rgba((hex >> 16) as u8, (hex >> 8) as u8, hex as u8, 255)
}
pub fn mix(a: Color, b: Color, t: f32) -> Color {
    let t = t.clamp(0., 1.);
    Color::new(
        a.r + (b.r - a.r) * t,
        a.g + (b.g - a.g) * t,
        a.b + (b.b - a.b) * t,
        1.,
    )
}
pub fn tint(c: Color, s: f32) -> Color {
    Color::new((c.r * s).min(1.), (c.g * s).min(1.), (c.b * s).min(1.), c.a)
}
pub fn lit(c: Color, normal: Vec3) -> Color {
    let n = normal.normalize_or_zero();
    let sun = n.dot(vec3(-0.48, 0.83, 0.29)).max(0.);
    mix(
        tint(c, 0.78 + 0.25 * sun + 0.05 * n.y),
        rgb(0x6a777b),
        0.19 * (1. - sun),
    )
}

// The shader uses normal.w as the displacement amplitude. Rigid geometry gets zero.
pub fn vert(p: Vec3, c: Color, wind: f32) -> Vertex {
    let mut v = Vertex::new2(p, Vec2::ZERO, c);
    v.normal.w = wind;
    v
}
#[derive(Default)]
pub struct Geometry {
    parts: Vec<Mesh>,
    finish: Option<Finish>,
}
#[derive(Clone, Copy)]
pub enum Finish {
    Limewash,
    Timber,
    Stone,
    Tile,
}
impl Geometry {
    pub fn surfaced(&mut self, finish: Finish, draw: impl FnOnce(&mut Self)) {
        let previous = self.finish.replace(finish);
        draw(self);
        self.finish = previous;
    }
    pub fn faced_block(&mut self, center: Vec3, size: Vec3, c: Color, finish: Finish) {
        self.surfaced(finish, |g| g.block(center, size, c));
    }
    pub fn meshes(&self) -> &[Mesh] {
        &self.parts
    }
    pub fn branch(&mut self, a: Vec3, b: Vec3, r0: f32, r1: f32, color: Color) {
        let axis = (b - a).normalize();
        let u = axis
            .cross(if axis.z.abs() < 0.9 { Vec3::Z } else { Vec3::X })
            .normalize();
        let v = axis.cross(u);
        let radial = |i: usize| {
            let angle = TAU * (i % 8) as f32 / 8.;
            u * angle.cos() + v * angle.sin()
        };
        for i in 0..8 {
            let n = radial(i);
            let m = radial(i + 1);
            self.quad(
                a + n * r0,
                a + m * r0,
                b + m * r1,
                b + n * r1,
                lit(color, n + m),
            );
            self.face(b, b + n * r1, b + m * r1, lit(color, axis));
        }
    }
    pub fn tri(&mut self, mut vertices: [Vertex; 3]) {
        if let Some(finish) = self.finish {
            let [a, b, c] = vertices.map(|v| v.position);
            let normal = (b - a).cross(c - a).abs();
            for vertex in &mut vertices {
                let p = vertex.position;
                vertex.uv = if normal.y > normal.x.max(normal.z) {
                    vec2(p.x, p.z)
                } else if normal.x > normal.z {
                    vec2(p.z, p.y)
                } else {
                    vec2(p.x, p.y)
                };
                vertex.normal.x = match finish {
                    Finish::Limewash => -1.,
                    Finish::Timber => -2.,
                    Finish::Stone => -3.,
                    Finish::Tile => -4.,
                };
                vertex.normal.y = p.y - crate::terrain::height(p.x, p.z);
            }
        }
        if self
            .parts
            .last()
            .is_none_or(|m| m.vertices.len() + 3 > 30000)
        {
            self.parts.push(Mesh {
                vertices: Vec::new(),
                indices: Vec::new(),
                texture: None,
            });
        }
        let m = self.parts.last_mut().unwrap();
        let i = m.vertices.len() as u16;
        m.indices.extend([i, i + 1, i + 2]);
        m.vertices.extend(vertices);
    }
    pub fn face(&mut self, a: Vec3, b: Vec3, c: Vec3, color: Color) {
        self.tri([vert(a, color, 0.), vert(b, color, 0.), vert(c, color, 0.)]);
    }
    pub fn quad(&mut self, a: Vec3, b: Vec3, c: Vec3, d: Vec3, color: Color) {
        self.face(a, b, c, color);
        self.face(a, c, d, color);
    }
    pub fn block(&mut self, center: Vec3, size: Vec3, c: Color) {
        self.timber(
            center - Vec3::Y * size.y * 0.5,
            center + Vec3::Y * size.y * 0.5,
            size.x,
            size.z,
            c,
        );
    }
    pub fn timber(&mut self, a: Vec3, b: Vec3, width: f32, depth: f32, c: Color) {
        let axis = (b - a).normalize();
        let guide = if axis.y.abs() > 0.95 {
            Vec3::Z
        } else {
            Vec3::Y
        };
        let u = axis.cross(guide).normalize() * width * 0.5;
        let v = u.normalize().cross(axis) * depth * 0.5;
        let corners = [u + v, v - u, -u - v, u - v];
        for i in 0..4 {
            let j = (i + 1) % 4;
            self.quad(
                a + corners[i],
                a + corners[j],
                b + corners[j],
                b + corners[i],
                lit(c, corners[i] + corners[j]),
            );
        }
        self.quad(
            b + corners[0],
            b + corners[1],
            b + corners[2],
            b + corners[3],
            lit(c, axis),
        );
        self.quad(
            a + corners[0],
            a + corners[1],
            a + corners[2],
            a + corners[3],
            lit(c, -axis),
        );
    }
    pub fn ellipsoid(
        &mut self,
        p: Vec3,
        r: Vec3,
        color: Color,
        seed: f32,
        wind: f32,
        sides: usize,
    ) {
        let rings = if sides > 7 { 6 } else { 4 };
        let point = |row: usize, col: usize| {
            let angle = TAU * (col % sides) as f32 / sides as f32 + seed + 0.18 * (row % 2) as f32;
            let lat = PI * row as f32 / rings as f32 - PI * 0.5;
            let n = vec3(lat.cos() * angle.cos(), lat.sin(), lat.cos() * angle.sin());
            let rough = 1. + 0.09 * (n.x * 5. + seed).sin() * (n.z * 7. - seed).cos();
            (p + r * n * rough, n)
        };
        for j in 0..rings {
            for i in 0..sides {
                let a = point(j, i);
                let b = point(j, i + 1);
                let c = point(j + 1, i + 1);
                let d = point(j + 1, i);
                for t in [[a, b, c], [a, c, d]] {
                    let n = (t[0].1 + t[1].1 + t[2].1).normalize_or_zero();
                    self.tri(
                        t.map(|(pos, normal)| vert(pos, lit(color, n.lerp(normal, 0.55)), wind)),
                    );
                }
            }
        }
    }
    pub fn draw(&self) {
        for m in &self.parts {
            draw_mesh(m);
        }
    }
}

pub struct Rng(u32);
impl Rng {
    pub fn new(seed: u32) -> Self {
        Self(seed)
    }
    pub fn unit(&mut self) -> f32 {
        self.0 = self.0.wrapping_mul(1664525).wrapping_add(1013904223);
        (self.0 >> 8) as f32 / 16777216.
    }
    pub fn range(&mut self, a: f32, b: f32) -> f32 {
        a + (b - a) * self.unit()
    }
}
