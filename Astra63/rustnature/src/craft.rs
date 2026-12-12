//! Construction tools for stand-alone game props. Distances and UVs in metres.
//! The object faces +Z. Each subassembly can be built in its own local frame.
use crate::{catalog::Model, mesh::*};
use glam::*;
use std::f32::consts::{FRAC_PI_2, PI, TAU};

pub mod cafe;
pub mod carnival;
pub mod farm;
pub mod garden;
pub mod grove;
pub mod harbor;
pub mod harvest;
pub mod retro;
mod sign;
pub mod street;
pub mod transit;
pub mod travel;
pub mod workshop;

const X: Vec3 = Vec3::X;
const Y: Vec3 = Vec3::Y;
const Z: Vec3 = Vec3::Z;
const O: Vec3 = Vec3::ZERO;

#[derive(Clone, Copy)]
struct Finish(u32, Mat);

impl Finish {
    fn color(self) -> Vec3 {
        rgb(self.0)
    }
    fn tint(self, value: f32) -> Self {
        self.with_color(self.color() * value)
    }
    fn mix(self, end: u32, t: f32) -> Self {
        self.with_color(self.color().lerp(rgb(end), t))
    }
    fn with_color(self, color: Vec3) -> Self {
        let [r, g, b] = (color * 255.).round().to_array().map(|v| v as u8);
        Self(u32::from_be_bytes([0, r, g, b]), self.1)
    }
    fn vertex(self, p: Vec3, n: Vec3, uv: Vec2) -> V {
        V::new(p, n, uv, self.color(), self.1)
    }
}

const BRASS: Finish = Finish(0xdba048, Mat::Brass);
const AGED: Finish = Finish(0x955a28, Mat::Brass);
const LIGHT: Finish = Finish(0xf6c967, Mat::Brass);
const IRON: Finish = Finish(0x474451, Mat::Metal);
const DARK: Finish = Finish(0x272028, Mat::Metal);
const WALNUT: Finish = Finish(0x79412a, Mat::Wood);
const OAK: Finish = Finish(0xb3733e, Mat::Wood);
const TEAL: Finish = Finish(0x23655c, Mat::Wood);
const LEATHER: Finish = Finish(0x97492b, Mat::Leather);
const EDGE: Finish = Finish(0x4d291d, Mat::Leather);
const THREAD: Finish = Finish(0xf6c97c, Mat::Cloth);
const ROPE: Finish = Finish(0xd09654, Mat::Rope);
const IVORY: Finish = Finish(0xffe2af, Mat::Canvas);
const PINE: Finish = Finish(0x316456, Mat::Canvas);
const RED: Finish = Finish(0xb6452d, Mat::Enamel);

fn rx(theta: f32) -> Quat {
    Quat::from_rotation_x(theta)
}
fn ry(theta: f32) -> Quat {
    Quat::from_rotation_y(theta)
}
fn rz(theta: f32) -> Quat {
    Quat::from_rotation_z(theta)
}
fn around(axis: Vec3, angle: f32) -> Vec3 {
    let (u, v) = axis.any_orthonormal_pair();
    u * angle.cos() + v * angle.sin()
}

#[derive(Default)]
struct Bench {
    m: Mesh,
}

impl Bench {
    /// Registry replaces -8 and this local slot with a global pose index.
    fn joint(&mut self, slot: usize, build: impl FnOnce(&mut Self)) {
        let start = self.m.vertices.len();
        build(self);
        for v in &mut self.m.vertices[start..] {
            v.motion = [-8., slot as f32, 0., 0.];
        }
    }
    fn glass(&mut self, alpha: f32, build: impl FnOnce(&mut Self)) {
        let start = self.m.vertices.len();
        build(self);
        for v in &mut self.m.vertices[start..] {
            v.pigment[3] = Mat::ClearGlass as u8;
            v.data[3] = alpha;
        }
    }
    fn exhibit(name: &str, yaw: f32, pitch: f32, make: impl FnOnce(&mut Self)) -> Model {
        let mut b = Self::default();
        make(&mut b);
        Model::new(name, b.m).view(yaw, pitch)
    }

    fn at(&mut self, offset: Vec3, q: Quat, build: impl FnOnce(&mut Self)) {
        let start = self.m.vertices.len();
        build(self);
        for v in &mut self.m.vertices[start..] {
            v.p = (offset + q * Vec3::from(v.p)).to_array();
            v.n = (q * Vec3::from(v.n)).to_array();
            if v.motion[0] == -7. {
                let pivot = Vec3::from_slice(&v.motion[1..]);
                let axis = Vec3::from_slice(&v.data);
                v.motion[1..].copy_from_slice(&(offset + q * pivot).to_array());
                v.data[..3].copy_from_slice(&(q * axis).to_array());
            }
        }
    }

    /// A rounded rectangular solid with eased highlights on all twelve edges.
    /// The grid projects onto the Minkowski sum of a box and a sphere.
    fn block(&mut self, center: Vec3, size: Vec3, bevel: f32, finish: Finish) {
        let h = size.abs() * 0.5;
        let radius = bevel.min(h.min_element() * 0.96);
        let inner = h - Vec3::splat(radius);
        let offset = vec2(
            center.x * 0.68 + center.y * 0.32,
            center.y + center.z * 0.41,
        );
        for (axis, a, b) in [(X, Z, Y), (Y, X, Z), (Z, X, Y)] {
            let width = h.dot(a);
            let height = h.dot(b);
            let half_width = width - radius;
            let half_height = height - radius;
            let is_wood = finish.1 == Mat::Wood;
            let grain = if h.x >= h.z && h.x >= h.y {
                X
            } else if h.y >= h.z {
                Y
            } else {
                Z
            };
            let material = if is_wood && axis == grain {
                Finish(finish.0, Mat::EndGrain)
            } else {
                finish
            };
            let at = |s: f32, u: f32, v: f32| {
                let p = axis * h.dot(axis) * s + a * u + b * v;
                let q = p.clamp(-inner, inner);
                let n = if radius > 0. {
                    (p - q).normalize_or_zero()
                } else {
                    axis * s
                };
                let pos = center + q + n * radius;
                let uv = if is_wood && grain == a {
                    vec2(v, u)
                } else {
                    vec2(u, v)
                };
                material.vertex(pos, n, uv + offset)
            };
            let xs = [-width, -half_width, half_width, width];
            let ys = [-height, -half_height, half_height, height];
            for s in [-1., 1.] {
                for u in xs.windows(2) {
                    for v in ys.windows(2) {
                        let [x0, x1] = [u[0], u[1]];
                        let [y0, y1] = [v[0], v[1]];
                        self.m
                            .panel([at(s, x0, y0), at(s, x1, y0), at(s, x1, y1), at(s, x0, y1)]);
                    }
                }
            }
        }
    }

    fn rail(&mut self, a: Vec3, b: Vec3, width: f32, depth: f32, bevel: f32, c: Finish) {
        let axis = b - a;
        let q = Quat::from_rotation_arc(Y, axis.normalize());
        self.at((a + b) * 0.5, q, |s| {
            s.block(O, vec3(width, axis.length(), depth), bevel, c)
        });
    }

    fn rod(&mut self, a: Vec3, b: Vec3, r: f32, c: Finish, sides: usize) {
        self.m.cylinder(a, b, r, r, sides, c.color(), c.1);
    }

    /// Spin an axial section of (radius, distance) pairs about the supplied
    /// direction. Radial UVs continue seamlessly into successive bevels.
    fn turn(&mut self, origin: Vec3, axis: Vec3, profile: &[(f32, f32)], c: Finish, n: usize) {
        let axis = axis.normalize();
        let (x, z) = axis.any_orthonormal_pair();
        let circumference = TAU * profile.iter().map(|v| v.0).fold(0.0_f32, f32::max);
        let mut length = 0.;
        for pair in profile.windows(2) {
            let [(r0, h0), (r1, h1)] = [pair[0], pair[1]];
            let tangent = vec2(r1 - r0, h1 - h0);
            let arc = tangent.length();
            if arc <= 1e-7 {
                continue;
            }
            let normal = vec2(tangent.y, -tangent.x) / arc;
            let ring = |i: usize| {
                let t = i as f32 / n as f32;
                let angle = (i % n) as f32 * TAU / n as f32;
                let dir = x * angle.cos() + z * angle.sin();
                let out = dir * normal.x + axis * normal.y;
                let v = |r, h, dist| {
                    let uv = if tangent.y.abs() < 1e-6 {
                        vec2(dir.dot(x), dir.dot(z)) * r
                    } else {
                        vec2(t * circumference, dist)
                    };
                    c.vertex(origin + dir * r + axis * h, out, uv)
                };
                [v(r0, h0, length), v(r1, h1, length + arc)]
            };
            let mut prev = ring(0);
            for i in 1..=n {
                let next = ring(i);
                self.m.panel([prev[0], prev[1], next[1], next[0]]);
                prev = next;
            }
            length += arc;
        }
    }

    fn disc(&mut self, p: Vec3, axis: Vec3, r: f32, h: f32, c: Finish) {
        let b = (h * 0.21).min(r * 0.085);
        self.turn(
            p,
            axis,
            &[
                (0., -h * 0.5),
                (r - b, -h * 0.5),
                (r, b - h * 0.5),
                (r, h * 0.5 - b),
                (r - b, h * 0.5),
                (0., h * 0.5),
            ],
            c,
            24,
        );
    }

    fn pin(&mut self, p: Vec3, n: Vec3, r: f32, c: Finish) {
        self.turn(
            p,
            n,
            &[
                (r, -r * 0.12),
                (r * 0.98, r * 0.16),
                (r * 0.76, r * 0.48),
                (0., r * 0.67),
            ],
            c,
            10,
        );
    }

    fn ball(&mut self, center: Vec3, radii: Vec3, c: Finish, sides: usize) {
        let rings = (sides / 2).max(4);
        let point = |i: usize, j: usize| {
            let (s, a) = ((i % sides) as f32 * TAU / sides as f32).sin_cos();
            let (y, r) = (PI * (j as f32 / rings as f32 - 0.5)).sin_cos();
            let r = if j == 0 || j == rings { 0. } else { r };
            let v = vec3(a * r, y, s * r);
            c.vertex(
                center + v * radii,
                (v / radii).normalize(),
                vec2(i as f32 / sides as f32, j as f32 / rings as f32) * radii.max_element() * TAU,
            )
        };
        for j in 0..rings {
            for i in 0..sides {
                self.m.panel([
                    point(i, j),
                    point(i + 1, j),
                    point(i + 1, j + 1),
                    point(i, j + 1),
                ]);
            }
        }
    }

    /// Parallel transport along a path. A closed loop reuses its initial
    /// tangent at the seam and skips end caps.
    fn tube(&mut self, path: &[Vec3], r: f32, c: Finish, sides: usize) {
        let last = path.len() - 1;
        let closed = path[0].distance_squared(path[last]) < 1e-10;
        let mut prev = Vec::new();
        let mut tangent = (path[1] - path[0]).normalize();
        let mut u = tangent.any_orthonormal_vector();
        let mut seam = u;
        let mut arc = 0.;
        for (i, &p) in path.iter().enumerate() {
            let left = if i == 0 && closed {
                last - 1
            } else {
                i.saturating_sub(1)
            };
            let right = if i == last && closed {
                1
            } else {
                (i + 1).min(last)
            };
            let incoming = (p - path[left]).normalize_or_zero();
            let outgoing = (path[right] - p).normalize_or_zero();
            let dir = (incoming + outgoing)
                .try_normalize()
                .or_else(|| outgoing.try_normalize())
                .unwrap_or(tangent);
            // Rotate the normal frame along with the tangent. Projecting the
            // old u directly can erase it on consecutive right-angle bends.
            u = Quat::from_rotation_arc(tangent, dir) * u;
            if closed {
                if i == 0 {
                    seam = u;
                }
                if i == last {
                    u = seam;
                }
            }
            let v = dir.cross(u).normalize();
            u = v.cross(dir);
            tangent = dir;
            if i > 0 {
                arc += p.distance(path[i - 1]);
            }
            let row = (0..=sides)
                .map(|j| {
                    let t = j as f32 / sides as f32;
                    let a = TAU * (j % sides) as f32 / sides as f32;
                    let n = u * a.cos() + v * a.sin();
                    c.vertex(p + n * r, n, vec2(t * TAU * r, arc))
                })
                .collect::<Vec<_>>();
            for j in 0..sides {
                if i > 0 {
                    self.m.panel([prev[j], prev[j + 1], row[j + 1], row[j]]);
                }
                if !closed && (i == 0 || i == last) {
                    let n = if i == 0 { -dir } else { dir };
                    let cp = |p| c.vertex(p, n, Vec2::ZERO);
                    self.m.tri(cp(p), cp(row[j].p), cp(row[j + 1].p));
                }
            }
            prev = row;
        }
    }
    fn ring(&mut self, p: Vec3, n: Vec3, r: f32, wire: f32, c: Finish) {
        let axis = n.normalize();
        let steps = if r > wire * 20. {
            72
        } else if r > 0.12 || r > wire * 9. {
            48
        } else {
            28
        };
        let path = (0..=steps)
            .map(|i| p + r * around(axis, TAU * (i % steps) as f32 / steps as f32))
            .collect::<Vec<_>>();
        self.tube(&path, wire, c, 8);
    }

    /// Tag all geometry in the closure with a common rigid rotation.
    fn hinge(&mut self, pivot: Vec3, axis: Vec3, angle: f32, build: impl FnOnce(&mut Self)) {
        let start = self.m.vertices.len();
        build(self);
        let data = axis.normalize().extend(angle).to_array();
        for v in &mut self.m.vertices[start..] {
            v.motion = [-7., pivot.x, pivot.y, pivot.z];
            v.data = data;
        }
    }

    /// Sample a continuous surface with finite-difference normals. UV distance
    /// estimates follow the two parameter axes in metres.
    fn surface(
        &mut self,
        grid: [usize; 2],
        size: Vec2,
        facing: Vec3,
        at: impl Fn(f32, f32) -> Vec3,
        finish: impl Fn(f32, f32) -> Finish,
    ) {
        let [nu, nv] = grid;
        let row = |j: usize| {
            let v = j as f32 / nv as f32;
            (0..=nu)
                .map(|i| {
                    let u = i as f32 / nu as f32;
                    let du = at((u + 0.001).min(1.), v) - at((u - 0.001).max(0.), v);
                    let dv = at(u, (v + 0.001).min(1.)) - at(u, (v - 0.001).max(0.));
                    let normal = du.cross(dv).normalize_or_zero();
                    let normal = if normal.dot(facing) < 0. {
                        -normal
                    } else {
                        normal
                    };
                    finish(u, v).vertex(at(u, v), normal, vec2(u, v) * size)
                })
                .collect::<Vec<_>>()
        };
        let mut prev = row(0);
        for j in 1..=nv {
            let next = row(j);
            for i in 0..nu {
                self.m.panel([prev[i], prev[i + 1], next[i + 1], next[i]]);
            }
            prev = next;
        }
    }
    /// Trace a strap through a planar bend. The outward face is determined
    /// by travel direction crossed with the width axis.
    fn band(&mut self, path: &[Vec3], across: Vec3, width: f32, thickness: f32, c: Finish) {
        let across = across.normalize();
        let mut len = 0.;
        let dw = width * 0.5;
        let dh = thickness * 0.5;
        let mut last: Option<[Vec3; 4]> = None;
        let mut old_n = Vec3::ZERO;
        for (i, &p) in path.iter().enumerate() {
            let axis = (path[(i + 1).min(path.len() - 1)] - path[i.saturating_sub(1)]).normalize();
            let normal = axis.cross(across).normalize();
            let row = [
                p - across * dw - normal * dh,
                p + across * dw - normal * dh,
                p + across * dw + normal * dh,
                p - across * dw + normal * dh,
            ];
            let new_len = len + path[i.saturating_sub(1)].distance(p);
            if let Some(prev) = last {
                let normals = |n: Vec3| [-n, across, n, -across];
                for j in 0..4 {
                    let k = (j + 1) % 4;
                    let surface = if j % 2 == 0 { c } else { c.tint(0.78) };
                    let uv = if j % 2 == 0 { width } else { thickness };
                    let a = normals(old_n)[j];
                    let b = normals(normal)[j];
                    self.m.panel([
                        surface.vertex(prev[j], a, vec2(0., len)),
                        surface.vertex(prev[k], a, vec2(uv, len)),
                        surface.vertex(row[k], b, vec2(uv, new_len)),
                        surface.vertex(row[j], b, vec2(0., new_len)),
                    ]);
                }
            }
            if i == 0 || i + 1 == path.len() {
                let n = if i == 0 { -axis } else { axis };
                self.m.panel(row.map(|p| c.vertex(p, n, p.xy())));
            }
            last = Some(row);
            old_n = normal;
            len = new_len;
        }
    }

    fn stitch(&mut self, a: Vec3, b: Vec3, pitch: f32, c: Finish) {
        let count = (a.distance(b) / pitch).round().max(1.) as usize;
        let d = (b - a) / count as f32;
        for i in 0..count {
            let p = a + d * (i as f32 + 0.1);
            self.rod(p, p + d * 0.59, pitch * 0.085, c, 4);
        }
    }

    /// Shaped plate in the XY plane. The fan centre must be visible from all
    /// contour vertices. A rolled edge catches highlights around the perimeter.
    fn plate(&mut self, p: Vec3, contour: &[Vec2], depth: f32, bevel: f32, c: Finish) {
        let count = contour.len();
        let twice_area = contour
            .iter()
            .enumerate()
            .map(|(i, q)| q.perp_dot(contour[(i + 1) % count]))
            .sum::<f32>();
        let at = |i: usize| contour[i % count];
        let normal = |i: usize| {
            let d = (at(i + 1) - at(i)).normalize() * twice_area.signum();
            vec2(d.y, -d.x)
        };
        let bevel = bevel.min(depth * 0.49);
        let h = 0.5 * depth;
        let corner = |i: usize| {
            let n = (normal(i) + normal(i + count - 1)).normalize_or_zero();
            let inset = n * bevel / normal(i).dot(n).max(0.48);
            at(i) - inset
        };
        for i in 0..count {
            let a = at(i);
            let b = at(i + 1);
            let n = normal(i).extend(0.);
            let pt = |v: Vec2, z: f32, n| c.vertex(p + v.extend(z), n, v);
            let e = h - bevel;
            self.m
                .panel([pt(a, -e, n), pt(b, -e, n), pt(b, e, n), pt(a, e, n)]);
            for sign in [-1., 1.] {
                let up = Z * sign;
                let border = (up + n).normalize();
                let u = corner(i);
                let v = corner(i + 1);
                self.m.panel([
                    pt(a, sign * e, border),
                    pt(b, sign * e, border),
                    pt(v, sign * h, border),
                    pt(u, sign * h, border),
                ]);
                self.m.tri(
                    pt(Vec2::ZERO, sign * h, up),
                    pt(u, sign * h, up),
                    pt(v, sign * h, up),
                );
            }
        }
    }
    fn star(&mut self, p: Vec3, radius: f32, lobes: usize, c: Finish) {
        let points = (0..2 * lobes)
            .map(|i| {
                let alpha = PI * i as f32 / lobes as f32;
                vec2(alpha.sin(), alpha.cos()) * radius * if i % 2 == 0 { 1. } else { 0.43 }
            })
            .collect::<Vec<_>>();
        self.plate(p, &points, radius * 0.1, radius * 0.023, c);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tube_keeps_its_radius_through_two_square_corners() {
        let mut b = Bench::default();
        let path = [X + Y, -X + Y, -X - Y, X - Y];
        b.tube(&path, 0.04, TEAL, 8);
        for p in &b.m.vertices {
            assert!(p.p.into_iter().chain(p.n).all(f32::is_finite));
            assert!(Vec3::from(p.n).is_normalized());
        }
        for corner in path {
            let count =
                b.m.vertices
                    .iter()
                    .filter(|p| (Vec3::from(p.p).distance(corner) - 0.04).abs() < 1e-6)
                    .count();
            assert!(count >= 8);
        }
    }
}
