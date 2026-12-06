use crate::geometry::{Geometry, lit, rgb, tint};
use crate::terrain::height;
use macroquad::prelude::*;

#[derive(Clone, Copy)]
pub(super) struct Site(pub Vec3, Mat2);

impl Site {
    pub fn seated(at: Vec2, w: f32, d: f32, yaw: f32) -> Self {
        let orientation = Mat2::from_angle(yaw);
        let mut level = f32::NEG_INFINITY;
        for x in [-w, 0., w] {
            for z in [-d, 0., d] {
                let place = at + orientation * vec2(x, z);
                level = level.max(height(place.x, place.y));
            }
        }
        Self(vec3(at.x, level + 0.085, at.y), orientation)
    }
    pub fn p(self, x: f32, y: f32, z: f32) -> Vec3 {
        self.0 + vec3(x, y, z)
    }
    fn world(self, authored: Vec3) -> Vec3 {
        let local = authored - self.0;
        let xz = self.1 * vec2(local.x, local.z);
        vec3(self.0.x + xz.x, authored.y, self.0.z + xz.y)
    }
    pub fn ground(self, authored: Vec3) -> f32 {
        let p = self.world(authored);
        height(p.x, p.z)
    }
    // Block tools author in the joiner's axes. Turn both the baked surface and
    // its timber grain together, retaining ground-relative damp at the final site.
    pub fn place(self, model: &Geometry, scene: &mut Geometry) {
        for mesh in model.meshes() {
            for tri in mesh.indices.as_chunks::<3>().0 {
                scene.tri(tri.map(|index| {
                    let mut v = mesh.vertices[index as usize];
                    v.position = self.world(v.position);
                    if v.normal.x < -0.5 {
                        v.normal.y = v.position.y - height(v.position.x, v.position.z);
                    }
                    v
                }));
            }
        }
    }
}

// A hand-hewn section has narrow catching arrises and a smaller end face.
// Width lies across a horizontal member, depth runs up through it.
pub(super) fn hewn(g: &mut Geometry, a: Vec3, b: Vec3, width: f32, depth: f32, c: Color) {
    let axis = (b - a).normalize();
    let guide = if axis.y.abs() > 0.94 {
        Vec3::Z
    } else {
        Vec3::Y
    };
    let u = axis.cross(guide).normalize();
    let v = u.cross(axis).normalize();
    let (w, h) = (width * 0.5, depth * 0.5);
    let cut = 0.19 * w.min(h);
    let corners = [
        (-w + cut, -h),
        (w - cut, -h),
        (w, -h + cut),
        (w, h - cut),
        (w - cut, h),
        (-w + cut, h),
        (-w, h - cut),
        (-w, -h + cut),
    ];
    let center = (a + b) * 0.5;
    g.wood(center, axis, |g| {
        for i in 0..8 {
            let j = (i + 1) % 8;
            let p = u * corners[i].0 + v * corners[i].1;
            let q = u * corners[j].0 + v * corners[j].1;
            let n = u * (corners[j].1 - corners[i].1) + v * (corners[i].0 - corners[j].0);
            let face = lit(c, n);
            let end_cut = cut.min(0.012);
            g.quad(
                a + p * 0.95,
                a + q * 0.95,
                a + axis * end_cut + q,
                a + axis * end_cut + p,
                lit(c, n.normalize() - axis * 0.5),
            );
            g.quad(
                a + axis * end_cut + p,
                a + axis * end_cut + q,
                b - axis * end_cut + q,
                b - axis * end_cut + p,
                face,
            );
            g.quad(
                b - axis * end_cut + p,
                b - axis * end_cut + q,
                b + q * 0.95,
                b + p * 0.95,
                lit(c, n.normalize() + axis * 0.5),
            );
            g.face(a, a + q * 0.95, a + p * 0.95, lit(c, -axis));
            g.face(b, b + p * 0.95, b + q * 0.95, lit(c, axis));
        }
    });
}

pub(super) fn vertical(g: &mut Geometry, bottom: Vec3, top: f32, w: f32, d: f32, c: u32) {
    hewn(g, bottom, bottom + Vec3::Y * top, w, d, rgb(c));
}

pub(super) fn iron(g: &mut Geometry, a: Vec3, b: Vec3, radius: f32, c: u32) {
    g.branch(a, b, radius, radius * 0.82, rgb(c));
}

// Broad, contiguous gradient across each reflection reads as one sky-lit window.
pub(super) fn glass(g: &mut Geometry, bottom_left: Vec3, w: f32, h: f32) {
    use crate::geometry::mix;
    use crate::geometry::vert;
    let horizon = [0.36, 0.42, 0.41, 0.49, 0.50, 0.46, 0.55, 0.50, 0.56];
    let sample = |col: usize, row: usize| {
        let x = col as f32 / (horizon.len() - 1) as f32;
        let edge = horizon[col];
        let (y, shade) = [
            (0., mix(rgb(0x456c58), rgb(0x577c6a), x)),
            (edge - 0.067, mix(rgb(0x55806b), rgb(0x66907a), x)),
            (edge - 0.018, rgb(0x709586)),
            (edge + 0.010, mix(rgb(0x6b9993), rgb(0x7aa399), x)),
            (0.78, mix(rgb(0x8eb6b0), rgb(0x76a39d), x)),
            (1., mix(rgb(0x98beb5), rgb(0x73a299), x)),
        ][row];
        vert(bottom_left + vec3(w * x, h * y, 0.), shade, 0.)
    };
    for i in 0..horizon.len() - 1 {
        for row in 0..5 {
            let a = sample(i, row);
            let b = sample(i + 1, row);
            let c = sample(i + 1, row + 1);
            let d = sample(i, row + 1);
            g.tri([a, b, c]);
            g.tri([a, c, d]);
        }
    }
    // Faint tapered sky streaks sit under the sash and continue across panes.
    let pane = |x, y| bottom_left + vec3(x * w, y * h, 0.001);
    g.quad(
        pane(0.08, 0.71),
        pane(0.34, 0.92),
        pane(0.49, 0.95),
        pane(0.19, 0.73),
        rgb(0x94b8af),
    );
    g.quad(
        pane(0.21, 0.70),
        pane(0.47, 0.91),
        pane(0.50, 0.914),
        pane(0.26, 0.71),
        rgb(0x8eb4ab),
    );
}

pub(super) fn oval_ring(g: &mut Geometry, center: Vec3, w: f32, h: f32, radius: f32, c: u32) {
    let position = |i: usize| {
        let a = (i % 12) as f32 * std::f32::consts::TAU / 12.;
        center + vec3(a.cos() * w, a.sin() * h, 0.012 * -a.sin())
    };
    for i in 0..12 {
        g.branch(
            position(i),
            position(i + 1),
            radius,
            radius,
            tint(rgb(c), 0.97 + 0.07 * (i as f32 * 0.52).sin()),
        );
    }
}
