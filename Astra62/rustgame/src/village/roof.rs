use super::craft::hewn;
use crate::geometry::{Finish, Geometry, Rng, lit, mix, rgb, tint};
use macroquad::prelude::*;

#[derive(Clone, Copy)]
pub(super) struct Roof {
    pub base: Vec3,
    pub along: Vec3,
    pub across: Vec3,
    pub half_length: f32,
    pub run: f32,
    pub rise: f32,
}

impl Roof {
    pub fn point(self, u: f32, v: f32) -> Vec3 {
        let ridge = 1. - (v / self.run).abs();
        let sag = 1. - (u / self.half_length).powi(2);
        let y = self.rise * ridge
            - 0.085 * sag * (0.58 + ridge * 0.42)
            - 0.035 * (std::f32::consts::PI * ridge).sin();
        self.base + self.along * u + self.across * v + Vec3::Y * y
    }
}

struct Shingle {
    left: f32,
    right: f32,
    head: f32,
    foot: f32,
}

fn shingle(
    g: &mut Geometry,
    roof: Roof,
    side: f32,
    tile: Shingle,
    color: Color,
    shake: bool,
    seed: f32,
) {
    use crate::geometry::vert;
    let width = tile.right - tile.left;
    let course = tile.foot - tile.head;
    let gauge = (course / 0.40).clamp(0.55, 1.);
    let roll = if shake { 0.009 } else { 0.027 * gauge };
    let at = |x: f32, t: f32| {
        let shoulder = (2. * x - 1.).abs();
        let round = (1. - shoulder.powi(2)).max(0.).sqrt();
        let toe = if shake {
            0.012 * (seed + x * 6.).sin()
        } else {
            0.092 * round - 0.015 * shoulder.powi(4)
                + gauge * (0.014 * (seed * 4.73).sin() + 0.016 * (x - 0.5) * (seed * 1.82).cos())
        };
        let chip = if !shake && seed > 8.65 {
            0.035 * (1. - ((x - 0.69).abs() / 0.12).min(1.))
        } else {
            0.
        };
        let end_shape = t * t * t * t;
        let ease = if shake { 0.018 } else { 0.055 };
        let u = tile.left + width * (x + (0.5 - x) * ease * end_shape);
        let v = tile.head + course * t + (toe - chip) * end_shape;
        let camber = roll * (1. - shoulder.powi(2)) + 0.005 * (seed * 11.3 + 2.8 * x).sin();
        // Peg-hung clay pitches up on the tile below it. This exposes a real
        // fired edge and leaves a narrow air gap under the lapped end.
        let bed = if shake {
            0.040 + 0.031 * t
        } else {
            0.019 + 0.087 * gauge * t
        };
        roof.point(u, v * side) + Vec3::Y * (bed + camber)
    };
    let face_vertex = |x: f32, t: f32| {
        let p = at(x, t);
        let ds = at((x + 0.012).min(1.), t) - at((x - 0.012).max(0.), t);
        let dt = at(x, (t + 0.012).min(1.)) - at(x, (t - 0.012).max(0.));
        let mut n = ds.cross(dt).normalize_or_zero();
        if n.y < 0. {
            n = -n;
        }
        let glaze =
            1. + 0.018 * (x * 4.8 + seed + t * 1.5).cos() + 0.011 * (x * 8. - t * 2.8 + seed).sin();
        let wash = if shake {
            color
        } else {
            mix(
                color,
                rgb(0xf5b78d),
                0.052 * t + 0.043 * (0.87 - x).max(0.) * t,
            )
        };
        let overlap = if shake {
            1.
        } else {
            0.886 + 0.114 * crate::terrain::smooth(0.22, 0.70, t)
        };
        vert(p, tint(lit(wash, n), glaze * overlap), 0.)
    };
    let columns = if shake { 4 } else { 8 };
    let bands: &[(f32, f32)] = if shake {
        &[(0., 0.62), (0.62, 0.87), (0.87, 1.)]
    } else {
        &[(0., 0.37), (0.37, 0.70), (0.70, 0.89), (0.89, 1.)]
    };
    let draw = |g: &mut Geometry| {
        for k in 0..columns {
            let x = k as f32 / columns as f32;
            let nx = (k + 1) as f32 / columns as f32;
            for &(t, nt) in bands {
                let a = face_vertex(x, t);
                let b = face_vertex(nx, t);
                let c = face_vertex(nx, nt);
                let d = face_vertex(x, nt);
                g.tri([a, b, c]);
                g.tri([a, c, d]);
            }
            let (a, b) = (at(x, 1.), at(nx, 1.));
            let thickness = if shake {
                0.023
            } else {
                (0.049 + 0.005 * (seed + x * 2.2).sin()) * gauge
            };
            let outward = roof.across * side;
            let bevel = outward * 0.0055 - Vec3::Y * 0.009;
            let drop = Vec3::Y * thickness;
            let rim = mix(color, rgb(0xeeae85), if shake { 0.025 } else { 0.18 });
            let clay_edge = if shake {
                tint(rim, 0.93)
            } else {
                mix(color, rgb(0x9b503e), 0.47)
            };
            g.quad(
                a,
                b,
                b + bevel,
                a + bevel,
                lit(rim, outward * 0.55 + Vec3::Y * 0.82),
            );
            let upper_edge = lit(mix(clay_edge, rim, 0.26), outward + Vec3::Y * 0.19);
            let lower_edge = tint(lit(clay_edge, outward - Vec3::Y * 0.22), 0.91);
            let al = vert(a - drop, lower_edge, 0.);
            let bl = vert(b - drop, lower_edge, 0.);
            let ah = vert(a + bevel, upper_edge, 0.);
            let bh = vert(b + bevel, upper_edge, 0.);
            g.tri([ah, bh, bl]);
            g.tri([ah, bl, al]);
            if !shake {
                let tuck = outward * (-0.049 * gauge) + Vec3::Y * (0.013 * gauge);
                g.quad(
                    a - drop,
                    b - drop,
                    b - drop + tuck,
                    a - drop + tuck,
                    lit(tint(clay_edge, 0.78), -Vec3::Y),
                );
            }
            if k == 0 || k + 1 == columns {
                let edge = if k == 0 { x } else { nx };
                let sign = if k == 0 { -1. } else { 1. };
                for (t, nt) in [(0., 0.66), (0.66, 1.)] {
                    let (a, b) = (at(edge, t), at(edge, nt));
                    g.quad(
                        a,
                        b,
                        b - drop,
                        a - drop,
                        lit(tint(color, 0.89), roof.along * sign),
                    );
                }
            }
        }
    };
    if shake {
        let a = at(0.5, 0.);
        let b = at(0.5, 1.);
        g.wood((a + b) * 0.5, b - a, draw);
    } else {
        g.surfaced(Finish::Tile, draw);
    }
}

// The fascia follows the sag in one timber. Its upper bevel sits behind the
// drip of the tiles, so the eave silhouette belongs to their rounded ends.
fn fascia(g: &mut Geometry, roof: Roof, side: f32, color: Color) {
    let h = roof.half_length;
    let v = (roof.run - 0.078) * side;
    let sections = [
        (0.018, -0.119),
        (0.037, -0.103),
        (0.037, -0.035),
        (0.023, -0.018),
        (-0.035, -0.018),
        (-0.035, -0.119),
    ];
    let p = |u: f32, k: usize| {
        let (out, y) = sections[k % sections.len()];
        roof.point(u, v) + roof.across * (side * out) + Vec3::Y * y
    };
    g.wood(roof.point(0., v), roof.along, |g| {
        for (j, (a, b)) in sections
            .iter()
            .zip(sections.iter().cycle().skip(1))
            .enumerate()
        {
            let n = roof.across * side * (b.1 - a.1) + Vec3::Y * (a.0 - b.0);
            for k in 0..8 {
                let ua = -h + 2. * h * k as f32 / 8.;
                let ub = -h + 2. * h * (k + 1) as f32 / 8.;
                g.quad(
                    p(ua, j),
                    p(ub, j),
                    p(ub, j + 1),
                    p(ua, j + 1),
                    lit(color, n),
                );
            }
        }
    });
}
pub(super) fn lay(g: &mut Geometry, roof: Roof, shake: bool, rng: &mut Rng) {
    let half = roof.half_length;
    let underside = rgb(if shake { 0x986f4a } else { 0xae7951 });
    let rows = 5;
    let across_tiles = if shake { 10 } else { 12 };
    let span = 2. * half / across_tiles as f32;
    for side in [-1., 1.] {
        let outer = roof.run * side;
        for j in 0..8 {
            let a = -half + half * j as f32 * 0.25;
            let b = a + half * 0.25;
            let (ra, rb, ea, eb) = (
                roof.point(a, 0.),
                roof.point(b, 0.),
                roof.point(a, outer),
                roof.point(b, outer),
            );
            let drop = Vec3::Y * 0.085;
            g.quad(
                ra - drop,
                rb - drop,
                eb - drop,
                ea - drop,
                lit(underside, -Vec3::Y),
            );
            g.quad(ra, rb, eb, ea, lit(rgb(0xb47d51), Vec3::Y));
        }
        fascia(g, roof, side, underside);
        for u in [-half + 0.015, half - 0.015] {
            hewn(
                g,
                roof.point(u, 0.) - Vec3::Y * 0.08,
                roof.point(u, outer) - Vec3::Y * 0.08,
                0.12,
                0.16,
                underside,
            );
        }
        for row in 0..rows {
            let v0 = roof.run * row as f32 / rows as f32;
            let next = roof.run * (row + 1) as f32 / rows as f32;
            let v1 = next + if row + 1 == rows { 0.040 } else { 0.068 };
            let stagger = if row % 2 == 0 { 0. } else { span * 0.48 };
            let mut left = -half;
            let mut boundary = -half - stagger + span;
            while left < half - 0.025 {
                let right = if half - boundary < 0.12 {
                    half
                } else {
                    boundary + rng.range(-0.042, 0.042)
                };
                let warm = rng.unit();
                let color = if shake {
                    mix(rgb(0xaa7951), rgb(0xd2a376), warm * 0.83)
                } else {
                    let kiln = 0.19
                        + 0.54 * warm
                        + 0.23 * (0.5 + 0.5 * (left * 1.38 - row as f32 * 0.65).cos());
                    let clay = mix(rgb(0xbc604b), rgb(0xe48461), kiln);
                    mix(
                        clay,
                        rgb(0xf2ad7e),
                        0.065 + 0.060 * (left * 1.7 + row as f32 * 0.37).sin(),
                    )
                };
                shingle(
                    g,
                    roof,
                    side,
                    Shingle {
                        left: left + 0.003,
                        right: right - 0.003,
                        head: v0,
                        foot: v1,
                    },
                    color,
                    shake,
                    rng.unit() * 10.,
                );
                left = right;
                boundary += span;
            }
        }
    }
    // Overlapping rounded saddle caps bear on both slopes of the roof.
    let pieces = (half * 3.7).ceil() as usize;
    for i in 0..pieces {
        let a = -half - 0.025 + 2. * half * i as f32 / pieces as f32;
        let b = -half + 0.025 + 2. * half * (i + 1) as f32 / pieces as f32;
        let cap = mix(
            rgb(if shake { 0x936846 } else { 0xb9604b }),
            rgb(if shake { 0xcf966b } else { 0xd58263 }),
            rng.range(0.30, 0.90),
        );
        let point = |u: f32, k: usize, size: f32| {
            let t = std::f32::consts::PI * k as f32 / 6.;
            let skirt = if shake { 0. } else { 0.105 };
            roof.point(u, 0.)
                + roof.across * (0.134 * t.cos() * size)
                + Vec3::Y * (0.059 + 0.115 * t.sin() * size - skirt * t.cos().powi(2))
        };
        g.surfaced(if shake { Finish::Timber } else { Finish::Tile }, |g| {
            for k in 0..6 {
                let p = point(a, k, 0.92);
                let q = point(a, k + 1, 0.92);
                let r = point(b, k + 1, 1.);
                let s = point(b, k, 1.);
                let n = roof.across * ((k as f32 + 0.5) * std::f32::consts::PI / 6.).cos()
                    + Vec3::Y * ((k as f32 + 0.5) * std::f32::consts::PI / 6.).sin();
                if shake {
                    g.quad(p, q, r, s, lit(cap, n));
                } else {
                    let first = point(b - 0.043, k, 0.967);
                    let next = point(b - 0.043, k + 1, 0.967);
                    let lip = point(b - 0.013, k, 1.085);
                    let lip_next = point(b - 0.013, k + 1, 1.085);
                    g.quad(p, q, next, first, lit(cap, n));
                    g.quad(
                        first,
                        next,
                        lip_next,
                        lip,
                        lit(tint(cap, 1.018), n - roof.along * 0.25),
                    );
                    g.quad(
                        lip,
                        lip_next,
                        r,
                        s,
                        lit(tint(cap, 0.88), n + roof.along * 0.40),
                    );
                }
                g.face(
                    roof.point(b, 0.) + Vec3::Y * 0.055,
                    s,
                    r,
                    lit(tint(cap, if shake { 0.90 } else { 0.82 }), roof.along),
                );
                if i == 0 {
                    g.face(
                        roof.point(a, 0.) + Vec3::Y * 0.055,
                        q,
                        p,
                        lit(cap, -roof.along),
                    );
                }
            }
        });
    }
}

pub(super) fn single_slope(g: &mut Geometry, roof: Roof, rng: &mut Rng) {
    let h = roof.half_length;
    for j in 0..6 {
        let a = -h + 2. * h * j as f32 / 6.;
        let b = -h + 2. * h * (j + 1) as f32 / 6.;
        let p = roof.point(a, 0.);
        let q = roof.point(b, 0.);
        let r = roof.point(b, roof.run);
        let s = roof.point(a, roof.run);
        let lower = Vec3::Y * 0.045;
        g.quad(p - lower, q - lower, r - lower, s - lower, rgb(0xa8784f));
        hewn(g, s - lower, r - lower, 0.061, 0.081, rgb(0xa4774d));
    }
    for row in 0..4 {
        let v0 = roof.run * row as f32 / 4.;
        let v1 = v0 + roof.run * 0.25 + 0.047;
        let mut a = -h;
        for i in 0..8 {
            let b = if i == 7 {
                h
            } else {
                (-h + 2. * h * (i + 1) as f32 / 7. + if row % 2 == 0 { 0. } else { -0.13 }).min(h)
            };
            if b - a > 0.02 {
                let c = mix(rgb(0xb56d4b), rgb(0xda9770), rng.unit());
                shingle(
                    g,
                    roof,
                    1.,
                    Shingle {
                        left: a + 0.003,
                        right: b - 0.003,
                        head: v0,
                        foot: v1,
                    },
                    c,
                    false,
                    rng.unit() * 10.,
                );
            }
            a = b;
        }
    }
}
