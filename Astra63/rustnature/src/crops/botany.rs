//! Botanical building blocks. The blade, midrib and petal share one continuous
//! surface. Positions are in metres with the stem rooted at (0, 0, 0).
use super::*;

pub(super) fn direction(a: f32) -> Vec3 {
    vec3(a.cos(), 0., a.sin())
}

pub(super) fn disk(normal: Vec3, angle: f32) -> Vec3 {
    let (x, z) = normal.any_orthonormal_pair();
    x * angle.cos() + z * angle.sin()
}

/// A tapering, flexed stem. Maintain one frame through each bend so that the
/// circumference and UVs match between sections even on a nodding bud.
pub(super) fn stem(m: &mut Mesh, path: &[Vec3], radius: f32, col: Vec3, sides: usize) {
    let axis = (path[1] - path[0]).normalize();
    let mut x = axis.any_orthonormal_vector();
    let mut last = Vec::with_capacity(sides + 1);
    let mut arc = 0.;
    for (i, &p) in path.iter().enumerate() {
        let d = (path[(i + 1).min(path.len() - 1)] - path[i.saturating_sub(1)]).normalize();
        let z = x.cross(d).normalize();
        x = d.cross(z);
        let t = i as f32 / (path.len() - 1) as f32;
        if i > 0 {
            arc += p.distance(path[i - 1]);
        }
        let r = radius * (1. - 0.46 * t);
        let ring: Vec<_> = (0..=sides)
            .map(|j| {
                let u = j as f32 / sides as f32;
                let (s, c) = (TAU * u).sin_cos();
                let n = x * c + z * s;
                V::new(
                    p + n * r,
                    n,
                    vec2(u, arc),
                    col * (0.74 + 0.27 * t + 0.063 * s),
                    Mat::Blade,
                )
            })
            .collect();
        if i > 0 {
            for j in 0..sides {
                m.panel([last[j], ring[j], ring[j + 1], last[j + 1]]);
            }
        }
        last = ring;
    }
}

/// Light foliage with a folded midrib, leaf tip rolled down by gravity.
pub(crate) struct Leaf {
    pub base: Vec3,
    pub span: Vec3,
    pub width: f32,
    pub arch: f32,
    pub color: Vec3,
}
impl Leaf {
    pub fn blade(&self, m: &mut Mesh, sections: usize) {
        self.form(m, sections, 0., 0., Mat::Blade);
    }
    pub fn broad(&self, m: &mut Mesh, sections: usize, roll: f32) {
        self.form(m, sections, roll, 0., Mat::Leaf);
    }
    pub fn form(&self, m: &mut Mesh, sections: usize, roll: f32, lobes: f32, mat: Mat) {
        let axis = self.span.normalize();
        let cross = axis.cross(Y);
        let across = if cross.length_squared() < 1e-7 {
            X
        } else {
            cross.normalize()
        };
        let normal = across.cross(axis);
        let row = |i: usize| {
            let t = i as f32 / sections as f32;
            let arc = (t * PI).sin().max(0.);
            let envelope = if mat == Mat::Blade {
                (1. - t).powf(0.64) * (0.6 + t * 1.55)
            } else {
                0.04 + arc.powf(0.71)
                    * (1.10 - 0.30 * t)
                    * (1. - lobes * (TAU * 3.5 * t + 0.7).sin().powi(2))
            };
            let mid = self.base + self.span * t + Y * (4. * t * (1. - t) * self.arch);
            let twist = roll * (0.22 + 0.78 * t);
            let side = across * twist.cos() + normal * twist.sin();
            let tangent = self.span + Y * ((4. - 8. * t) * self.arch);
            let n = side.cross(tangent).normalize_or_zero();
            let brightness = 0.64 + 0.34 * t + 0.109 * arc;
            [-1.0_f32, 0., 1.].map(|u| {
                let w = self.width * envelope;
                let p = mid + (side * u - n * (0.265 * u.abs())) * w;
                let c = self.color * (brightness + 0.068 * (1. - u.abs()) + 0.041 * u);
                V::new(
                    p,
                    (n + side * (0.39 * u)).normalize_or_zero(),
                    vec2(0.5 + 0.5 * u, t),
                    c,
                    mat,
                )
            })
        };
        let mut a = row(0);
        for i in 1..=sections {
            let b = row(i);
            for j in 0..2 {
                m.panel([a[j], a[j + 1], b[j + 1], b[j]]);
            }
            a = b;
        }
    }
}

/// Ellipsoids for buds, florets, seed hulls and pollen. Poles are single points.
pub(super) fn bud(m: &mut Mesh, center: Vec3, axis: Vec3, r: f32, h: f32, col: Vec3, sides: usize) {
    let axis = axis.normalize();
    let (x, z) = axis.any_orthonormal_pair();
    let levels = (sides / 2).max(3);
    let point = |i: usize, j: usize| {
        let u = i as f32 / sides as f32;
        let t = j as f32 / levels as f32;
        let (s, c) = (TAU * u).sin_cos();
        let (b, a) = ((t - 0.5) * PI).sin_cos();
        let a = if j == 0 || j == levels { 0. } else { a };
        let radial = (x * s + z * c) * a;
        let n = (radial / r + axis * (b / h)).normalize();
        let p = center + radial * r + axis * (h * b);
        V::new(p, n, vec2(u, t), col * (0.64 + 0.4 * t), Mat::Flower)
    };
    for i in 0..sides {
        let mut edge = [point(i, 0), point(i + 1, 0)];
        for j in 1..=levels {
            let next = [point(i, j), point(i + 1, j)];
            m.panel([edge[0], edge[1], next[1], next[0]]);
            edge = next;
        }
    }
}

/// Creased radial sheets with a curved lip. The three colour stops are used
/// for dark nectar guides, saturated petals and a thinner sunlit rim.
pub(super) struct Petal {
    pub origin: Vec3,
    pub axis: Vec3,
    pub outward: Vec3,
    pub length: f32,
    pub width: f32,
    pub lift: f32,
    pub curl: f32,
    pub paint: [Vec3; 3],
}
impl Petal {
    pub fn draw(&self, m: &mut Mesh, steps: usize, slices: usize) {
        let side = self.axis.cross(self.outward);
        let surface = |u: f32, t: f32| {
            let fan = (t * 1.53).sin().max(0.).powf(0.74);
            let lip = t * (1. - u.powi(2) * 0.38 - u.powi(8) * 0.11);
            let ripple = (u * 10.4 + t * 1.63).sin() * 0.052 + (u * 5.31 + 0.41 * t).sin() * 0.067;
            let rise = self.lift * t.powf(1.47) * (1. - u * u * 0.28)
                + self.length * self.curl * (0.13 * u * u * t + 0.12 * (PI * t).sin() + ripple * t);
            self.origin
                + self.outward * (self.length * lip)
                + side * ((1.63 * u).sin() * self.width * fan * (1. + 0.27 * t * (1. - t)))
                + self.axis * rise
        };
        let row = |j: usize| {
            let t = j as f32 / steps as f32;
            (0..=slices)
                .map(|i| {
                    let u = 2. * i as f32 / slices as f32 - 1.;
                    let p = surface(u, t);
                    let normal = if j == 0 {
                        self.axis
                    } else {
                        let du = surface(u + 0.007, t) - surface(u - 0.007, t);
                        let dv = surface(u, t + 0.007) - surface(u, t - 0.007);
                        dv.cross(du)
                            .normalize_or_zero()
                            .lerp(self.axis, 0.27)
                            .normalize()
                    };
                    let core = smooth(0.18, 0.43, t + u * u * 0.13);
                    let color = self.paint[0]
                        .lerp(self.paint[1], core)
                        .lerp(self.paint[2], smooth(0.62, 1., t));
                    V::new(p, normal, vec2(u * 0.5 + 0.5, t), color, Mat::Petal)
                })
                .collect::<Vec<_>>()
        };
        let mut a = row(0);
        for j in 1..=steps {
            let b = row(j);
            for i in 0..slices {
                m.panel([a[i], a[i + 1], b[i + 1], b[i]]);
            }
            a = b;
        }
    }
}
