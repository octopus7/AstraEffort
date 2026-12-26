use anyhow::{Result, ensure};
use glam::{DVec2, UVec2, Vec2, Vec3, Vec4};
use std::collections::HashMap;

#[derive(Clone, Copy)]
pub struct Vertex {
    pub pos: Vec3,
    pub normal: Vec3,
    pub color: Vec4,
    pub wind: f32,
    pub uv: Vec2,
}
pub struct Face {
    pub v: [Vertex; 3],
    pub mat: usize,
    pub norm: Vec3,
    pub uv: [Vec2; 3],
}
pub struct Chart {
    pub faces: Vec<usize>,
    pub lo: Vec2,
    pub span: Vec2,
    pub start: UVec2,
    pub end: UVec2,
}
pub const PAD: u32 = 3;

fn side(a: DVec2, b: DVec2, c: DVec2) -> f64 {
    (b - a).perp_dot(c - a)
}
fn hit(a: [Vec2; 3], b: [Vec2; 3]) -> bool {
    // Strict separating-axis test for CCW triangles. A shared edge is not an overlap.
    let a = a.map(|x| x.as_dvec2());
    let b = b.map(|x| x.as_dvec2());
    for (p, q) in [(&a, &b), (&b, &a)] {
        for i in 0..3 {
            if q.iter().all(|&t| side(p[i], p[(i + 1) % 3], t) <= 0.) {
                return false;
            }
        }
    }
    true
}
fn intersect(a: [Vec2; 3], b: [Vec2; 3]) -> bool {
    let lo = |v: [Vec2; 3]| v[0].min(v[1]).min(v[2]);
    let hi = |v: [Vec2; 3]| v[0].max(v[1]).max(v[2]);
    hi(a).cmpgt(lo(b)).all() && hi(b).cmpgt(lo(a)).all() && hit(a, b)
}
fn pack(charts: &mut [Chart], size: u32, scale: f32) -> bool {
    let (mut x, mut y, mut h) = (0, 0, 0);
    for ch in charts {
        let r =
            (ch.span * scale).ceil().as_uvec2().max(UVec2::splat(2)) + UVec2::splat(2 * PAD + 1);
        if r.x > size {
            return false;
        }
        if x + r.x > size {
            x = 0;
            y += h;
            h = 0
        }
        if y + r.y > size {
            return false;
        }
        ch.start = UVec2::new(x, y);
        ch.end = ch.start + r;
        x += r.x;
        h = h.max(r.y);
    }
    true
}
pub fn layout(faces: &mut [Face]) -> Result<(Vec<Chart>, u32, f32)> {
    // Weld for adjacency only. Preserve separate corners and hard normals in the actual GLB.
    let key = |p: Vec3| p.to_array().map(|x| if x == 0. { 0 } else { x.to_bits() });
    let mut edges = HashMap::new();
    let mut adj = vec![Vec::new(); faces.len()];
    for (i, f) in faces.iter().enumerate() {
        for j in 0..3 {
            let a = key(f.v[j].pos);
            let b = key(f.v[(j + 1) % 3].pos);
            if let Some(other) = edges.remove(&(f.mat, b, a)) {
                let k: usize = other;
                adj[i].push(k);
                adj[k].push(i);
            } else {
                edges.insert((f.mat, a, b), i);
            }
        }
    }
    let mut used = vec![false; faces.len()];
    let mut charts = vec![];
    for seed in 0..faces.len() {
        if used[seed] {
            continue;
        }
        let origin = faces[seed].v[0].pos;
        let normal = faces[seed].norm;
        let (mut u, mut v) = normal.any_orthonormal_pair();
        if u.cross(v).dot(normal) < 0. {
            std::mem::swap(&mut u, &mut v)
        }
        let mut todo = vec![seed];
        let mut ids: Vec<usize> = vec![];
        let (mut lo, mut hi) = (Vec2::splat(f32::INFINITY), Vec2::splat(f32::NEG_INFINITY));
        while let Some(i) = todo.pop() {
            if used[i] || normal.dot(faces[i].norm) < 0.68 || ids.len() >= 384 {
                continue;
            }
            let mut pts = faces[i].v.map(|p| {
                let q = p.pos - origin;
                Vec2::new(q.dot(u), q.dot(v))
            });
            if (pts[1] - pts[0]).perp_dot(pts[2] - pts[0]) <= 0. {
                if i != seed {
                    continue;
                }
                pts = [Vec2::ZERO, Vec2::X * 1e-6, Vec2::Y * 1e-6]
            }
            if ids.iter().any(|&j| intersect(faces[j].uv, pts)) {
                continue;
            }
            used[i] = true;
            ids.push(i);
            faces[i].uv = pts;
            for pt in pts {
                lo = lo.min(pt);
                hi = hi.max(pt)
            }
            todo.extend(adj[i].iter().copied().filter(|&x| !used[x]));
        }
        ensure!(!ids.is_empty(), "Empty UV chart");
        // Orient narrow charts along the shelf to avoid wasting the sword/staff atlas.
        let mut area = (hi - lo).element_product();
        let mut basis = Vec2::X;
        for step in 1..48 {
            let axis = Vec2::from_angle(std::f32::consts::PI * step as f32 / 48.);
            let mut min = Vec2::splat(f32::INFINITY);
            let mut max = Vec2::splat(f32::NEG_INFINITY);
            for &i in &ids {
                for pt in faces[i].uv {
                    let p = Vec2::new(pt.dot(axis), axis.perp_dot(pt));
                    min = min.min(p);
                    max = max.max(p);
                }
            }
            let score = (max - min).element_product();
            if score < area {
                basis = axis;
                lo = min;
                hi = max;
                area = score
            }
        }
        if basis != Vec2::X {
            for &i in &ids {
                faces[i].uv = faces[i]
                    .uv
                    .map(|p| Vec2::new(p.dot(basis), basis.perp_dot(p)));
            }
        }
        let span = (hi - lo).max(Vec2::splat(1e-9));
        charts.push(Chart {
            faces: ids,
            lo,
            span,
            start: UVec2::ZERO,
            end: UVec2::ZERO,
        });
    }
    // Reserve tiny independent triangles if quantizing very thin chart edges collapses them.
    for _ in 0..5 {
        charts.sort_by(|a, b| b.span.y.total_cmp(&a.span.y));
        let mut size = if charts.len() > 14000 { 4096 } else { 2048 };
        while !pack(&mut charts, size, 0.) {
            size *= 2;
            ensure!(size <= 4096, "Excessive UV island count")
        }
        let mut low = 0.;
        let mut high = size as f32
            / charts
                .iter()
                .map(|c| c.span.max_element())
                .fold(0., f32::max);
        for _ in 0..22 {
            let m = (low + high) * 0.5;
            if pack(&mut charts, size, m) {
                low = m
            } else {
                high = m
            }
        }
        ensure!(
            pack(&mut charts, size, low) && low > 0.,
            "Atlas does not fit"
        );
        let mut out = vec![[Vec2::ZERO; 3]; faces.len()];
        let mut split = vec![];
        for ch in &mut charts {
            let start = ch.start.as_vec2() + Vec2::splat(PAD as f32 + 0.5);
            let scale = (Vec2::splat(low) * ch.span).max(Vec2::splat(2.)) / ch.span;
            let mut accepted: Vec<usize> = vec![];
            ch.faces.retain(|&i| {
                let p = faces[i].uv.map(|q| start + (q - ch.lo) * scale);
                if side(p[0].as_dvec2(), p[1].as_dvec2(), p[2].as_dvec2()) <= 0.
                    || accepted.iter().any(|&j| intersect(p, out[j]))
                {
                    split.push(i);
                    false
                } else {
                    out[i] = p;
                    accepted.push(i);
                    true
                }
            });
        }
        if split.is_empty() {
            for (f, p) in faces.iter_mut().zip(out) {
                f.uv = p
            }
            return Ok((charts, size, low));
        }
        charts.retain(|c| !c.faces.is_empty());
        for i in split {
            let extent = (faces[i].v[1].pos - faces[i].v[0].pos).length().max(1e-7);
            faces[i].uv = [Vec2::ZERO, Vec2::X * extent, Vec2::Y * extent];
            charts.push(Chart {
                faces: vec![i],
                lo: Vec2::ZERO,
                span: Vec2::splat(extent),
                start: UVec2::ZERO,
                end: UVec2::ZERO,
            });
        }
    }
    anyhow::bail!("Failed to isolate degenerate UV faces")
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn overlap() {
        let a = [Vec2::ZERO, Vec2::X, Vec2::Y];
        assert!(intersect(a, a));
        assert!(intersect(a, a.map(|v| v + Vec2::splat(0.1))));
        assert!(!intersect(a, [Vec2::X, Vec2::ONE, Vec2::Y]));
        assert!(!intersect(a, a.map(|v| v + Vec2::ONE)));
    }
}
