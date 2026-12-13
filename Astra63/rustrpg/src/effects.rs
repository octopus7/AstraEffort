mod aegis;
mod archery;
mod impact;
mod roster;
mod steps;
mod sweep;
mod wind;
use crate::{game::*, render::Ink};
use glam::{Vec3, vec3};
use std::f32::consts::{PI, TAU};
fn point(p: Vec3, c: Vec3, a: f32) -> Ink {
    Ink {
        p: p.into(),
        uv: [0.; 2],
        color: c.extend(a.clamp(0., 1.)).into(),
    }
}
// Effect vertices share the HUD buffer. In the effects pass each brush
// occupies a disjoint interval of U. Zero remains the solid vertex gradient.
#[derive(Clone, Copy)]
enum Brush {
    Glow = 1,
    Boot,
    Mist,
    Drop,
    Leaf,
    Star,
    Arc,
    Spark,
    Feather,
    Sigil,
}
fn stamp(v: &mut Vec<Ink>, center: Ink, brush: Brush, x: Vec3, y: Vec3) {
    let corner = |a: f32, b: f32| {
        let p = Vec3::from(center.p) + x * a + y * b;
        let world = if matches!(brush, Brush::Boot) {
            floor(p) + Vec3::Y * 0.016
        } else {
            p
        };
        Ink {
            p: world.into(),
            uv: [(brush as u32 * 4) as f32 + a, b],
            ..center
        }
    };
    quad(
        v,
        corner(-1., -1.),
        corner(1., -1.),
        corner(1., 1.),
        corner(-1., 1.),
    );
}

fn star(v: &mut Vec<Ink>, ink: Ink, eye: Vec3, size: f32, angle: f32) {
    let (x, y) = axes(ink.p.into(), eye);
    let (s, c) = angle.sin_cos();
    stamp(
        v,
        ink,
        Brush::Star,
        (x * c + y * s) * size,
        (y * c - x * s) * size * 1.32,
    );
}

fn axes(p: Vec3, eye: Vec3) -> (Vec3, Vec3) {
    let normal = (eye - p).normalize_or(Vec3::Z);
    let x = Vec3::Y.cross(normal).normalize_or(Vec3::X);
    (x, normal.cross(x))
}

fn quad(v: &mut Vec<Ink>, a: Ink, b: Ink, c: Ink, d: Ink) {
    v.extend([a, b, c, c, d, a])
}
fn band(v: &mut Vec<Ink>, a: Vec3, b: Vec3, w: Vec3, c: Vec3, alpha: f32) {
    for sign in [-1., 1.] {
        let d = w * sign;
        quad(
            v,
            point(a, c, alpha),
            point(b, c, alpha),
            point(b + d, c, 0.),
            point(a + d, c, 0.),
        )
    }
}
fn ring(v: &mut Vec<Ink>, pos: Vec3, r: f32, width: f32, color: Vec3, opacity: f32, terrain: bool) {
    let p = |i: usize, d: f32| {
        let p = pos + forward(TAU * (i as f32 / 64.)) * d;
        if terrain {
            floor(p) + Vec3::Y * 0.065
        } else {
            p
        }
    };
    for i in 0..64 {
        quad(
            v,
            point(p(i, r), color, opacity),
            point(p(i + 1, r), color, opacity),
            point(p(i + 1, r - width), color, 0.),
            point(p(i, r - width), color, 0.),
        );
    }
}
fn glow(v: &mut Vec<Ink>, p: Vec3, eye: Vec3, size: f32, c: Vec3, a: f32) {
    let (x, y) = axes(p, eye);
    stamp(v, point(p, c, a), Brush::Glow, x * size, y * size);
}
pub fn paint(g: &Game, pose: &crate::pose::HeroPose, eye: Vec3) -> Vec<Ink> {
    let mut v = Vec::with_capacity(10000);
    if g.mode == Mode::Select {
        roster::paint(&mut v, g, eye);
    }
    steps::paint(&mut v, g, eye);
    let red = vec3(1., 0.34, 0.14);
    if let Some(chord) = pose.chord {
        archery::paint(&mut v, g, pose.crystal, chord, eye);
    } else {
        sweep::crystal(&mut v, pose, g, eye);
    }
    if g.hero.dodge > 0. {
        wind::dash(&mut v, &g.hero, eye);
    }
    if g.hero.guard {
        aegis::guard(&mut v, &g.hero);
    }
    for e in &g.enemies {
        if e.wind > 0. && e.alive() {
            let t = 1. - e.wind / e.kind.windup();
            let p = e.p + Vec3::Y * (e.kind.height() + 0.21);
            let force = 0.65 + 0.35 * t;
            glow(
                &mut v,
                p,
                eye,
                (0.26 + e.kind.height() * 0.055) * force,
                red,
                0.69,
            );
            star(
                &mut v,
                point(p, vec3(1.62, 0.38, 0.11), force),
                eye,
                (0.09 + 0.128 * t) * force,
                0.18 * t,
            );
        }
    }
    for gem in &g.gems {
        aegis::gem(&mut v, gem, eye);
    }
    for f in &g.fx {
        let t = f.time / f.life;
        match f.kind {
            FxKind::Slash | FxKind::Spin | FxKind::Lift => sweep::crescent(&mut v, f, t),
            FxKind::Shard => impact::spark(&mut v, f, t, eye),
            FxKind::Hit => impact::burst(&mut v, f, t, eye),
            FxKind::Flash => aegis::scatter(&mut v, f, t, eye),
            FxKind::Block => aegis::parry(&mut v, f, t, eye),
            FxKind::Blast => wind::spell(&mut v, f, t, eye),
            FxKind::Dust => impact::land(&mut v, f, t, g, eye),
            FxKind::Heal => aegis::heal(&mut v, f, t, eye),
        }
    }
    v
}
