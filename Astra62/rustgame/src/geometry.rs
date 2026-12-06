use macroquad::prelude::*;
mod static_mesh;
pub use static_mesh::StaticModel;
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
    let sky = n.y * 0.5 + 0.5;
    let ambient = mix(
        tint(c, 0.81 + 0.092 * sky + 0.19 * sun),
        rgb(0x8c9590),
        0.085 * (1. - sun),
    );
    Color::new(
        (ambient.r + 0.023 * sun).min(1.),
        (ambient.g + 0.015 * sun).min(1.),
        (ambient.b + 0.005 * sun).min(1.),
        c.a,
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
    wood_frame: Option<(Vec3, Vec3)>,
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
        if matches!(finish, Finish::Timber) {
            let axis = if size.x > size.y.max(size.z) {
                Vec3::X
            } else if size.z > size.y {
                Vec3::Z
            } else {
                Vec3::Y
            };
            self.wood(center, axis, |g| g.block(center, size, c));
        } else {
            self.surfaced(finish, |g| g.block(center, size, c));
        }
    }
    pub fn wood(&mut self, center: Vec3, axis: Vec3, draw: impl FnOnce(&mut Self)) {
        let previous = self.wood_frame.replace((center, axis.normalize()));
        self.surfaced(Finish::Timber, draw);
        self.wood_frame = previous;
    }
    pub fn meshes(&self) -> &[Mesh] {
        &self.parts
    }
    // Cut back the corners and the top arris of each dressed block; the stone
    // still has a flat bed so courses can meet without a rounded floating gap.
    pub fn masonry(&mut self, center: Vec3, size: Vec3, c: Color, chip: f32) {
        let cap = chip.min(size.min_element() * 0.24);
        let hx = size.x * 0.5;
        let hz = size.z * 0.5;
        let hy = size.y * 0.5;
        let corners = [
            vec2(-hx + cap, -hz),
            vec2(hx - cap * 1.3, -hz),
            vec2(hx, -hz + cap * 0.9),
            vec2(hx, hz - cap * 1.3),
            vec2(hx - cap * 0.86, hz),
            vec2(-hx + cap * 1.2, hz),
            vec2(-hx, hz - cap),
            vec2(-hx, -hz + cap * 1.15),
        ];
        let rings = |i: usize| {
            let p = corners[i];
            let joint = cap * (0.78 + 0.26 * (center.x * 4.7 + i as f32 * 2.1).sin());
            let seed = center.x * 8.71 + center.y * 12.3 + center.z * 5.78;
            let crown = cap
                * (0.28 * (seed + p.x / hx * 1.3).sin() + 0.19 * (seed * 1.62 + p.y / hz).cos());
            let shift =
                cap * vec2((seed + i as f32 * 4.7).sin(), (seed + i as f32 * 5.2).cos()) * 0.35;
            [
                center + vec3(p.x - shift.x * 0.4, -hy, p.y - shift.y * 0.4),
                center + vec3(p.x + shift.x, hy - joint + crown, p.y + shift.y),
                center
                    + vec3(
                        p.x * (1. - cap * 0.55 / hx),
                        hy + crown,
                        p.y * (1. - cap * 0.55 / hz),
                    ),
            ]
        };
        self.surfaced(Finish::Stone, |g| {
            for i in 0..8 {
                let a = rings(i);
                let b = rings((i + 1) % 8);
                let outward = vec3(b[0].z - a[0].z, 0., a[0].x - b[0].x);
                let face = lit(c, outward);
                let [al, bl, br, ar] = [
                    vert(a[0], tint(face, 0.85), 0.),
                    vert(b[0], tint(face, 0.86), 0.),
                    vert(b[1], face, 0.),
                    vert(a[1], face, 0.),
                ];
                g.tri([al, bl, br]);
                g.tri([al, br, ar]);
                g.quad(
                    a[1],
                    b[1],
                    b[2],
                    a[2],
                    lit(c, outward.normalize() + Vec3::Y),
                );
                g.face(center + Vec3::Y * hy, a[2], b[2], lit(c, Vec3::Y));
                g.face(center - Vec3::Y * hy, b[0], a[0], lit(c, -Vec3::Y));
            }
        });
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
        let [a, b, c] = vertices.map(|v| v.position);
        let cross = (b - a).cross(c - a);
        // Ends of tapering surfaces can meet at a single point. A collapsed
        // triangle has no raster coverage and cannot define a material frame.
        if cross.length_squared() < 1e-18 {
            return;
        }
        if let Some(finish) = self.finish {
            let normal = cross.abs();
            let face = cross.normalize();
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
                if let Some((center, axis)) = self.wood_frame {
                    let local = p - center;
                    if face.dot(axis).abs() > 0.88 {
                        let guide = if axis.y.abs() > 0.9 { Vec3::Z } else { Vec3::Y };
                        let u = axis.cross(guide).normalize();
                        vertex.uv = vec2(local.dot(u), local.dot(axis.cross(u)));
                        vertex.normal.x = -5.;
                    } else {
                        let offset = vec2(
                            (center.x * 8.3 + center.z * 6.7).sin(),
                            (center.z * 2.1 + center.y * 7.9).cos(),
                        );
                        vertex.uv =
                            vec2(local.dot(axis.cross(face).normalize()), local.dot(axis)) + offset;
                    }
                }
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
#[cfg(test)]
mod tests;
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
