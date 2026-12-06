use crate::geometry::{Geometry, Rng, lit, mix, rgb, tint, vert};
use crate::terrain::height;
use macroquad::prelude::*;

// Ivy blades grow away from a petiole, with two basal ears, a pointed tip
// and a lifted midrib. Each small leaf belongs to a specific node.
fn ivy_leaf(g: &mut Geometry, root: Vec3, aim: Vec2, size: f32, seed: f32) {
    let v = aim.normalize();
    let u = vec2(v.y, -v.x);
    let map = |x: f32, y: f32, bow: f32| {
        root + vec3(
            (u.x * x + v.x * y) * size,
            (u.y * x + v.y * y) * size,
            size * bow,
        )
    };
    let outline = [
        (0., 0.04),
        (-0.22, -0.08),
        (-0.45, -0.12),
        (-0.43, 0.17),
        (-0.58, 0.34),
        (-0.36, 0.44),
        (-0.24, 0.68),
        (0., 1.),
        (0.25, 0.62),
        (0.36, 0.45),
        (0.55, 0.37),
        (0.41, 0.16),
        (0.42, -0.09),
        (0.20, -0.045),
    ];
    let c = mix(rgb(0x678b50), rgb(0x93a65e), 0.45 + 0.40 * seed.sin());
    let vein = map(0.015, 0.46, 0.16);
    for i in 0..outline.len() {
        let (x, y) = outline[i];
        let (xx, yy) = outline[(i + 1) % outline.len()];
        let edge = |x: f32, y: f32| map(x, y, 0.032 + 0.068 * x + 0.12 * y);
        let tone = if x + xx < 0. { 1.04 } else { 0.92 };
        g.tri([
            vert(vein, tint(c, 1.06), 0.),
            vert(edge(x, y), tint(c, tone), 0.),
            vert(edge(xx, yy), tint(c, tone), 0.),
        ]);
    }
    g.face(
        map(-0.012, 0.02, 0.060),
        vein,
        map(0.017, 0.04, 0.075),
        tint(c, 1.15),
    );
}

fn tendril(g: &mut Geometry, front: Vec3, knots: &[(f32, f32)], scale: f32, rng: &mut Rng) {
    let root = |k: (f32, f32)| front + vec3(k.0, k.1, 0.026 + 0.010 * (7. * k.1).cos());
    let mut k = 0;
    for (segment, chunk) in knots.windows(2).enumerate() {
        let a = root(chunk[0]);
        let b = root(chunk[1]);
        let t = segment as f32 / (knots.len() - 1) as f32;
        let radius = scale * (0.009 - 0.005 * t);
        g.branch(
            a,
            b,
            radius,
            radius * 0.87,
            mix(rgb(0x948359), rgb(0x83935b), t),
        );
        let count = ((b - a).length() / (0.15 * scale)).round().max(1.) as usize;
        for j in 0..count {
            let p = a.lerp(b, (j as f32 + 0.57) / count as f32);
            let side = if k % 2 == 0 { -1. } else { 1. };
            let shoot = p + vec3(
                side * rng.range(0.045, 0.089) * scale,
                rng.range(0.017, 0.05) * scale,
                0.021,
            );
            g.branch(p, shoot, 0.0037 * scale, 0.0027 * scale, rgb(0x84905a));
            let size = rng.range(0.068, 0.122) * (1. - 0.24 * t) * scale;
            ivy_leaf(
                g,
                shoot,
                vec2(side * rng.range(0.48, 0.94), rng.range(-0.20, 0.72)),
                size,
                rng.unit() * 8.,
            );
            k += 1;
        }
    }
}

pub fn facade(g: &mut Geometry, front: Vec3, shed: bool) {
    let mut rng = Rng::new(if shed { 7251 } else { 81213 });
    let (left, scale) = if shed { (-0.93, 0.76) } else { (-1.72, 1.) };
    let mut origin = front + Vec3::X * left;
    let low = height(origin.x, origin.z) - origin.y;
    origin.z += 0.018;
    let knots = [
        (0., low),
        (-0.04, 0.11),
        (0.064, 0.34),
        (-0.015, 0.59),
        (0.088, 0.83),
        (0.045, 1.03),
        (0.16, 1.28),
    ];
    let vine: Vec<_> = knots.iter().map(|&(x, y)| (x * scale, y * scale)).collect();
    tendril(g, origin, &vine, scale, &mut rng);
    let branch = [
        (-0.015 * scale, 0.59 * scale),
        (-0.162 * scale, 0.73 * scale),
        (-0.205 * scale, 0.92 * scale),
    ];
    tendril(g, origin, &branch, scale * 0.86, &mut rng);
    if !shed {
        let second = front + vec3(1.75, 0., 0.034);
        tendril(
            g,
            second,
            &[(0., -0.17), (-0.047, 0.10), (0.04, 0.28), (0.012, 0.50)],
            0.75,
            &mut rng,
        );
    }
}

pub fn moss_lip(g: &mut Geometry, front_edge: Vec3, width: f32, rng: &mut Rng) {
    let n = 9;
    let mut prev = None;
    for i in 0..=n {
        let u = i as f32 / n as f32;
        let p = front_edge + Vec3::X * ((u - 0.5) * width);
        let s = (std::f32::consts::PI * u).sin();
        let rear = p + vec3(0., 0.006, -s * rng.range(0.018, 0.047));
        let fold = p + vec3(0., 0.006, 0.005);
        let dip = p + vec3(0., -s * rng.range(0.009, 0.036), 0.009);
        let c = mix(rgb(0x92915e), rgb(0xa8a46c), rng.unit());
        if let Some((a, b, e)) = prev {
            g.quad(a, rear, fold, b, lit(c, Vec3::Y));
            g.quad(b, fold, dip, e, lit(c, Vec3::Z));
        }
        prev = Some((rear, fold, dip));
    }
}

pub fn wall_fern(g: &mut Geometry, root: Vec3, facing: f32, scale: f32, rng: &mut Rng) {
    let forward = vec3(facing.sin(), 0., facing.cos());
    let right = vec3(facing.cos(), 0., -facing.sin());
    for i in 0..7 {
        let turn = (i as f32 - 3.) * 0.39 + rng.range(-0.095, 0.095);
        let away = forward * turn.cos() + right * turn.sin();
        let spread = Vec3::Y.cross(away);
        let size = scale * rng.range(0.25, 0.45);
        let at = |t: f32| {
            root + away * size * (0.16 * t + 0.84 * t * t)
                + Vec3::Y * size * (1.38 * t - 0.75 * t * t)
        };
        for j in 0..6 {
            let t = j as f32 / 6.;
            g.branch(
                at(t),
                at(t + 1. / 6.),
                0.006 * scale * (1. - 0.65 * t),
                0.004 * scale * (1. - 0.65 * t),
                rgb(0x879554),
            );
            for sign in [-1., 1.] {
                let base = at(t + 0.061);
                let reach = 0.060 * scale * (std::f32::consts::PI * (t + 0.10)).sin().max(0.17);
                let tip =
                    base + spread * sign * reach + away * reach * 0.58 + Vec3::Y * reach * 0.31;
                let mid = base.lerp(tip, 0.42) + Vec3::Y * 0.009 * scale;
                let q = away * (reach * 0.19);
                let c = mix(rgb(0x779257), rgb(0xa0ac68), rng.unit());
                g.face(base, mid + q, tip, c);
                g.face(tip, mid - q, base, tint(c, 0.90));
            }
        }
    }
}
