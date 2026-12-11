//! A breezy patch of lawn in the gap between the shed and the western lane.
use crate::{mesh::*, terrain};
use glam::*;
use std::f32::consts::{PI, TAU};

const UP: Vec3 = Vec3::Y;
const LINEN: u32 = 0xffedcd;
const BLUE: u32 = 0x6995a5;
const MADDER: u32 = 0xbe5e40;

pub fn build(m: &mut Mesh) {
    let [a, b] = [vec2(-11.12, -6.68), vec2(-7.42, -8.29)].map(terrain::ground);
    let line = Line {
        a: a + UP * 1.974,
        b: b + UP * 1.927,
        run: (b - a).with_y(0.).normalize(),
    };
    line.stand(m);
    line.dry(m);
    hamper(m, (a + line.run * 1.8 + line.front() * 0.20).xz());
}

struct Line {
    a: Vec3,
    b: Vec3,
    run: Vec3,
}

impl Line {
    fn front(&self) -> Vec3 {
        self.run.cross(UP)
    }

    // Horizontal distances along the sagging cord, in metres.
    fn at(&self, x: f32) -> Vec3 {
        let t = x / self.a.xz().distance(self.b.xz());
        self.a.lerp(self.b, t) - UP * (0.68 * t * (1. - t))
    }

    fn stand(&self, m: &mut Mesh) {
        let hemp = rgb(0xbc9154);
        let oak = rgb(0xa87347);
        let length = self.a.xz().distance(self.b.xz());
        for (i, p) in [self.a, self.b].into_iter().enumerate() {
            let sign = if i == 0 { -1. } else { 1. };
            let foot = terrain::ground(p.xz()) + self.run * (sign * 0.039);
            let pole = |h: f32| foot.lerp(p, h);
            m.beam(pole(-0.062), pole(1.075), 0.094, 0.102, oak, Mat::Wood);
            m.beam(
                pole(1.074),
                pole(1.081),
                0.091,
                0.096,
                rgb(0xe6b370),
                Mat::Wood,
            );
            m.beam(
                pole(-0.048),
                pole(0.134),
                0.108,
                0.113,
                rgb(0x775032),
                Mat::Wood,
            );
            // The short horn under the whipping keeps the rope from sliding.
            m.beam(
                p - 0.058 * UP - self.front() * 0.078,
                p - 0.057 * UP + self.front() * 0.096,
                0.034,
                0.036,
                rgb(0x81512f),
                Mat::Wood,
            );
            for k in 0..5 {
                let y = -0.04 + 0.017 * k as f32;
                m.cylinder(
                    p + y * UP,
                    p + (y + 0.016) * UP,
                    0.070,
                    0.070,
                    10,
                    hemp,
                    Mat::Rope,
                );
            }
            let knot = p + 0.067 * self.front();
            m.rock(
                knot,
                vec3(0.025, 0.032, 0.02),
                Quat::IDENTITY,
                1.8,
                hemp,
                Mat::Rope,
            );
            let loose = knot - UP * 0.113 + self.run * sign * 0.038 + self.front() * 0.035;
            m.cylinder(knot, loose, 0.008, 0.007, 6, hemp, Mat::Rope);
            m.cylinder(
                loose,
                loose - UP * 0.048 - self.run * sign * 0.017,
                0.007,
                0.012,
                6,
                hemp,
                Mat::Rope,
            );
        }
        for i in 0..32 {
            let x = i as f32 * length / 32.;
            m.cylinder(
                self.at(x),
                self.at(x + length / 32.),
                0.0074,
                0.0074,
                6,
                hemp,
                Mat::Rope,
            );
        }
    }

    fn peg(&self, m: &mut Mesh, x: f32, twist: f32) {
        let top = self.at(x);
        let wood = rgb(0xdb9c54);
        let axis = (UP + self.run * twist).normalize();
        let front = self.front();
        for side in [-1., 1.] {
            m.beam(
                top - axis * 0.049 + side * front * 0.015,
                top + axis * 0.049 + side * front * 0.006,
                0.019,
                0.012,
                wood,
                Mat::Wood,
            );
        }
        m.cylinder(
            top + axis * 0.035,
            top + axis * 0.068,
            0.014,
            0.013,
            8,
            wood,
            Mat::Wood,
        );
        m.cylinder(
            top + axis * 0.052,
            top + axis * 0.061,
            0.017,
            0.017,
            8,
            rgb(0x87522f),
            Mat::Wood,
        );
    }

    fn dry(&self, m: &mut Mesh) {
        // A square folded corner-to-corner, an open-necked work shirt, a
        // long bath towel and a small kitchen cloth. Each has its own phase.
        let scarf = Cut {
            line: self,
            center: 0.57,
            depth: 0.535,
            phase: 1.3,
            amp: 0.084,
        };
        fabric(m, 18, 14, |u, v| {
            let width = 0.36 * (1. - v * 0.973);
            let x = (2. * u - 1.) * width + v * 0.061;
            let y = v * scarf.depth + 0.044 * (PI * u).sin() * (1. - v).powi(2);
            let piping = match (u * 18.).round() as usize {
                0 | 18 => 0.69,
                2 | 16 if v < 0.66 => 0.22,
                _ => 0.,
            };
            scarf.stitch(x, y, rgb(MADDER).lerp(rgb(0xffcc8e), piping))
        });
        self.peg(m, 0.233, -0.13);
        self.peg(m, 0.903, 0.18);

        let shirt = Cut {
            line: self,
            center: 1.627,
            depth: 0.785,
            phase: 4.63,
            amp: 0.085,
        };
        shirt.shirt(m);
        self.peg(m, 1.401, -0.16);
        self.peg(m, 1.851, 0.12);

        for (center, width, depth, c, stripe, phase) in [
            (2.67, 0.754, 0.858, BLUE, LINEN, 0.32),
            (3.521, 0.582, 0.548, LINEN, MADDER, 2.19),
        ] {
            let cut = Cut {
                line: self,
                center,
                depth,
                phase,
                amp: 0.096,
            };
            fabric(m, 17, 24, |u, v| {
                // Closely spaced rows at the woven borders keep their edges crisp.
                let row = (v * 24.).round() as i32;
                let v = match row {
                    16 => 0.716,
                    17 => 0.724,
                    18 => 0.747,
                    19 => 0.755,
                    20 => 0.812,
                    21 => 0.823,
                    22 => 0.886,
                    23 => 0.899,
                    _ => v,
                };
                let x = (u - 0.5) * width * (1. + 0.027 * v) + 0.017 * v;
                let y = depth * v + 0.016 * (u * PI).sin() * (1. - v);
                let border = match row {
                    17 | 18 => 0.69,
                    21 | 22 => 0.88,
                    _ => 0.,
                };
                let color = rgb(c).lerp(rgb(stripe), border);
                cut.stitch(
                    x,
                    y,
                    color
                        * if u == 0. || u == 1. || v == 1. {
                            0.87
                        } else {
                            1.
                        },
                )
            });
            // Return a little fabric behind the line, visibly rolled at its crest.
            fabric(m, 17, 6, |u, v| {
                let x = (u - 0.5) * width;
                let a = (v * 1.5).min(1.) * PI;
                let drop = (v * 1.5 - 1.).max(0.) * 0.173;
                let mut p = cut.stitch(x, 0.016 * (u * PI).sin(), rgb(c) * 0.93);
                p.p += self.front() * ((a.cos() - 1.) * 0.012 - drop * 0.13)
                    + UP * (a.sin() * 0.014 - drop);
                p
            });
            self.peg(m, center - width * 0.433, 0.087);
            self.peg(m, center + width * 0.433, -0.15);
        }
    }
}

struct Cut<'a> {
    line: &'a Line,
    center: f32,
    depth: f32,
    phase: f32,
    amp: f32,
}

impl Cut<'_> {
    fn stitch(&self, x: f32, y: f32, c: Vec3) -> V {
        let t = (y / self.depth).clamp(0., 1.);
        let phase = self.phase - 4.6 * x + 1.67 * y;
        let broad = self.phase + x * 16.4 + 0.72 * t;
        let crease = (broad * 1.93 + 1.37 * t).sin();
        let wave = (broad.sin() * 0.035 + crease * 0.013) * smooth(0., 0.41, t);
        let hem = 0.014 * (1.25 * broad + 1.64).sin() * t * t * t;
        let p = self.line.at(self.center + x) - UP * (y + hem)
            + self.line.front() * (0.012 + 0.032 * t + wave)
            + self.line.run * (0.023 * t * t);
        let tint = 1. - 0.098 * (1. - t) - 0.046 * crease;
        V::new(p, Vec3::ZERO, vec2(x, y), c * tint, Mat::Cloth).motion(vec4(
            -4.,
            smooth(0.036, 1., t),
            phase,
            self.amp,
        ))
    }

    fn shirt(&self, m: &mut Mesh) {
        let cream = rgb(LINEN);
        let binding = rgb(0xc99764);
        let width = |v: f32| 0.252 - 0.021 * (v * PI).sin() + 0.038 * v * v;
        fabric(m, 22, 21, |u, v| {
            let a = u * 2. - 1.;
            let x = a * width(v);
            let neck = 0.144 * smooth(0.48, 0., a.abs());
            let drape = 0.027 * (PI * u).sin().abs();
            let y = v * self.depth + (1. - v) * (neck + drape) + 0.026 * v * v * a * a;
            let color = if v == 0. && a.abs() < 0.49 {
                binding
            } else if v == 1. {
                cream * 0.89
            } else {
                cream
            };
            self.stitch(x, y, color)
        });
        for side in [-1., 1.] {
            fabric(m, 11, 7, |u, v| {
                let t = v / 3.;
                let x = side * (width(t) - 0.0018 + u * (0.286 - v * 0.135));
                let y = t * self.depth
                    + 0.026 * t * t
                    + u * (0.332 - v * 0.026)
                    + 0.039 * (u * PI).sin() * v;
                let c = if u > 0.96 {
                    binding
                } else if u > 0.89 {
                    cream * 0.92
                } else {
                    cream
                };
                self.stitch(x, y, c)
            });

            // Folded collar. A bias-cut band sits slightly proud of the neck.
            fabric(m, 10, 3, |u, v| {
                let x = side * (0.002 + 0.134 * u + 0.023 * v);
                let neck =
                    0.144 * smooth(0.121, 0., x.abs()) + 0.027 * (PI * (x / 0.504 + 0.5)).sin();
                let y = neck + v * (0.043 + 0.016 * (u * PI).sin());
                let mut p = self.stitch(x, y, if v == 1. { binding } else { cream * 1.05 });
                p.p += self.line.front() * (0.007 + 0.008 * (v * PI).sin());
                p
            });
        }
        fabric(m, 4, 7, |u, v| {
            let mut p = self.stitch(
                0.037 * (u - 0.5),
                0.171 + 0.164 * v,
                cream * if u == 0. || u == 1. { 0.78 } else { 0.95 },
            );
            p.p += self.line.front() * 0.006;
            p
        });
        for j in 0..3 {
            let p = self.stitch(0., 0.227 + 0.043 * j as f32, binding);
            let n = self.line.front();
            let first = m.vertices.len();
            m.cylinder(
                p.p + n * 0.008,
                p.p + n * 0.014,
                0.0085,
                0.0074,
                7,
                rgb(0x996337),
                Mat::Wood,
            );
            for v in &mut m.vertices[first..] {
                v.motion = p.motion.to_array();
            }
        }
    }
}

// Derivatives are taken on the cut pattern after gathering and pleating.
// The thin back layer has its own normals, and shares the same wind weights.
fn fabric(m: &mut Mesh, nx: usize, ny: usize, point: impl Fn(f32, f32) -> V) {
    let width = nx + 1;
    let mut rows = Vec::with_capacity(width * (ny + 1));
    for j in 0..=ny {
        for i in 0..=nx {
            rows.push(point(i as f32 / nx as f32, j as f32 / ny as f32));
        }
    }
    for j in 0..=ny {
        for i in 0..=nx {
            let k = j * width + i;
            let dx = rows[j * width + (i + 1).min(nx)].p - rows[j * width + i.saturating_sub(1)].p;
            let dy = rows[(j + 1).min(ny) * width + i].p - rows[j.saturating_sub(1) * width + i].p;
            rows[k].n = dy.cross(dx).normalize();
        }
    }
    for j in 0..ny {
        for i in 0..nx {
            let a = j * width + i;
            let q = [rows[a], rows[a + width], rows[a + width + 1], rows[a + 1]];
            for sign in [1., -1.] {
                let mut panel = q.map(|mut v| {
                    v.n *= sign;
                    v.p += v.n * 0.0016;
                    v
                });
                if sign < 0. {
                    panel.swap(1, 3);
                }
                m.panel(panel);
            }
        }
    }
}

// Woven laundry hamper with turned-up ears and a loose layer of linen.
fn hamper(m: &mut Mesh, spot: Vec2) {
    let base = terrain::ground(spot) - UP * 0.018;
    let rot = Quat::from_rotation_y(-0.23);
    let at = |a: f32, h: f32, r: f32| {
        let x = 0.248 + 0.082 * h + r;
        let z = 0.169 + 0.071 * h + r;
        base + rot * vec3(x * a.cos(), 0.342 * h, z * a.sin())
    };
    let reed = rgb(0xc07b3d);
    let edge = rgb(0xe1a157);
    for i in 0..24 {
        let a = i as f32 * TAU / 24.;
        let b = (i + 1) as f32 * TAU / 24.;
        m.quad(
            at(a, 0., -0.008),
            at(a, 1., -0.008),
            at(b, 1., -0.008),
            at(b, 0., -0.008),
            rgb(0x63351d),
            Mat::Rope,
        );
        m.cylinder(
            at(a, 0., 0.),
            at(a, 1., 0.),
            0.012,
            0.012,
            5,
            reed,
            Mat::Rope,
        );
        for (h, r) in [(0.035, 0.016), (0.987, 0.019)] {
            m.cylinder(at(a, h, 0.), at(b, h, 0.), r, r, 7, edge, Mat::Rope);
        }
    }
    for j in 0..10 {
        let h = (j as f32 + 0.5) / 10.;
        let weft = |i: usize, u: f32| {
            let a = i as f32 * TAU / 48.;
            let wave = (12. * a + j as f32 * PI).cos();
            let (s, c) = a.sin_cos();
            let n = rot * vec3(c, 0.54 * u, s).normalize();
            let p = at(a, h + u * 0.048, 0.008 + 0.012 * wave - 0.006 * u * u);
            let tint = 0.89 + 0.09 * wave + 0.058 * u + 0.093 * h;
            V::new(p, n, vec2(a * 0.28, h * 0.34), reed * tint, Mat::Rope)
        };
        for i in 0..48 {
            for y in [-1., 0.] {
                m.panel([
                    weft(i, y),
                    weft(i, y + 1.),
                    weft(i + 1, y + 1.),
                    weft(i + 1, y),
                ]);
            }
        }
    }
    for sign in [-1., 1.] {
        let loop_at = |i: usize| {
            let a = i as f32 * PI / 10.;
            base + rot
                * vec3(
                    sign * (0.315 + 0.027 * a.sin()),
                    0.329 + 0.109 * a.sin(),
                    0.083 * a.cos(),
                )
        };
        for j in 0..10 {
            m.cylinder(loop_at(j), loop_at(j + 1), 0.013, 0.013, 6, edge, Mat::Rope);
        }
    }
    // Interleaved bundles. Fold the cloth down at each end so there are
    // no exposed boxes even when looking straight into the hamper.
    for (i, c) in [BLUE, MADDER, LINEN].into_iter().enumerate() {
        let layer = i as f32 - 1.;
        fabric(m, 11, 9, |u, v| {
            let a = (u - 0.5) * PI * 0.87;
            let b = (v - 0.5) * PI;
            let x = layer * 0.163 + 0.134 * a.sin() * (1. - 0.37 * b.sin().abs());
            let z = 0.206 * b.sin() * (1. - 0.08 * layer.abs());
            let y = 0.254 + 0.141 * a.cos() * b.cos() - 0.012 * layer
                + 0.012 * (u * 18.2 + layer + v).sin();
            // Keep every folded corner inside the oval hoop.
            let radial = vec2(x / 0.288, z / 0.202).length().max(1.);
            let (x, z) = (x / radial, z / radial);
            let tint = 0.78 + 0.14 * a.cos() + 0.06 * b.cos();
            V::new(
                base + rot * vec3(x, y, z),
                Vec3::ZERO,
                vec2(x, z),
                rgb(c) * tint,
                Mat::Cloth,
            )
        });
    }
    fabric(m, 16, 15, |u, v| {
        let a = TAU * u;
        let roll = smooth(0., 0.67, v);
        let x = (u - 0.55) * 0.319 + v * 0.027;
        let y = 0.436 + 0.021 * (2. * a + v).sin()
            - 0.208 * smooth(0.43, 1., v)
            - 0.093 * smooth(0.19, 0., v);
        let z = 0.08 + 0.201 * roll + 0.023 * (a * 2.4 + v).sin();
        let band = if v > 0.818 && v < 0.947 {
            rgb(BLUE)
        } else {
            rgb(LINEN)
        };
        V::new(
            base + rot * vec3(x, y, z),
            Vec3::ZERO,
            vec2(x, z - y),
            band * 0.92,
            Mat::Cloth,
        )
    });
}

#[cfg(test)]
#[test]
fn pinned_tops_and_free_hems_clear_the_lane() {
    let mut m = Mesh::default();
    build(&mut m);
    let mut pinned = false;
    let mut free = false;
    for v in m.vertices {
        let [x, y, z] = v.p;
        assert!(terrain::trail(x, z) > 0.5);
        let [kind, weight, _, amplitude] = v.motion;
        if kind == -4. {
            assert!((0.0..=1.0).contains(&weight));
            assert!(amplitude > 0.);
            pinned |= weight == 0.;
            free |= weight == 1.;
            // Conservative bound for the largest gust, in either direction.
            assert!(y - terrain::height(x, z) > 2.5 * amplitude);
        }
    }
    assert!(pinned && free);
}
