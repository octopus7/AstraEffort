//! The shield crest, parry burst and dispersed essence share the leaf motif.
use super::*;
const BLUE: Vec3 = vec3(0.26, 0.89, 1.31);
const MINT: Vec3 = vec3(0.23, 1.41, 1.10);

pub(super) fn guard(v: &mut Vec<Ink>, h: &Hero) {
    let face = forward(h.yaw);
    let x = face.cross(Vec3::Y);
    let center = h.p + Vec3::Y * 0.856 + face * 0.55;
    let ready = (h.parry / 0.29).clamp(0., 1.);
    let radius = 0.87 + ready * 0.071;
    let hue = BLUE.lerp(MINT, ready);
    stamp(
        v,
        point(center, hue, 0.78 + ready * 0.22),
        Brush::Sigil,
        x * radius,
        Vec3::Y * radius,
    );
}

pub(super) fn parry(v: &mut Vec<Ink>, f: &Effect, t: f32, eye: Vec3) {
    let face = forward(f.yaw);
    let x = face.cross(Vec3::Y);
    let scale = (f.size / 1.7).min(1.);
    let root = f.p + face * (0.54 + 0.34 * t) * scale - Vec3::Y * 0.12;
    let power = 1. - (1. - t).powi(3);
    let radius = (0.92 + power * 0.62) * scale;
    let life = 1. - t * t;
    stamp(
        v,
        point(root, MINT, life),
        Brush::Sigil,
        x * radius,
        Vec3::Y * radius,
    );
    let flash = (1. - t).powi(2);
    glow(v, root, eye, radius, BLUE, 0.41 * flash);
    for i in 0..12 {
        let a = i as f32 * TAU / 12.;
        let dir = x * a.cos() + Vec3::Y * a.sin();
        let p = root + dir * radius * (1. + 0.17 * power);
        if p.y < floor(p).y {
            continue;
        }
        star(v, point(p, MINT, life), eye, 0.128 * life * scale, a * 0.27);
        if i % 2 == 0 {
            let outer = p + dir * (power * 0.75 * scale);
            band(
                v,
                p,
                outer,
                (x * a.sin() - Vec3::Y * a.cos()) * 0.031,
                MINT,
                flash,
            );
        }
    }
}

pub(super) fn scatter(v: &mut Vec<Ink>, f: &Effect, t: f32, eye: Vec3) {
    let life = (1. - t).powi(2);
    let c = f.tint * 1.41;
    let rising = f.p + Vec3::Y * (0.14 + t * 1.18);
    glow(v, rising, eye, f.size * 0.58, c, life * 0.50);
    for i in 0..16 {
        let a = i as f32 * 2.4;
        let r = (0.26 + 0.13 * a.sin()) * (0.42 + 1.46 * t);
        let p = f.p
            + forward(a + t * 2.6) * r
            + Vec3::Y * ((i % 4) as f32 * 0.21 + t * (0.63 + 0.61 * a.cos()));
        let (x, y) = axes(p, eye);
        let size = (1. - t * t) * (0.043 + 0.033 * (a * 4.2 + t * 8.).cos().abs());
        if i % 3 == 0 {
            star(v, point(p, BLUE, 1. - t), eye, size * 1.5, a + t * 3.);
        } else {
            stamp(
                v,
                point(p, BLUE, 1. - t * t),
                Brush::Spark,
                x * size * 0.65,
                y * size * 1.64,
            );
        }
    }
}

pub(super) fn gem(v: &mut Vec<Ink>, g: &Gem, eye: Vec3) {
    let p = g.p;
    let t = g.age;
    let up = Vec3::Y;
    let (x, _) = axes(p, eye);
    let shine = 0.5 + 0.5 * (t * 16.).sin();
    glow(v, p, eye, 0.242 + 0.083 * shine, BLUE, 0.56);
    let point_at = |i: usize| {
        let a = i as f32 * TAU / 6. + t * 5.;
        let d = forward(a);
        let c = BLUE * (0.74 + 0.57 * a.cos().max(0.));
        (p + d * 0.085, c)
    };
    let normal = (eye - p).normalize_or(Vec3::Z);
    for i in 0..6 {
        let (a, c) = point_at(i);
        let (b, _) = point_at(i + 1);
        if ((a + b) * 0.5 - p).dot(normal) < -0.02 {
            continue;
        }
        let top = point(p + up * 0.115, vec3(1.19, 1.6, 1.82), 1.);
        let base = point(p - up * 0.141, vec3(0.12, 0.47, 1.26), 1.);
        v.extend([
            top,
            point(a, c, 1.),
            point(b, c, 1.),
            base,
            point(a, c * 0.76, 1.),
            point(b, c * 0.76, 1.),
        ]);
    }
    star(
        v,
        point(p + x * 0.024 + up * 0.056, Vec3::ONE, shine),
        eye,
        0.093,
        0.25,
    );
}

pub(super) fn heal(v: &mut Vec<Ink>, f: &Effect, t: f32, eye: Vec3) {
    let life = 1. - t * t;
    for i in 0..5 {
        let angle = i as f32 * TAU / 5. + 2.74 * t;
        let r = f.size * (0.86 - t * 0.54);
        let p = f.p + forward(angle) * r + Vec3::Y * (0.12 + 0.97 * t + 0.081 * angle.sin());
        let tail = p - forward(angle + 1.3) * 0.12 - Vec3::Y * 0.31;
        let n = (eye - p).cross(p - tail).normalize_or_zero();
        quad(
            v,
            point(tail, MINT, 0.),
            point(tail + 0.015 * n, MINT, 0.),
            point(p + n * 0.019, MINT, 0.47 * life),
            point(p - n * 0.019, MINT, 0.47 * life),
        );
        star(v, point(p, MINT, life), eye, 0.064 * life, angle * 0.15);
    }
}
