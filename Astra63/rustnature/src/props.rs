//! Standalone basket, pail and produce crate. Authored in millimetres.
use crate::mesh::*;
use glam::*;
use std::f32::consts::{PI, TAU};

mod basket;
mod crate_box;
mod pail;

pub fn exhibits() -> [crate::catalog::Model; 3] {
    let mut herbs = Mesh::default();
    let mut water = Mesh::default();
    let mut produce = Mesh::default();
    basket::build(&mut herbs);
    pail::build(&mut water);
    crate_box::build(&mut produce);
    [
        ("Herb basket", herbs),
        ("Water pail", water),
        ("Produce crate", produce),
    ]
    .map(|(name, mesh)| crate::catalog::Model::new(name, mesh).view(0.48, 0.43))
}
fn mm(x: f32, y: f32, z: f32) -> Vec3 {
    vec3(x, y, z) * 0.001
}

// A bent shaft with elliptical sections. Transport the first radius along the
// spine so that the frame remains continuous even on the return side of a curl.
#[derive(Clone, Copy)]
struct Section {
    p: Vec3,
    a: f32,
    b: f32,
    c: Vec3,
}

fn section(p: Vec3, a: f32, b: f32, c: Vec3) -> Section {
    Section {
        p,
        a: a * 0.001,
        b: b * 0.001,
        c,
    }
}

fn sweep(m: &mut Mesh, path: &[Section], mut axis: Vec3, sides: usize, mat: Mat) {
    let mut length = 0.;
    let mut rings = Vec::with_capacity(path.len());
    let end = path.len() - 1;
    for (i, &k) in path.iter().enumerate() {
        let back = k.p - path[i.saturating_sub(1)].p;
        let forward = path[(i + 1).min(end)].p - k.p;
        let tangent = (back.normalize_or_zero() + forward.normalize_or_zero()).normalize();
        let up = tangent.cross(axis).normalize();
        axis = up.cross(tangent);
        length += back.length();
        rings.push((axis * k.a, up * k.b, tangent, length));
    }
    let sample = |i: usize, j: usize| {
        let turn = j as f32 / sides as f32;
        let (s, c) = (TAU * ((j % sides) as f32 / sides as f32)).sin_cos();
        let at = |k: usize| path[k].p + rings[k].0 * c + rings[k].1 * s;
        let p = at(i);
        let dv = (p - at(i.saturating_sub(1))).normalize_or_zero()
            + (at((i + 1).min(end)) - p).normalize_or_zero();
        let du = rings[i].1 * c - rings[i].0 * s;
        let n = du.cross(dv).normalize_or_zero();
        let color = path[i].c;
        V::new(p, n, vec2(turn * TAU * path[i].a, rings[i].3), color, mat)
    };
    let rows: Vec<Vec<_>> = (0..=end)
        .map(|i| (0..=sides).map(|j| sample(i, j)).collect())
        .collect();
    for i in 0..end {
        for j in 0..sides {
            m.panel([
                rows[i][j],
                rows[i][j + 1],
                rows[i + 1][j + 1],
                rows[i + 1][j],
            ]);
        }
    }
    for (i, sign) in [(0, -1.), (end, 1.)] {
        let normal = rings[i].2 * sign;
        let cap = |p| V::new(p, normal, Vec2::ZERO, path[i].c, mat);
        for j in 0..sides {
            let a = rows[i][j].p;
            let b = rows[i][j + 1].p;
            let (a, b) = if i == 0 { (b, a) } else { (a, b) };
            m.tri(cap(path[i].p), cap(a), cap(b));
        }
    }
}

// The raised central vein and folded edges catch light on both silhouettes.
fn leaf(m: &mut Mesh, base: Vec3, tip: Vec3, side: Vec3, lift: Vec3, color: Vec3) {
    let mid = base.lerp(tip, 0.49) + lift;
    let n = side.cross(tip - base).normalize();
    let v = |p: Vec3, u: f32, t: f32| {
        let normal =
            (n + (u - 0.5) * 0.65 * side.normalize() + (t - 0.5) * 0.48 * (tip - base).normalize())
                .normalize();
        let paint = color * (0.73 + 0.36 * t) + vec3(0.047, 0.031, 0.004) * t;
        V::new(p, normal, vec2(u, t), paint, Mat::Leaf)
    };
    let edge = |offset: f32| mid + side * offset - n * (side.length() * 0.22);
    let a = v(base, 0.5, 0.);
    let b = v(mid, 0.5, 0.49);
    let c = v(tip, 0.5, 1.);
    let l = v(edge(-1.), 0., 0.49);
    let r = v(edge(1.), 1., 0.49);
    m.tri(a, b, l);
    m.tri(a, r, b);
    m.tri(l, b, c);
    m.tri(b, r, c);
}
