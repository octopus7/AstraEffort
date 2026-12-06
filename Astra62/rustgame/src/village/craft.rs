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
    timber_section(g, a, b, vec2(width, depth), c, None);
}

pub(super) fn deck_plank(g: &mut Geometry, a: Vec3, b: Vec3, size: Vec2, c: Color, number: usize) {
    timber_section(g, a, b, size, c, Some(number));
}

fn timber_section(g: &mut Geometry, a: Vec3, b: Vec3, size: Vec2, c: Color, sawn: Option<usize>) {
    let axis = (b - a).normalize();
    let guide = if axis.y.abs() > 0.94 {
        Vec3::Z
    } else {
        Vec3::Y
    };
    let u = axis.cross(guide).normalize();
    let v = u.cross(axis).normalize();
    let (w, h) = (size.x * 0.5, size.y * 0.5);
    let variation = sawn.map_or(1., |i| 1.03 + 0.32 * (i as f32 * 4.17).cos());
    let cut = 0.19 * w.min(h) * variation;
    let worn = sawn.map_or(cut, |i| cut * (1.52 + 0.59 * (i as f32 * 2.19).cos()));
    let corners = [
        (-w + cut, -h),
        (w - cut, -h),
        (w, -h + cut),
        (w, h - worn),
        (w - worn, h),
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
            if sawn.is_none() {
                g.face(a, a + q * 0.95, a + p * 0.95, lit(c, -axis));
                g.face(b, b + p * 0.95, b + q * 0.95, lit(c, axis));
            }
        }
    });
    let Some(number) = sawn else { return };
    // A plank is sawn from a particular place in its parent log. Most sections
    // miss the pith, giving shallow arcs instead of a knot centred on every end.
    let seed = number as f32;
    let pith = if number % 9 == 3 {
        vec2(0.044, -0.069)
    } else {
        vec2(
            0.248 * (seed * 2.31 + 0.55).sin(),
            (0.22 + 0.16 * (seed * 1.27).cos()) * (seed * 2.73 + 0.37).sin().signum(),
        )
    };
    let stretch = vec2(
        0.57 + 0.18 * (seed * 2.7).cos(),
        0.65 + 0.18 * (seed * 3.3).sin(),
    );
    for (end, along) in [(a, -axis), (b, axis)] {
        let pith = pith + vec2(0.012 * along.x, 0.013 * along.z);
        let face = lit(c, along + Vec3::Y * 0.11);
        let cut_vertex = |x: f32, y: f32| {
            let pos = end + u * x + v * y;
            let mut point = crate::geometry::vert(pos, tint(face, 0.985 + 0.026 * y / h), 0.);
            point.normal.x = -5.;
            point.normal.y = pos.y - height(pos.x, pos.z);
            point.uv = (vec2(x, y) - pith) * stretch;
            point
        };
        for i in 0..8 {
            let (x, y) = corners[i];
            let (xx, yy) = corners[(i + 1) % 8];
            g.tri([
                cut_vertex(0., 0.),
                cut_vertex(x * 0.95, y * 0.95),
                cut_vertex(xx * 0.95, yy * 0.95),
            ]);
        }
        if (number + usize::from(along.x < 0.) * 2) % 6 == 2 {
            let location = 0.48 * w * (seed * 2.35 + 1.1).sin();
            let lip = end + u * location + v * (h * 0.94) + along * 0.0012;
            let tip = lip - v * h * 0.99 + u * 0.006;
            g.face(lip - u * 0.0032, lip + u * 0.0028, tip, tint(face, 0.69));
            let start = lip + v * (0.06 * h + 0.001) - along * 0.011;
            g.face(
                start - u * 0.0028,
                start + u * 0.0026,
                start - along * (0.076 + 0.025 * (seed * 2.2).cos()) + u * 0.002,
                lit(tint(c, 0.80), Vec3::Y),
            );
        }
    }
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
