//! Short contact flashes, longer-lived flecks. Each contact uses deterministic
//! directions in the camera plane without touching the combat random stream.
use super::*;

pub(super) fn spark(v: &mut Vec<Ink>, f: &Effect, t: f32, eye: Vec3) {
    let (x, y) = axes(f.p, eye);
    let d = (x * f.v.dot(x) + y * f.v.dot(y)).normalize_or(y);
    let n = d.cross((eye - f.p).normalize_or(Vec3::Z)).normalize_or(x);
    let s = f.size * (1. - t * t);
    let trail = d * (s + f.v.length() * 0.014) * (1. - 0.44 * t);
    let ink = point(f.p - trail * 0.55, f.tint * 1.29, 1. - t * t);
    stamp(v, ink, Brush::Spark, n * s * 0.37, trail);
    if s > 0.065 {
        glow(v, f.p, eye, s * 1.45, f.tint * 1.13, 0.45 * (1. - t));
    }
}

pub(super) fn burst(v: &mut Vec<Ink>, f: &Effect, t: f32, eye: Vec3) {
    let (x, y) = axes(f.p, eye);
    let axis = (f.p.x * 1.73 + f.p.z * 2.33).sin();
    let c = f.tint;
    let size = f.size.sqrt();
    let life = 1. - t;
    let flash = life * life;
    let heart = c * 1.20 + Vec3::splat(0.21);
    glow(v, f.p, eye, size * (0.57 + t * 0.36), c * 1.11, life * 0.43);
    glow(v, f.p, eye, size * 0.206, heart, flash * 0.88);
    star(
        v,
        point(f.p, heart, life),
        eye,
        size * (0.43 + 0.22 * life),
        axis * 0.7,
    );
    for i in 0..8 {
        let theta = axis * PI + i as f32 * 2.4;
        let dir = x * theta.cos() + y * theta.sin();
        let normal = y * theta.cos() - x * theta.sin();
        let length = (0.38 + 0.18 * (theta * 2.9).cos()) * size;
        let start = f.p + dir * length * (0.12 + 1.31 * t);
        let end = f.p + dir * length * (1.36 + 0.64 * t);
        let width = size * normal * 0.045 * life;
        let base = start.lerp(end, 0.29);
        quad(
            v,
            point(start, c, 0.),
            point(base + width, c * 1.32, life),
            point(end, heart, 0.),
            point(base - width, heart, life),
        );
        if i % 2 == 0 {
            star(
                v,
                point(end, c * 1.46, life),
                eye,
                0.047 * size * (1. + life),
                theta + t,
            );
        }
    }
}

pub(super) fn land(v: &mut Vec<Ink>, f: &Effect, t: f32, g: &Game, eye: Vec3) {
    let age = t.sqrt();
    let life = 1. - t * t;
    let snow = g.climate.snow;
    let damp = g.climate.wet;
    let color = vec3(0.77, 0.62, 0.42)
        .lerp(vec3(0.45, 0.43, 0.31), damp)
        .lerp(vec3(0.88, 0.95, 1.12), snow);
    let light = vec3(1.27, 0.86, 0.46).lerp(vec3(0.81, 1.1, 1.32), snow.max(damp));
    let r = f.size * age;
    ring(v, f.p, r, r.min(0.18), light, life * 0.72, true);
    let mut rng = Rng(29214);
    for i in 0..31 {
        let a = i as f32 * 2.4;
        let d = forward(a);
        let height = rng.range(0.31, 1.42) * t * (1. - t) * 3.5;
        let p = f.p + d * r * rng.range(0.43, 1.07) + Vec3::Y * (0.099 + height);
        let (x, y) = axes(p, eye);
        let size = rng.range(0.38, 1.13) * (0.44 + age);
        let tint = color * rng.range(0.75, 1.29);
        let weight = life * (0.72 - 0.36 * t);
        stamp(
            v,
            point(p, tint, weight),
            Brush::Mist,
            x * size,
            y * size * 0.81,
        );
        let chip = p + d * (0.26 + 0.36 * age) + Vec3::Y * height * 1.27;
        let (sn, cs) = (a + 6.2 * t).sin_cos();
        let width = life * rng.range(0.027, 0.091);
        stamp(
            v,
            point(chip, tint * 0.74, life),
            Brush::Spark,
            (x * cs + y * sn) * width,
            (y * cs - x * sn) * width * 1.47,
        );
    }
}
