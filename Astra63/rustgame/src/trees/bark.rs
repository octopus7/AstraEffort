use super::{Detail, Forest, Tree, grain, radial, rig::Wood};
use crate::mesh::*;
use crate::terrain;
use glam::*;
use std::f32::consts::{PI, TAU};

#[derive(Clone, Copy)]
pub(super) struct Node {
    pub p: Vec3,
    pub radius: f32,
    pub bone: usize,
}

impl Node {
    pub fn grow(self, forest: &mut Forest, tip: Vec3, radius: f32, wood: Wood) -> Node {
        let bone = forest.link(self.bone, self.p, tip, self.radius, wood);
        Node {
            p: tip,
            radius,
            bone,
        }
    }
}

// A fork partitions the actual final trunk ring. The visible arc has 'rim'
// edges. Two radial folds shared with its neighbours close the inside of the Y.
pub(super) struct Collar {
    ring: Vec<V>,
    rim: usize,
    pub facing: Vec3,
}

fn partition(
    row: &[V],
    i: usize,
    count: usize,
    folds: usize,
    center: Vec3,
    angle: f32,
    up: bool,
) -> Collar {
    let rim = (row.len() - 1) / count;
    let mut ring = row[i * rim..=(i + 1) * rim].to_vec();
    let (a, b) = (ring[0], ring[rim]);
    let du = (a.uv.x + 1.0 - b.uv.x) / (folds * 2) as f32;
    for j in 1..=2 * folds {
        let (end, t) = if j <= folds {
            (b, j)
        } else {
            (a, 2 * folds - j)
        };
        let t = t as f32 / folds as f32;
        let mut v = end;
        v.p = end.p.lerp(center, t);
        v.n = end
            .n
            .lerp(if up { Vec3::Y } else { Vec3::NEG_Y }, t)
            .normalize_or_zero();
        v.color *= 1.0 - 0.29 * t;
        v.uv.x = b.uv.x + du * j as f32;
        ring.push(v);
    }
    Collar {
        ring,
        rim,
        facing: radial(angle),
    }
}

fn strips(m: &mut Mesh, rows: &mut [Vec<V>], reverse: bool, inherited: bool) {
    let sides = rows[0].len() - 1;
    for j in usize::from(inherited)..rows.len() {
        for i in 0..sides {
            let u = rows[j][(i + 1) % sides].p - rows[j][(i + sides - 1) % sides].p;
            let v = rows[(j + 1).min(rows.len() - 1)][i].p - rows[j.saturating_sub(1)][i].p;
            let mut n = v.cross(u).normalize_or_zero();
            let axis = rows[j][i].n;
            if n.dot(axis) < 0.0 {
                n = -n;
            }
            rows[j][i].n = n.lerp(axis, 0.23).normalize_or_zero();
        }
        rows[j][sides].n = rows[j][0].n;
    }
    for pair in rows.windows(2) {
        for i in 0..sides {
            let [a, b] = [pair[0][i], pair[0][i + 1]];
            let [c, d] = [pair[1][i], pair[1][i + 1]];
            m.panel(if reverse { [a, b, d, c] } else { [a, c, d, b] });
        }
    }
}

fn ring_angle(i: usize, rim: usize, edges: usize) -> f32 {
    if i <= rim {
        PI * (i as f32 / rim as f32 - 0.5)
    } else {
        PI * (0.5 + (i - rim) as f32 / (edges - rim) as f32)
    }
}

/// Rotation-minimising sweep. The V coordinate is cumulative wood length,
/// and the U seam travels with the bark through every elbow.
pub(super) fn sweep(
    m: &mut Mesh,
    path: &[Node],
    color: Vec3,
    sides: usize,
    collar: Option<Collar>,
) {
    let inherited = collar.is_some();
    let sides = collar.as_ref().map_or(sides, |c| c.ring.len() - 1);
    let mut rows = Vec::with_capacity(path.len());
    let mut axis = (path[1].p - path[0].p).normalize();
    let mut u = collar.as_ref().map_or_else(
        || axis.any_orthonormal_vector(),
        |c| axis.cross(c.facing.cross(Vec3::Y)).normalize(),
    );
    let mut distance = 0.0;
    let phase = path[0].p.dot(vec3(7.1, 0.34, 3.2));
    let perimeter = TAU * path[0].radius;
    for (j, point) in path.iter().enumerate() {
        if j == 0 {
            if let Some(c) = &collar {
                rows.push(c.ring.clone());
                continue;
            }
        } else {
            distance += point.p.distance(path[j - 1].p);
        }
        let next = &path[(j + 1).min(path.len() - 1)];
        let direction = (next.p - path[j.saturating_sub(1)].p).normalize();
        u = Quat::from_rotation_arc(axis, direction) * u;
        axis = direction;
        let v = u.cross(axis);
        let mut row = Vec::with_capacity(sides + 1);
        for i in 0..=sides {
            let f = i as f32 / sides as f32;
            let a = collar
                .as_ref()
                .map_or(TAU * f, |c| ring_angle(i, c.rim, sides));
            let (s, c) = a.sin_cos();
            let flute = (5.0 * a + 1.7 * distance + phase).sin() * 0.034
                + (3.0 * a - 2.1 * distance).cos() * 0.056;
            let dir = u * c + v * s;
            let p = point.p + dir * (point.radius * (1.0 + flute));
            let uv = if let Some(collar) = &collar {
                collar.ring[i].uv + vec2(0.0, distance)
            } else {
                vec2(f * perimeter + phase, distance + phase)
            };
            let pigment = color * (0.99 + flute * 1.25 + dir.y * 0.076);
            let skin = grain(point.bone, next.bone, if j == 0 { 0.0 } else { 0.47 });
            let wet = if point.bone == 0 {
                smooth(0.34, 0.03, p.y - terrain::level(p.x, p.z))
            } else {
                0.0
            };
            row.push(
                V::new(p, dir, uv, pigment, Mat::Bark)
                    .motion(skin)
                    .data(vec4(0.0, 0.0, wet, 0.0)),
            );
        }
        rows.push(row);
    }
    strips(m, &mut rows, false, inherited);
}

fn curve(a: Vec2, b: Vec2, da: Vec2, db: Vec2, t: f32) -> Vec2 {
    a.lerp(b, t * t * (3.0 - 2.0 * t)) + (da * (1.0 - t) - db * t) * (t * (1.0 - t))
}

/// These centerlines are laid out in plan around the eroded bank. Height and
/// banking are resolved against the same analytic terrain used by the creek.
fn plan(tree: &Tree, index: usize, dir: Vec3) -> Vec<Vec2> {
    let start = dir.xz() * 0.51;
    let knots: Vec<Vec2> = match (tree.detail, index) {
        (Detail::Bank, 1) => vec![
            start,
            vec2(0.49, 0.62),
            vec2(0.61, 0.81),
            vec2(0.72, 1.01),
            vec2(0.91, 1.16),
            vec2(1.14, 1.45),
            vec2(1.29, 1.73),
            vec2(1.49, 1.91),
        ],
        (Detail::Bank, 2) => vec![
            start,
            vec2(-0.115, 0.72),
            vec2(-0.09, 0.87),
            vec2(0.006, 0.999),
            vec2(-0.16, 1.14),
            vec2(-0.28, 1.22),
            vec2(-0.39, 1.43),
            vec2(-0.52, 1.56),
        ],
        (Detail::Bank, 3) => vec![
            start,
            vec2(-0.73, 0.32),
            vec2(-0.89, 0.44),
            vec2(-1.21, 0.56),
            vec2(-1.48, 0.62),
            vec2(-1.70, 0.73),
            vec2(-1.87, 0.91),
            vec2(-2.11, 1.05),
            vec2(-2.19, 1.18),
        ],
        (Detail::Bank, 4) => vec![
            start,
            vec2(-0.68, -0.14),
            vec2(-1.01, -0.08),
            vec2(-1.34, 0.12),
            vec2(-1.61, 0.14),
            vec2(-1.81, 0.26),
            vec2(-2.1, 0.32),
        ],
        _ => {
            let r = dir.xz();
            let q = r.perp() * (3.7 * index as f32 + tree.yaw).sin();
            let len = 1.5 + 0.27 * (tree.yaw + index as f32 * 2.73).cos();
            vec![
                start,
                r * 0.72 + q * 0.06,
                r * 0.97 + q * 0.023,
                r * (len * 0.82) - q * 0.094,
                r * len - q * 0.076,
            ]
        }
    };
    let steps = match tree.detail {
        Detail::Bank => 4,
        Detail::Bridge => 3,
        _ => 1,
    };
    let mut path = vec![tree.base.xz() + start * tree.scale];
    for i in 1..knots.len() {
        let a = knots[i - 1];
        let b = knots[i];
        let da = 0.5 * (b - knots[i.saturating_sub(2)]);
        let db = 0.5 * (knots[(i + 1).min(knots.len() - 1)] - a);
        for j in 1..=steps {
            let t = j as f32 / steps as f32;
            let p = curve(a, b, da, db, t);
            path.push(tree.base.xz() + p * tree.scale);
        }
    }
    path
}

/// Rootlets set their own contours in plan, then follow the bed in elevation.
/// One finer fork grows from the mid-section of each. These always remain
/// fixed, including where a tip goes underwater.
fn rootlets(m: &mut Mesh, tree: &Tree, index: usize, spine: &[Vec3], widths: &[f32]) {
    // Parent sample, first bend, elbow, end, second fork end.
    let joints = match index {
        1 => [
            (
                6,
                vec2(0.87, 0.82),
                vec2(1.17, 0.89),
                vec2(1.52, 1.33),
                vec2(1.74, 1.07),
            ),
            (
                11,
                vec2(0.64, 1.23),
                vec2(0.61, 1.39),
                vec2(0.78, 1.86),
                vec2(0.40, 1.69),
            ),
            (
                17,
                vec2(1.26, 1.32),
                vec2(1.38, 1.39),
                vec2(1.69, 1.85),
                vec2(1.81, 1.62),
            ),
        ],
        2 => [
            (
                7,
                vec2(-0.38, 0.90),
                vec2(-0.47, 0.99),
                vec2(-0.78, 1.36),
                vec2(-0.51, 1.32),
            ),
            (
                11,
                vec2(0.17, 1.08),
                vec2(0.29, 1.19),
                vec2(0.32, 1.68),
                vec2(0.58, 1.69),
            ),
            (
                17,
                vec2(-0.09, 1.24),
                vec2(-0.04, 1.39),
                vec2(-0.18, 1.73),
                vec2(0.14, 1.59),
            ),
        ],
        _ => [
            (
                7,
                vec2(-0.91, 0.64),
                vec2(-1.06, 0.82),
                vec2(-1.24, 1.24),
                vec2(-0.86, 1.13),
            ),
            (
                13,
                vec2(-1.39, 0.70),
                vec2(-1.53, 0.92),
                vec2(-1.85, 1.25),
                vec2(-1.48, 1.21),
            ),
            (
                18,
                vec2(-1.97, 0.71),
                vec2(-2.21, 0.84),
                vec2(-2.48, 1.16),
                vec2(-2.06, 1.08),
            ),
        ],
    };
    for (sample, turn, bend, tip, small) in joints {
        let start = spine[sample];
        let mut strand = |origin: Vec3, incoming: Vec2, a: Vec2, b: Vec2, c: Vec2, radius: f32| {
            let mut path = vec![Node {
                p: origin,
                radius,
                bone: 0,
            }];
            let mut length = 0.0;
            let start = origin.xz() - tree.base.xz();
            let knots = [start, a, b, c];
            let first = incoming.normalize_or_zero() * a.distance(start);
            let slopes = [first, (b - start) * 0.50, (c - a) * 0.53, c - b];
            for i in 0..3 {
                for k in 1..=5 {
                    let u = k as f32 / 5.0;
                    let t = (i as f32 + u) / 3.0;
                    let q =
                        tree.base.xz() + curve(knots[i], knots[i + 1], slopes[i], slopes[i + 1], u);
                    let r = radius * (1.0 - t).powf(0.91) + 0.004;
                    let n = terrain::normal(q.x, q.y);
                    let p = terrain::ground(q)
                        + n * (0.007 - 0.14 * r + 0.011 * (t * 11.3).sin()
                            - 0.069 * smooth(0.79, 1.0, t));
                    length += path.last().unwrap().p.distance(p);
                    path.push(Node {
                        p,
                        radius: r,
                        bone: 0,
                    });
                }
            }
            let tint = tree.bark * (0.76 + 0.12 * length.min(1.0));
            sweep(m, &path, tint, 8, None);
            (path[8], (path[8].p - path[7].p).xz())
        };
        let tangent = (start - spine[sample - 1]).xz();
        let (elbow, continuation) = strand(start, tangent, turn, bend, tip, widths[sample] * 0.56);
        let q = elbow.p.xz() - tree.base.xz();
        let wedge = (small - q).perp() * 0.11;
        strand(
            elbow.p,
            continuation,
            q.lerp(small, 0.34) + wedge,
            q.lerp(small, 0.65),
            small,
            elbow.radius * 0.67,
        );
    }
}

fn taproot(m: &mut Mesh, tree: &Tree, index: usize, collar: Collar) {
    let path = plan(tree, index, collar.facing);
    let exposed = tree.detail == Detail::Bank && (1..=3).contains(&index);
    let mut spine = Vec::with_capacity(path.len());
    let mut widths = Vec::with_capacity(path.len());
    let scale = tree.scale;
    for (i, &p) in path.iter().enumerate() {
        let t = i as f32 / (path.len() - 1) as f32;
        let taper = 1.0 - t;
        let width = 0.198 * taper.powf(1.20) + 0.011;
        let hump = (t * 13.3 + 5.4 * index as f32).sin();
        let emergence = if exposed {
            (0.029 * hump - 0.032) * smooth(0.05, 0.34, t)
        } else {
            0.03 * hump - 0.053 * smooth(0.12, 0.76, t)
        };
        let bed = terrain::height(p.x, p.y).lerp(tree.base.y, smooth(0.46, 0.05, t));
        let y = bed + scale * (emergence + 0.023 * taper.powi(3) - 0.12 * smooth(0.76, 1.0, t));
        let sink = if exposed { 0.23 } else { 0.17 };
        spine.push(vec3(p.x, y, p.y) - terrain::normal(p.x, p.y) * (width * sink));
        widths.push(width * scale * (0.98 + 0.08 * hump));
    }
    // Soften sudden changes of normal at the lip, retaining the vertical
    // inflection of each bank cut and letting the fine root ends dive back in.
    for i in 1..spine.len() - 1 {
        spine[i].y = 0.6 * spine[i].y + 0.2 * (spine[i - 1].y + spine[i + 1].y);
    }
    let mut rows = vec![collar.ring];
    let sides = rows[0].len() - 1;
    let mut dist = 0.0;
    for i in 1..spine.len() {
        let t = i as f32 / (spine.len() - 1) as f32;
        let dir = (spine[(i + 1).min(spine.len() - 1)] - spine[i - 1]).normalize();
        let side = dir.cross(Vec3::Y).normalize();
        let top = side.cross(dir);
        dist += spine[i - 1].distance(spine[i]);
        let mut row = Vec::with_capacity(sides + 1);
        for (j, base) in rows[0].iter().enumerate() {
            let a = ring_angle(j, collar.rim, sides);
            let (s, c) = a.sin_cos();
            let rib = 1.0
                + 0.06 * (4.0 * a + index as f32 + 5.1 * t).cos()
                + 0.035 * (3.0 * a - 1.13 * t).sin();
            let h = if c > 0.0 {
                1.02 + 0.55 * (1.0 - t).powi(3)
            } else {
                0.70
            };
            let n = side * s + top * c;
            let p = spine[i] + (side * s + top * (c * h)) * widths[i] * rib;
            let uv = base.uv - vec2(0.0, dist);
            let tint = tree.bark * (0.82 + 0.21 * c + (rib - 1.0) * 1.51 - 0.12 * t);
            let wet = smooth(0.48, 0.03, p.y - terrain::level(p.x, p.z));
            let moss = (0.16 + 0.14 * (1.7 * a - t * 13.0).cos()) * (1.0 - wet);
            row.push(
                V::new(p, n, uv, tint, Mat::Bark)
                    .motion(Vec4::ZERO)
                    .data(vec4(0.14, moss, wet, 0.0)),
            );
        }
        rows.push(row);
    }
    strips(m, &mut rows, true, true);
    if exposed {
        rootlets(m, tree, index, &spine, &widths);
    }
}

/// A small rolled-over wound on the lee face. Sampling the underlying rows
/// keeps the whole lip in the same skin and grain coordinates as the bole.
fn knot(m: &mut Mesh, rows: &[Vec<V>], at: Vec2, radii: Vec2, scale: f32) {
    let sample = |i: usize, r: f32, lift: f32, tint: u32| {
        let a = (i % 20) as f32 * TAU / 20.0;
        let (s, c) = a.sin_cos();
        let q = at + vec2(c - s * 0.16, s) * radii * r * (1.0 + 0.068 * (a * 3.0).sin());
        let [x, y] = q.as_uvec2().to_array().map(|v| v as usize);
        let uv = q.fract();
        let blend = |v: V, w: V, f: f32| V {
            p: v.p.lerp(w.p, f),
            n: v.n.lerp(w.n, f).normalize(),
            uv: v.uv.lerp(w.uv, f),
            ..v
        };
        let row = |j: usize| blend(rows[j][x], rows[j][x + 1], uv.x);
        let mut v = blend(row(y), row(y + 1), uv.y);
        v.p += v.n * (lift * scale);
        v.n = (v.n + Vec3::Y * (s * 0.38) + Vec3::X * (-c * 0.31)).normalize();
        v.color = rgb(tint);
        v.motion = rows[3][x].motion;
        v
    };
    let mut last: Option<Vec<V>> = None;
    for (r, lift, tint) in [
        (1.12, -0.007, 0x83513c),
        (0.90, 0.012, 0xbb8659),
        (0.71, 0.026, 0xa56a44),
        (0.60, 0.028, 0x815137),
        (0.47, 0.019, 0x54342a),
        (0.27, 0.013, 0x693f2c),
        (0.0, 0.008, 0x432920),
    ] {
        let next: Vec<_> = (0..=20).map(|i| sample(i, r, lift, tint)).collect();
        if let Some(ref prev) = last {
            for i in 0..20 {
                m.panel([prev[i], next[i], next[i + 1], prev[i + 1]]);
            }
        }
        last = Some(next);
    }
}

pub(super) fn trunk(m: &mut Mesh, rig: &mut Forest, tree: &Tree) -> (Node, Vec<Collar>) {
    let (sides, folds, roots) = match tree.detail {
        Detail::Bank => (64, 4, true),
        Detail::Bridge => (48, 3, true),
        Detail::Grove => (24, 2, true),
        Detail::Distant => (12, 1, false),
    };
    let scale = tree.scale;
    let yaw = tree.yaw;
    let at = |h: f32| {
        let t = h / 1.83;
        tree.base
            + (tree.lean * (t * t * (3.0 - 2.0 * t))
                + Vec3::Y * h
                + radial(yaw + 1.14) * (0.048 * (t * TAU).sin()))
                * scale
    };
    let root = Node {
        p: at(0.47),
        radius: 0.42 * scale,
        bone: 0,
    };
    let lower = root.grow(rig, at(1.19), 0.36 * scale, Wood::Trunk);
    let upper = lower.grow(rig, at(1.83), 0.337 * scale, Wood::Trunk);
    let mut rows = Vec::new();
    let phase = yaw - 0.213;
    let seam = (TAU * 0.39 * scale).round().max(1.0);
    // Height, radius, buttress rise and buttress thickness, in local metres.
    for (j, &(y, r, rise, flare)) in [
        (-0.035, 0.436, 0.451, 0.114),
        (0.22, 0.418, 0.336, 0.101),
        (0.465, 0.406, 0.259, 0.073),
        (0.72, 0.388, 0.146, 0.058),
        (0.943, 0.374, 0.074, 0.046),
        (1.13, 0.362, 0.04, 0.036),
        (1.34, 0.345, 0.01, 0.027),
        (1.56, 0.334, 0.0, 0.018),
        (1.73, 0.338, 0.0, 0.019),
        (1.83, 0.35, 0.0, 0.022),
    ]
    .iter()
    .enumerate()
    {
        if !roots && !matches!(j, 0 | 1 | 2 | 5 | 9) {
            continue;
        }
        let mut row = Vec::with_capacity(sides + 1);
        let t = j as f32 / 9.0;
        for i in 0..=sides {
            let f = (i % sides) as f32 / sides as f32;
            let a = TAU * f + phase - t * 0.44 + 0.054 * (t * TAU).sin();
            let lobe = (0.5 - 0.5 * (8.0 * f * TAU).cos()).powf(0.72);
            let flute = 0.028 * (a * 5.0 + y * 1.67).cos()
                + 0.019 * (a * 11.0 - 1.64 * y).sin()
                + 0.012 * (a * 17.0 + y * 2.0).cos();
            let toe = if i % 3 == 0 { 1.0 } else { 0.0 };
            let foot = if roots {
                y + lobe * rise
            } else if j == 0 {
                -0.26
            } else if j == 1 {
                0.1 - toe * 0.046
            } else {
                y
            };
            let h = foot + 0.036 * (a * 3.0 + t).sin();
            let n = radial(a);
            let spread = if roots || j > 2 {
                0.0
            } else {
                toe * [0.54, 0.34, 0.035][j]
            };
            let girth = if tree.detail == Detail::Bank {
                0.048 * smooth(0.0, 0.57, y)
            } else {
                0.0
            };
            let radius = (r + lobe * flare + spread + girth) * (1.0 + flute);
            let p = at(y.max(0.0)) + ((h - y.max(0.0)) * Vec3::Y + n * radius) * scale;
            let shade = (0.89 + lobe * 0.16 + 1.49 * flute) * (0.91 + 0.09 * smooth(0.0, 0.76, h));
            let color = tree.bark * shade;
            let skin = match j {
                0..=1 => Vec4::ZERO,
                2 => grain(0, lower.bone, 0.74),
                3..=4 => grain(lower.bone, lower.bone, 0.0),
                5 => grain(lower.bone, upper.bone, 0.39),
                _ => grain(upper.bone, upper.bone, 0.0),
            };
            let uv = vec2(seam * i as f32 / sides as f32, h * scale);
            let moss = 0.34 * smooth(0.92, 0.04, h) * (0.55 + 0.44 * (4.1 * a - 1.7 * y).cos());
            row.push(
                V::new(p, n, uv, color, Mat::Bark)
                    .data(vec4(0.11, moss, 0., 0.))
                    .motion(skin),
            );
        }
        rows.push(row);
    }
    strips(m, &mut rows, false, false);
    if roots {
        let hub = tree.base - Vec3::Y * (0.21 * scale);
        for i in 0..8 {
            let a = phase + TAU * (i as f32 + 0.5) / 8.0;
            let collar = partition(&rows[0], i, 8, folds, hub, a, false);
            taproot(m, tree, i, collar);
        }
        if tree.detail == Detail::Bank {
            knot(m, &rows, vec2(23.2, 3.87), vec2(2.32, 0.75), scale);
            knot(m, &rows, vec2(10.1, 3.26), vec2(1.42, 0.64), scale);
        }
    }
    let hub = upper.p + Vec3::Y * (0.062 * scale);
    let collars = (0..4)
        .map(|i| {
            let a = phase - 0.44 + TAU * (i as f32 + 0.5) / 4.0;
            partition(rows.last().unwrap(), i, 4, folds, hub, a, true)
        })
        .collect();
    (upper, collars)
}
