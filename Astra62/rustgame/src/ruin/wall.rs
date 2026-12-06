use super::*;

const WINDOW: f32 = 1.12;
const RADIUS: f32 = 0.385;
const RISE: f32 = 0.34;
const SPRING: f32 = 0.755;
const SILL: f32 = 0.415;

// Each strip is convex in elevation. The two strips above and below the
// window let the same continuous wall skin turn around its actual opening.
#[derive(Clone, Copy)]
struct Strip {
    left: f32,
    right: f32,
    lower: Vec2,
    upper: Vec2,
}
impl Strip {
    fn at(self, pair: Vec2, x: f32) -> f32 {
        pair.x + (pair.y - pair.x) * ((x - self.left) / (self.right - self.left))
    }
    fn trim(self, p: &[Vec3]) -> Vec<Vec3> {
        let p = clip(p, |v| v.x - self.left);
        let p = clip(&p, |v| self.right - v.x);
        let p = clip(&p, |v| v.y - self.at(self.lower, v.x));
        clip(&p, |v| self.at(self.upper, v.x) - v.y)
    }
}

fn clip(poly: &[Vec3], distance: impl Fn(Vec3) -> f32) -> Vec<Vec3> {
    let mut out = Vec::with_capacity(poly.len() + 1);
    if let Some(&last) = poly.last() {
        let mut a = last;
        let mut da = distance(a);
        for &b in poly {
            let db = distance(b);
            if (da >= 0.) != (db >= 0.) {
                out.push(a.lerp(b, da / (da - db)));
            }
            if db >= 0. {
                out.push(b);
            }
            a = b;
            da = db;
        }
    }
    out
}

pub(super) struct Wall<'a> {
    site: Site,
    start: Vec2,
    along: Vec2,
    across: Vec2,
    width: f32,
    ridge: &'a [(f32, f32)],
    window: bool,
}

fn sample_noise(x: f32, y: f32) -> f32 {
    let ix = x.floor() as i32;
    let iy = y.floor() as i32;
    let hash = |a: i32, b: i32| {
        let mut n = (a as u32).wrapping_mul(0x92d68ca3) ^ (b as u32).wrapping_mul(0x65819393);
        n = (n ^ (n >> 15)).wrapping_mul(0x85ebca77);
        ((n ^ (n >> 13)) >> 8) as f32 / 8388608. - 1.
    };
    let s = |t: f32| t * t * (3. - 2. * t);
    let u = s(x - x.floor());
    let v = s(y - y.floor());
    (hash(ix, iy) * (1. - u) + hash(ix + 1, iy) * u) * (1. - v)
        + (hash(ix, iy + 1) * (1. - u) + hash(ix + 1, iy + 1) * u) * v
}

impl<'a> Wall<'a> {
    pub(super) fn new(
        site: Site,
        start: Vec2,
        along: Vec2,
        width: f32,
        ridge: &'a [(f32, f32)],
        window: bool,
    ) -> Self {
        Self {
            site,
            start,
            along,
            across: vec2(-along.y, along.x),
            width,
            ridge,
            window,
        }
    }
    fn length(&self) -> f32 {
        self.ridge.last().unwrap().0
    }
    fn gable(&self) -> bool {
        !self.window && self.ridge.iter().any(|h| h.1 > 1.4)
    }
    fn crown(&self, t: f32) -> f32 {
        let v = self
            .ridge
            .windows(2)
            .find(|a| a[1].0 >= t)
            .unwrap_or(&self.ridge[self.ridge.len() - 2..]);
        let k = ((t - v[0].0) / (v[1].0 - v[0].0)).clamp(0., 1.);
        v[0].1 + (v[1].1 - v[0].1) * k + 0.025 * sample_noise(t * 19., self.start.x * 13.)
    }
    fn core_top(&self, t: f32) -> f32 {
        self.crown(t) - 0.105
    }
    fn bed(&self, t: f32) -> f32 {
        // Sink the footings past the lower of both sides on a steep terrace.
        [-0.18, 0.18]
            .into_iter()
            .map(|a| {
                let p = self.start + self.along * t + self.across * a;
                self.site.ground(p.x, p.y)
            })
            .fold(f32::MAX, f32::min)
            - 0.12
    }
    fn position(&self, t: f32, y: f32, offset: f32) -> Vec3 {
        // The wall narrows toward the top and bows slightly between returns.
        let lean = 0.010 * (t * 4.1 + y * 0.6).sin() + 0.010 * y;
        let p = self.start + self.along * t + self.across * (offset * (1. - 0.055 * y) + lean);
        self.site.pos(p.x, y, p.y)
    }
    fn normal(&self, side: f32) -> Vec3 {
        let v = (EAST * self.across.x + SOUTH * self.across.y) * side;
        vec3(v.x, 0., v.y)
    }
    fn surface(&self, v: Vec3, side: f32) -> Vec3 {
        self.position(v.x, v.y, side * (self.width * 0.5 + v.z))
    }
    fn arch(t: f32) -> f32 {
        SPRING + RISE * (1. - ((t - WINDOW) / RADIUS).powi(2)).max(0.).sqrt()
    }
    fn strips(&self) -> Vec<Strip> {
        let mut ends: Vec<_> = self.ridge.iter().map(|k| k.0).collect();
        if self.window {
            // Equal angular intervals maintain the curved intrados at the spring.
            for i in 0..=18 {
                ends.push(WINDOW + RADIUS * (std::f32::consts::PI * i as f32 / 18.).cos());
            }
        }
        if self.gable() {
            ends.extend([0.44, 0.605]);
        }
        ends.sort_by(f32::total_cmp);
        ends.dedup_by(|a, b| (*a - *b).abs() < 0.0001);
        let mut out = Vec::new();
        for w in ends.windows(2) {
            let count = ((w[1] - w[0]) / 0.095).ceil() as usize;
            for i in 0..count {
                let a = w[0] + (w[1] - w[0]) * i as f32 / count as f32;
                let b = if i + 1 == count {
                    w[1]
                } else {
                    w[0] + (w[1] - w[0]) * (i + 1) as f32 / count as f32
                };
                let top = vec2(self.core_top(a), self.core_top(b));
                let bottom = vec2(self.bed(a), self.bed(b));
                let opening = self.window && ((a + b) * 0.5 - WINDOW).abs() < RADIUS;
                if opening {
                    out.push(Strip {
                        left: a,
                        right: b,
                        lower: bottom,
                        upper: Vec2::splat(SILL),
                    });
                    out.push(Strip {
                        left: a,
                        right: b,
                        lower: vec2(Self::arch(a), Self::arch(b)),
                        upper: top,
                    });
                } else if self.gable() && (0.44..0.605).contains(&((a + b) * 0.5)) {
                    out.push(Strip {
                        left: a,
                        right: b,
                        lower: bottom,
                        upper: Vec2::splat(1.25),
                    });
                    out.push(Strip {
                        left: a,
                        right: b,
                        lower: Vec2::splat(1.385),
                        upper: top,
                    });
                } else {
                    out.push(Strip {
                        left: a,
                        right: b,
                        lower: bottom,
                        upper: top,
                    });
                }
            }
        }
        out
    }
    fn core(&self, g: &mut Geometry, strips: &[Strip]) {
        let c = rgb(0x8a826e);
        g.surfaced(Finish::Stone, |g| {
            for strip in strips {
                let s = *strip;
                for side in [-1., 1.] {
                    let p = |t, y| self.surface(vec3(t, y, -0.014), side);
                    g.quad(
                        p(s.left, s.lower.x),
                        p(s.right, s.lower.y),
                        p(s.right, s.upper.y),
                        p(s.left, s.upper.x),
                        lit(c, self.normal(side)),
                    );
                }
                for edge in [s.lower, s.upper] {
                    let p = |t, y, side| self.surface(vec3(t, y, -0.014), side);
                    let n = if edge == s.upper { Vec3::Y } else { -Vec3::Y };
                    g.quad(
                        p(s.left, edge.x, -1.),
                        p(s.right, edge.y, -1.),
                        p(s.right, edge.y, 1.),
                        p(s.left, edge.x, 1.),
                        lit(c, n),
                    );
                }
            }
            let end = |g: &mut Geometry, t, low, high| {
                let p = |y, side| self.surface(vec3(t, y, -0.014), side);
                g.quad(
                    p(low, -1.),
                    p(low, 1.),
                    p(high, 1.),
                    p(high, -1.),
                    lit(c, Vec3::X),
                );
            };
            for t in [0., self.length()] {
                end(g, t, self.bed(t), self.core_top(t));
            }
            if self.window {
                for sign in [-1., 1.] {
                    end(g, WINDOW + sign * RADIUS, SILL, SPRING);
                }
            }
            if self.gable() {
                for t in [0.44, 0.605] {
                    end(g, t, 1.25, 1.385);
                }
            }
        });
        if self.gable() {
            // A recessed, rotted purlin end remains in the putlog pocket.
            let a = self.position(0.522, 1.313, -0.07);
            let b = self.position(0.522, 1.313, 0.021);
            g.wood((a + b) * 0.5, b - a, |g| {
                g.timber(a, b, 0.145, 0.106, rgb(0x655847))
            });
        }
    }
    fn relief(
        &self,
        g: &mut Geometry,
        strips: &[Strip],
        side: f32,
        polygon: &[Vec3],
        color: Color,
    ) {
        let min = polygon.iter().map(|v| v.x).fold(f32::MAX, f32::min);
        let max = polygon.iter().map(|v| v.x).fold(f32::MIN, f32::max);
        let low = polygon.iter().map(|v| v.y).fold(f32::MAX, f32::min);
        let high = polygon.iter().map(|v| v.y).fold(f32::MIN, f32::max);
        let mut until = min;
        for s in strips {
            if s.left > until + 0.00001 {
                break;
            }
            if s.right > until && low >= s.lower.max_element() && high <= s.upper.min_element() {
                until = s.right;
            }
            if until >= max {
                // Unbroken wall area. Only the crown and the opening need
                // to cut an individual stone into vertical strips.
                let a = self.surface(polygon[0], side);
                for pair in polygon[1..].windows(2) {
                    g.face(
                        a,
                        self.surface(pair[0], side),
                        self.surface(pair[1], side),
                        color,
                    );
                }
                return;
            }
        }
        for &s in strips {
            if min >= s.right || max <= s.left {
                continue;
            }
            let clipped = s.trim(polygon);
            if clipped.len() < 3 {
                continue;
            }
            let first = self.surface(clipped[0], side);
            for pair in clipped[1..].windows(2) {
                g.face(
                    first,
                    self.surface(pair[0], side),
                    self.surface(pair[1], side),
                    color,
                );
            }
        }
    }
    fn stones(&self, g: &mut Geometry, strips: &[Strip], side: f32, rng: &mut Rng) {
        // In a rubble wall the beds wander and split. An anisotropic Voronoi
        // partition fits unsquared stones together without rows of identical blocks.
        let stretch = 1.83;
        let mut sites = Vec::new();
        let mut y = -1.;
        while y < 2.14 {
            let mut x = -0.55 + rng.range(-0.16, 0.16);
            while x < self.length() + 0.57 {
                sites.push(vec2(x, (y + rng.range(-0.057, 0.057)) * stretch));
                x += rng.range(0.20, 0.41);
            }
            y += rng.range(0.135, 0.201);
        }
        let shades = [
            0xb6ab91, 0xb4aa99, 0xc3ad8c, 0xacb0a5, 0xc1b49f, 0xc5b99e, 0xb4a390, 0xa2988b,
        ];
        g.surfaced(Finish::Stone, |g| {
            for &p in &sites {
                if p.x < -0.20 || p.x > self.length() + 0.20 {
                    continue;
                }
                let cy = p.y / stretch;
                if cy > self.crown(p.x) + 0.27 || cy < self.bed(p.x) - 0.25 {
                    continue;
                }
                let mut hull = [(-0.52, -0.52), (0.52, -0.52), (0.52, 0.52), (-0.52, 0.52)]
                    .map(|(x, y)| vec3(p.x + x, p.y + y, 0.))
                    .to_vec();
                for &q in &sites {
                    let delta = q - p;
                    if delta.length_squared() > 0.88 * 0.88 || p == q {
                        continue;
                    }
                    let middle = (p + q) * 0.5;
                    hull = clip(&hull, |v| (middle - v.truncate()).dot(delta));
                }
                if hull.len() < 3 {
                    continue;
                }
                let center = vec3(p.x, rng.range(-0.018, 0.018) + cy, rng.range(0.023, 0.045));
                let mut ring = Vec::new();
                for (i, c) in hull.iter().enumerate() {
                    let prev = hull[(i + hull.len() - 1) % hull.len()];
                    let next = hull[(i + 1) % hull.len()];
                    for near in [prev, next] {
                        let k = c.lerp(near, rng.range(0.075, 0.205));
                        let v = vec3(k.x, k.y / stretch, 0.);
                        ring.push(vec3(p.x, cy, 0.).lerp(v, 0.935));
                    }
                }
                let index = (rng.unit() * shades.len() as f32) as usize;
                let stone = tint(rgb(shades[index]), rng.range(0.94, 1.04));
                if self.coat_field(p.x, cy, side) > 0.16
                    && ring.iter().all(|v| self.coat_field(v.x, v.y, side) > 0.13)
                {
                    continue;
                }
                for (i, &v) in ring.iter().enumerate() {
                    let w = ring[(i + 1) % ring.len()];
                    let a = v.lerp(center, 0.144) + Vec3::Z * 0.012;
                    let b = w.lerp(center, 0.144) + Vec3::Z * 0.012;
                    let shade = |p: Vec3, q: Vec3, r: Vec3| {
                        let p = self.surface(p, side);
                        let n = (self.surface(q, side) - p)
                            .cross(self.surface(r, side) - p)
                            .normalize_or_zero();
                        lit(
                            stone,
                            if n.dot(self.normal(side)) >= 0. {
                                n
                            } else {
                                -n
                            },
                        )
                    };
                    self.relief(g, strips, side, &[v, w, b, a], tint(shade(v, w, b), 0.93));
                    self.relief(g, strips, side, &[a, b, center], shade(a, b, center));
                }
            }
        });
    }
    fn coat_field(&self, t: f32, y: f32, side: f32) -> f32 {
        let seed = 7.2 * self.start.x + 8.6 * self.start.y + side * 2.1;
        let rough = 0.19 * sample_noise(t * 2.1 + seed, y * 2.2 + 9.)
            + 0.096 * sample_noise(t * 5.3 - seed, y * 4.7)
            + 0.046 * sample_noise(t * 12.9, y * 12.3 + seed)
            + 0.024 * sample_noise(t * 29.0 + seed, y * 31.0);
        let patch = |x: f32, h: f32, rx: f32, ry: f32| {
            0.36 * (1. - vec2((t - x) / rx, (y - h) / ry).length())
        };
        let surviving = if self.window && side > 0. {
            patch(0.56, 0.65, 0.84, 0.75)
                .max(patch(1.37, 0.59, 0.53, 0.63))
                .max(patch(1.77, 0.25, 0.43, 0.25))
        } else if self.window {
            patch(0.53, 0.56, 0.58, 0.82)
                .max(patch(1.04, 0.89, 0.47, 0.52))
                .max(patch(1.83, 0.10, 0.49, 0.44))
        } else if self.ridge.iter().any(|h| h.1 > 1.) {
            patch(0.47, 0.63, 0.66, 0.86)
                .max(patch(1.02, 0.90, 0.28, 0.52))
                .max(patch(1.12, 0.19, 0.34, 0.29))
        } else {
            patch(0.25, 0.10, 0.27, 0.13) - 0.05
        };
        let top = self.crown(t) - y - 0.20 + rough * 0.53;
        let toe = y + 0.16 + rough * 0.77;
        let mut field = (surviving + rough).min(top).min(toe);
        // Salt lift removes the outer coat beneath the sill and in the
        // interrupted bed joint on the room side of the gable.
        let missing = if self.window && side < 0. {
            let width = 0.42 - 0.23 * y + 0.064 * (13. * y).sin();
            ((t - 1.24 - 0.074 * (y * 8.2).sin()).abs() - width)
                .max(y - 0.32 - 0.063 * (t * 13.).sin())
        } else if self.gable() && side < 0. {
            let spine = 0.73 + 0.10 * (y * 5.1).sin() + 0.035 * (y * 16.).cos();
            ((t - spine).abs() - (0.062 + 0.077 * y + 0.045 * (y * 9.1).cos())).max(0.47 - y)
        } else {
            2.
        };
        field = field.min(missing * 0.77 + rough * 0.62);
        if self.window && y > SILL - 0.027 && y < SPRING + RISE + 0.18 {
            let d = if y < SPRING {
                (t - WINDOW).abs() - RADIUS
            } else {
                (vec2((t - WINDOW) / RADIUS, (y - SPRING) / RISE).length() - 1.) * RISE
            };
            field = field.min(d - 0.056 + rough * 0.10);
        }
        field
    }
    fn coats(&self, g: &mut Geometry, strips: &[Strip], side: f32) {
        let normal = self.normal(side);
        // Preserve the fine contour mesh at the breaks. Uninterrupted plaster
        // needs just two triangles per panel; only the exposed brown coat is drawn.
        let panel = |g: &mut Geometry, quad: [Vec3; 4], fine: bool| {
            for (threshold, depth, thickness, tone, backing) in [
                (-0.036, 0.045, 0.038, 0xbba483, true),
                (0.015, 0.064, 0.023, 0xe6d7b7, false),
            ] {
                let skin = |p: Vec3| {
                    let curl = if backing {
                        0.
                    } else {
                        0.004 * (1. - crate::terrain::smooth(0., 0.065, p.z - threshold))
                    };
                    self.surface(
                        vec3(
                            p.x,
                            p.y,
                            depth + curl + 0.005 * sample_noise(p.x * 4.3, p.y * 4.3),
                        ),
                        side,
                    )
                };
                let painted = |p: Vec3| {
                    let pos = skin(p);
                    let above = pos.y - height(pos.x, pos.z);
                    let drip = sample_noise(8.6 * p.x + side, 2.4 + p.y * 0.69);
                    let broad = sample_noise(p.x * 1.9 + side * 0.8, p.y * 2.0 + 0.51);
                    let damp = (1. - crate::terrain::smooth(0.10, 0.80, above + 0.13 * drip))
                        * (0.73 + 0.27 * drip);
                    let halo = (1. - crate::terrain::smooth(0.01, 0.105, p.z - threshold))
                        * (0.53 + 0.18 * drip);
                    let wash = mix(rgb(tone), rgb(0xb2a481), 0.20 * damp + 0.080 * halo);
                    let c = lit(tint(wash, 1. + 0.046 * broad + 0.014 * drip), normal);
                    vert(pos, c, 0.)
                };
                if !fine {
                    if !backing {
                        let [a, b, c, d] = quad.map(painted);
                        g.tri([a, b, c]);
                        g.tri([a, c, d]);
                    }
                    continue;
                }
                for triangle in [[quad[0], quad[1], quad[2]], [quad[0], quad[2], quad[3]]] {
                    let mut poly = clip(&triangle, |p| p.z - threshold);
                    if backing {
                        poly = clip(&poly, |p| 0.030 - p.z);
                    }
                    if poly.len() < 3 {
                        continue;
                    }
                    let p = painted(poly[0]);
                    for pair in poly[1..].windows(2) {
                        g.tri([p, painted(pair[0]), painted(pair[1])]);
                    }
                    for i in 0..poly.len() {
                        let a = poly[i];
                        let b = poly[(i + 1) % poly.len()];
                        if (a.z - threshold).abs() > 0.0001 || (b.z - threshold).abs() > 0.0001 {
                            continue;
                        }
                        let pa = skin(a);
                        let pb = skin(b);
                        let edge = (pb - pa).cross(normal).normalize_or_zero();
                        let lip = lit(
                            rgb(if backing { 0xa79576 } else { 0xd3be98 }),
                            normal * 0.35 + edge * side,
                        );
                        g.quad(
                            pa,
                            pb,
                            pb - normal * thickness,
                            pa - normal * thickness,
                            lip,
                        );
                    }
                }
            }
        };
        g.surfaced(Finish::Limewash, |g| {
            for &s in strips {
                let rows = ((s.upper - s.lower).max_element() / 0.136).ceil().max(1.) as usize;
                let vertex = |u: f32, v: f32| {
                    let t = s.left + (s.right - s.left) * u;
                    let y = s.at(s.lower, t) + (s.at(s.upper, t) - s.at(s.lower, t)) * v;
                    vec3(t, y, self.coat_field(t, y, side))
                };
                for row in 0..rows {
                    let quad = |u0, u1, v0: f32, v1: f32| {
                        let top = (row as f32 + v0) / rows as f32;
                        let bottom = (row as f32 + v1) / rows as f32;
                        [
                            vertex(u0, top),
                            vertex(u1, top),
                            vertex(u1, bottom),
                            vertex(u0, bottom),
                        ]
                    };
                    let q = quad(0., 1., 0., 1.);
                    let center = vertex(0.5, (row as f32 + 0.5) / rows as f32).z;
                    if center > 0.11 && q.iter().all(|p| p.z > 0.11) {
                        panel(g, q, false);
                        continue;
                    }
                    if center < -0.13 && q.iter().all(|p| p.z < -0.13) {
                        continue;
                    }
                    let columns = if s.right - s.left > 0.057 { 2 } else { 1 };
                    for iy in 0..3 {
                        for ix in 0..columns {
                            panel(
                                g,
                                quad(
                                    ix as f32 / columns as f32,
                                    (ix + 1) as f32 / columns as f32,
                                    iy as f32 / 3.,
                                    (iy + 1) as f32 / 3.,
                                ),
                                true,
                            );
                        }
                    }
                }
            }
        });
    }
    fn cracked_coat(&self, g: &mut Geometry, side: f32, knots: &[(f32, f32)]) {
        // Narrow shrinkage cracks originate at the window spring and purlin
        // pocket. They stop where the lime coat has already fallen away.
        for (i, pair) in knots.windows(2).enumerate() {
            let a = vec2(pair[0].0, pair[0].1);
            let b = vec2(pair[1].0, pair[1].1);
            let tangent = (b - a).normalize();
            let cross = vec2(-tangent.y, tangent.x);
            let count = ((b - a).length() / 0.022).ceil() as usize;
            let line = |t: f32| {
                let v = a.lerp(b, t);
                let jitter = sample_noise(v.x * 68. + 0.24, v.y * 68.)
                    * 0.003
                    * (t * std::f32::consts::PI).sin();
                v + cross * jitter
            };
            let surface = |v: Vec2| {
                self.surface(
                    vec3(v.x, v.y, 0.070 + 0.005 * sample_noise(v.x * 4.3, v.y * 4.3)),
                    side,
                )
            };
            for j in 0..count {
                let p = line(j as f32 / count as f32);
                let q = line((j + 1) as f32 / count as f32);
                let middle = (p + q) * 0.5;
                if self.coat_field(middle.x, middle.y, side) < 0.024 {
                    continue;
                }
                let fade = 1. - (i as f32 + (j as f32 + 0.5) / count as f32) / knots.len() as f32;
                let width = cross * (0.00075 + 0.0027 * fade);
                let color = lit(rgb(0xa59a85), self.normal(side));
                g.quad(
                    surface(p - width),
                    surface(q - width),
                    surface(q + width),
                    surface(p + width),
                    color,
                );
            }
        }
    }
    fn crest(&self, g: &mut Geometry, rng: &mut Rng) {
        // The broken wall exposes both faces and the packed rubble between
        // them. Some through-stones bind the leaves; others part at the core.
        let palette = [
            0xbab19b, 0xb7ab9d, 0xc3b6a4, 0xacb1aa, 0xbba68e, 0xc9bba1, 0xa6a6a0,
        ];
        let mut start = 0.;
        while start < self.length() - 0.001 {
            let mut end = (start + rng.range(0.19, 0.37)).min(self.length());
            if (self.crown(end) - self.crown(start)).abs() > 0.21 {
                end = start + (end - start) * 0.64;
            }
            if self.length() - end < 0.095 {
                end = self.length();
            }
            let mid = (start + end) * 0.5;
            let rise = self.crown(mid) + rng.range(-0.021, 0.034);
            let saddle = rng.range(-0.045, 0.045);
            let half = self.width * 0.5;
            let mut pieces = vec![(-half, half)];
            if rng.unit() < 0.42 {
                pieces = vec![(-half, saddle), (saddle + 0.012, half)];
            }
            for (lo, hi) in pieces {
                let width = end - start;
                let span = hi - lo;
                let plane = rise + rng.range(-0.041, 0.029);
                let outline = [
                    (start + width * rng.range(0.075, 0.24), lo - 0.008),
                    (
                        end - width * rng.range(0.075, 0.24),
                        lo - rng.range(0.002, 0.023),
                    ),
                    (end - 0.004, lo + span * 0.21),
                    (end + rng.range(-0.008, 0.010), hi - span * 0.20),
                    (end - width * 0.15, hi + rng.range(0.004, 0.026)),
                    (start + width * 0.15, hi + rng.range(0.005, 0.024)),
                    (start + 0.005, hi - span * 0.18),
                    (start + rng.range(-0.011, 0.006), lo + span * 0.22),
                ];
                let tilt = ((self.crown(end) - self.crown(start)) * 0.60).clamp(-0.077, 0.077);
                let top = |t: f32| plane + tilt * ((t - mid) / width);
                let inner = (lo + hi) * 0.5;
                let shape: Vec<_> = outline
                    .iter()
                    .map(|&(t, d)| {
                        let bottom = (self.core_top(t) - 0.058).min(top(t) - 0.131);
                        let edge = top(t) + rng.range(-0.026, 0.016);
                        [
                            self.position(t, bottom, d * 0.99),
                            self.position(t, edge - rng.range(0.025, 0.061), d),
                            self.position(t * 0.89 + mid * 0.11, edge, d * 0.85 + inner * 0.15),
                        ]
                    })
                    .collect();
                let c = rgb(palette[(rng.unit() * palette.len() as f32) as usize]);
                let summit = self.position(mid + width * 0.11, top(mid) + 0.018, inner);
                let center = self.position(mid, top(mid) - 0.097, inner);
                g.surfaced(Finish::Stone, |g| {
                    for (i, a) in shape.iter().enumerate() {
                        let b = shape[(i + 1) % shape.len()];
                        let mut n = ((a[1] + b[1]) * 0.5 - center)
                            .with_y(0.)
                            .normalize_or_zero();
                        if n.length_squared() < 0.1 {
                            n = Vec3::Y;
                        }
                        let corner =
                            |p: Vec3| n.lerp((p - center).with_y(0.).normalize_or_zero(), 0.23);
                        let muted = mix(c, rgb(0x8c8c76), 0.15);
                        let edge = |ring: [Vec3; 3]| {
                            let rad = corner(ring[1]);
                            [
                                vert(ring[0], tint(lit(muted, rad), 0.84), 0.),
                                vert(ring[1], lit(c, rad + Vec3::Y * 0.12), 0.),
                                vert(ring[2], lit(c, rad + Vec3::Y * 1.17), 0.),
                            ]
                        };
                        let aa = edge(*a);
                        let bb = edge(b);
                        for j in 0..2 {
                            g.tri([aa[j], bb[j], bb[j + 1]]);
                            g.tri([aa[j], bb[j + 1], aa[j + 1]]);
                        }
                        if (i == 0 || i == 4)
                            && sample_noise(mid * 22. + self.start.x, inner * 7.) > 0.32
                        {
                            let l = a[0].lerp(a[1], 0.64) + n * 0.001;
                            let r = b[0].lerp(b[1], 0.58) + n * 0.001;
                            let vein = lit(mix(c, rgb(0xd5c6a6), 0.33), n);
                            g.face(l.lerp(r, 0.06), r, l.lerp(r, 0.43) + Vec3::Y * 0.004, vein);
                        }
                        let mut normal = (a[2] - summit).cross(b[2] - summit).normalize_or_zero();
                        if normal.y < 0. {
                            normal = -normal;
                        }
                        g.face(summit, a[2], b[2], lit(c, normal));
                    }
                });
                if self.window && start <= 1.64 && end > 1.64 && lo < -half * 0.65 {
                    super::greenery::stonecrop(g, summit);
                }
            }
            start = end;
        }
    }
    fn wedge(&self, g: &mut Geometry, outline: &[Vec2], base: Color, depth: f32) {
        // Through-stones and brick voussoirs turn through the full wall.
        let center = outline.iter().copied().sum::<Vec2>() / outline.len() as f32;
        let p = |v: Vec2, s: f32| self.position(v.x, v.y, s * (self.width * 0.5 + depth - 0.008));
        for side in [-1., 1.] {
            let face = |v: Vec2| {
                let v = v.lerp(center, 0.064);
                self.position(v.x, v.y, side * (self.width * 0.5 + depth))
            };
            for pair in outline[1..].windows(2) {
                g.face(
                    face(outline[0]),
                    face(pair[0]),
                    face(pair[1]),
                    lit(base, self.normal(side)),
                );
            }
            for (i, &v) in outline.iter().enumerate() {
                let w = outline[(i + 1) % outline.len()];
                let n = (face(v) + face(w)) * 0.5 - face(center);
                g.quad(
                    p(v, side),
                    p(w, side),
                    face(w),
                    face(v),
                    lit(base, self.normal(side) + n.normalize_or_zero() * 0.62),
                );
            }
        }
        for (i, &a) in outline.iter().enumerate() {
            let b = outline[(i + 1) % outline.len()];
            let n = (p(b, -1.) - p(a, -1.))
                .cross(p(a, 1.) - p(a, -1.))
                .normalize_or_zero();
            g.quad(p(a, -1.), p(b, -1.), p(b, 1.), p(a, 1.), lit(base, n));
        }
    }
    fn surround(&self, g: &mut Geometry, rng: &mut Rng) {
        let bricks = [0xbd8768, 0xc59572, 0xad795c, 0xb8896a, 0xc18e68];
        let mut color = || rgb(bricks[(rng.unit() * bricks.len() as f32) as usize]);
        g.surfaced(Finish::Tile, |g| {
            for i in 0..13 {
                let a = std::f32::consts::PI * (i as f32 + 0.035) / 13.;
                let b = std::f32::consts::PI * (i as f32 + 0.965) / 13.;
                let p = |ang: f32, xrem: f32, yrem: f32| {
                    vec2(
                        WINDOW + (RADIUS + xrem) * ang.cos(),
                        SPRING + (RISE + yrem) * ang.sin(),
                    )
                };
                let chip = 0.010 * (13.4 * i as f32).sin();
                let inner = p(a, -0.008, -0.007);
                let next = p(b, -0.007, -0.009);
                let outside = p(a, 0.118, 0.126 + chip);
                let loss = if matches!(i, 2 | 7 | 11) { 0.23 } else { 0.045 };
                self.wedge(
                    g,
                    &[
                        inner.lerp(next, loss),
                        next,
                        p(b, 0.111, 0.124 + chip),
                        outside,
                        inner.lerp(outside, loss * 0.70),
                    ],
                    color(),
                    0.059 + chip * 0.5,
                );
            }
            for sign in [-1., 1.] {
                for row in 0..4 {
                    let x = WINDOW + sign * RADIUS;
                    let low = SILL + (SPRING - SILL) * row as f32 / 4. + 0.002;
                    let high = low + (SPRING - SILL) / 4. - 0.004;
                    let outer = x + sign * (if row % 2 == 0 { 0.135 } else { 0.102 });
                    let settle = |i: i32| 0.0058 * (i as f32 * 2.03 + sign).sin();
                    let bite = if row == 2 && sign < 0. { 0.027 } else { 0.009 };
                    self.wedge(
                        g,
                        &[
                            vec2(x, low),
                            vec2(outer - sign * bite, low + settle(row)),
                            vec2(outer, low + settle(row) + bite * 0.6),
                            vec2(outer, high + settle(row + 1)),
                            vec2(x, high),
                        ],
                        color(),
                        0.057 + 0.002 * ((row as f32 + sign) * 2.7).sin(),
                    );
                }
            }
        });
        g.surfaced(Finish::Stone, |g| {
            for (start, end, y) in [(-0.501, 0.088, SILL - 0.005), (0.097, 0.495, SILL - 0.016)] {
                self.wedge(
                    g,
                    &[
                        vec2(WINDOW + start, y),
                        vec2(WINDOW + end, y - 0.006),
                        vec2(WINDOW + end - 0.008, y - 0.061),
                        vec2(WINDOW + start + 0.010, y - 0.079),
                    ],
                    rgb(0xb4b3a1),
                    0.075,
                );
            }
        });
    }
    pub(super) fn build(&self, g: &mut Geometry, rng: &mut Rng) {
        let strips = self.strips();
        self.core(g, &strips);
        for side in [-1., 1.] {
            self.stones(g, &strips, side, rng);
            self.coats(g, &strips, side);
        }
        self.crest(g, rng);
        if self.window {
            self.surround(g, rng);
            self.cracked_coat(
                g,
                1.,
                &[
                    (0.66, 0.73),
                    (0.61, 0.65),
                    (0.64, 0.55),
                    (0.57, 0.47),
                    (0.58, 0.39),
                    (0.53, 0.33),
                ],
            );
            self.cracked_coat(g, 1., &[(0.64, 0.55), (0.53, 0.53), (0.48, 0.49)]);
            self.cracked_coat(
                g,
                -1.,
                &[
                    (0.65, 0.83),
                    (0.59, 0.91),
                    (0.61, 0.98),
                    (0.54, 1.055),
                    (0.55, 1.13),
                ],
            );
        }
        if self.gable() {
            self.cracked_coat(
                g,
                -1.,
                &[
                    (0.465, 1.245),
                    (0.417, 1.173),
                    (0.425, 1.098),
                    (0.367, 1.023),
                    (0.374, 0.939),
                    (0.325, 0.86),
                ],
            );
            self.cracked_coat(g, -1., &[(0.425, 1.098), (0.323, 1.076), (0.282, 1.032)]);
        }
    }
}
