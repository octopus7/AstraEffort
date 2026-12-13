//! A gentle updraft of leaves and glints around the live character preview.
use super::*;

pub(super) fn paint(v: &mut Vec<Ink>, g: &Game, eye: Vec3) {
    let t = g.time;
    let p = g.hero.p;
    let gold = vec3(1.52, 1.18, 0.56);
    let accent = if g.hero.role == Role::Elf {
        vec3(0.48, 1.28, 0.85)
    } else {
        vec3(0.43, 1.05, 1.56)
    };
    let center = p + Vec3::Y * 0.034;
    let x = forward(t * 0.15) * 0.72;
    let z = x.cross(Vec3::Y);
    stamp(v, point(center, accent, 0.59), Brush::Sigil, x, z);
    for i in 0..40 {
        let seed = i as f32 * 2.39996;
        let life = (t * (0.098 + 0.032 * seed.cos()) + 0.38 * seed).fract();
        let a = seed + life * 1.9;
        let r = 0.54 + 0.67 * (seed.sin() + 1.);
        let pos = p + Vec3::Y * life * 1.98 + vec3(a.sin() * r, 0., -0.55 + a.cos() * 0.78);
        let fade = (life * PI).sin().powi(2);
        let tint = if i % 3 == 0 { accent } else { gold };
        let s = 0.015 + 0.023 * (seed * 3.).sin().abs();
        if i % 4 == 0 {
            let (x, y) = axes(pos, eye);
            let (sin, cos) = (t * 1.38 + seed).sin_cos();
            stamp(
                v,
                point(pos, tint, 0.77 * fade),
                Brush::Leaf,
                (x * cos + y * sin) * s * 0.62,
                (y * cos - x * sin) * s * 1.28,
            );
        } else {
            star(v, point(pos, tint, fade), eye, s, seed + 0.52 * t);
            glow(v, pos, eye, s * 1.67, tint, 0.21 * fade);
        }
    }
}
