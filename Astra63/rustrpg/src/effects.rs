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
    let x = (eye - p).cross(Vec3::Y).normalize_or_zero() * size;
    let y = x.cross((eye - p).normalize_or_zero());
    let q = |i: i32| {
        let t = i as f32 * TAU / 16.;
        point(p + x * t.cos() + y * t.sin(), c, 0.)
    };
    for i in 0..16 {
        v.extend([point(p, c, a), q(i), q(i + 1)])
    }
}
pub fn paint(g: &Game, hand: (Vec3, Vec3), eye: Vec3) -> Vec<Ink> {
    let mut v = Vec::with_capacity(10000);
    let azure = vec3(0.39, 0.88, 1.);
    let honey = vec3(1., 0.79, 0.17);
    let red = vec3(1., 0.34, 0.14);
    let (a, b) = hand;
    let u = (b - a).normalize_or_zero();
    let right = u.cross((eye - a).normalize_or_zero()).normalize_or(Vec3::X);
    let start = a + u * 0.11;
    let end = b + u * 0.065;
    band(&mut v, start, end, right * 0.10, azure, 0.46);
    for sign in [-1., 1.] {
        let side = right * 0.034 * sign;
        quad(
            &mut v,
            point(start, Vec3::ONE, 1.),
            point(end, Vec3::ONE, 1.),
            point(b - u * 0.07 + side * 0.61, azure, 1.),
            point(start + side, azure, 1.),
        );
    }
    band(
        &mut v,
        start - right * 0.13,
        start + right * 0.13,
        u * 0.043,
        honey,
        1.,
    );
    glow(&mut v, start, eye, 0.092, Vec3::ONE, 0.87);
    if g.hero.dodge > 0. {
        for i in 0..6 {
            let a = g.hero.p
                + Vec3::Y * (0.25 + 0.16 * i as f32)
                + forward(g.hero.yaw + PI * 0.5) * (i as f32 * 3.59).cos() * 0.28;
            band(
                &mut v,
                a,
                a - g.hero.dash_dir * g.hero.dodge * 7.,
                Vec3::Y * 0.09,
                azure,
                0.64,
            );
        }
    }
    if g.hero.guard {
        let c = g.hero.p + Vec3::Y * 0.84 + forward(g.hero.yaw) * 0.55;
        let x = forward(g.hero.yaw + PI * 0.5);
        let y = Vec3::Y;
        let q = |i: usize| {
            let a = i as f32 * TAU / 44.;
            c + (x * a.cos() + y * a.sin()) * 0.78
        };
        for i in 0..44 {
            quad(
                &mut v,
                point(q(i), azure, 0.85),
                point(q(i + 1), azure, 0.85),
                point(c.lerp(q(i + 1), 0.87), azure, 0.12),
                point(c.lerp(q(i), 0.87), azure, 0.12),
            )
        }
        glow(&mut v, c, eye, 0.85, azure, 0.34)
    }
    for e in &g.enemies {
        if e.wind > 0. && e.alive() {
            let t = 1. - e.wind / e.kind.windup();
            let (p, r) = if e.throw {
                (e.aim, 3.3)
            } else {
                (
                    e.p + forward(e.yaw) * e.kind.reach() * 0.48,
                    e.kind.reach() * 0.71,
                )
            };
            ring(&mut v, p, r, 0.09, red, 0.93, true);
            ring(&mut v, p, r * t, r * t, red, 0.54, true);
            glow(
                &mut v,
                e.p + Vec3::Y * (e.kind.height() + 0.23),
                eye,
                0.13 + t * 0.17,
                red,
                1.,
            );
        }
    }
    for r in &g.rocks {
        ring(&mut v, r.to, 3.3, 0.15, red, 1., true);
        ring(&mut v, r.to, 3.3, 3.3, red, 0.74, true);
        ring(&mut v, r.to, 3.3 * (1. - r.age), 0.08, honey, 1., true);
    }
    for gem in &g.gems {
        let p = gem.p;
        let x = (eye - p).normalize().cross(Vec3::Y) * 0.076;
        glow(&mut v, p, eye, 0.32, azure, 0.76);
        quad(
            &mut v,
            point(p + x, azure, 1.),
            point(p + Vec3::Y * 0.115, Vec3::ONE, 1.),
            point(p - x, azure, 1.),
            point(p - Vec3::Y * 0.115, Vec3::ONE, 1.),
        )
    }
    for f in &g.fx {
        let t = f.time / f.life;
        let fade = (1. - t * t).max(0.);
        let p = f.p;
        let c = f.tint;
        let sz = f.size;
        match f.kind {
            FxKind::Slash | FxKind::Spin | FxKind::Lift => {
                let count = 54;
                let spin = f.kind == FxKind::Spin;
                let lift = f.kind == FxKind::Lift;
                let arc = if spin { TAU * 0.99 } else { PI * 0.97 };
                let rad = sz.abs() * (0.6 + t * 0.34);
                let arcpoint = |j: i32, d: f32, alpha: f32, c: Vec3| {
                    let q = j as f32 / count as f32;
                    let a = (q - 0.61 + t * 0.52) * sz.signum() * arc;
                    let width = (q * PI).sin().max(0.).sqrt();
                    let direction = if lift {
                        forward(f.yaw) * a.cos() + Vec3::Y * a.sin()
                    } else {
                        forward(f.yaw + a)
                            + Vec3::Y * (a.sin() * if spin { 0.08 } else { 0.25 } * sz.signum())
                    };
                    let v = if lift { p + Vec3::Y * 0.15 } else { p };
                    point(v + direction * (rad + d * width), c, fade * width * alpha)
                };
                for i in 0..count {
                    for (a, b, op) in [(0.06, 0.37, 0.0), (-0.045, -0.57, 0.0), (0.06, -0.045, 1.)]
                    {
                        quad(
                            &mut v,
                            arcpoint(i, a, 1., c.lerp(Vec3::ONE, 0.63)),
                            arcpoint(i + 1, a, 1., c.lerp(Vec3::ONE, 0.63)),
                            arcpoint(i + 1, b, op, c),
                            arcpoint(i, b, op, c),
                        );
                    }
                }
            }
            FxKind::Shard => {
                let w = f.v.cross(eye - p).normalize_or_zero() * f.size * fade;
                band(&mut v, p, p - f.v * 0.062, w, c, fade);
            }
            FxKind::Hit => {
                glow(&mut v, p, eye, sz * (0.86 + t), c, fade);
                glow(&mut v, p, eye, sz * 0.51, Vec3::ONE, fade);
                for i in 0..7 {
                    let a = i as f32 * 2.7;
                    let dir = (eye - p).normalize().cross(Vec3::Y) * a.sin() + Vec3::Y * a.cos();
                    band(
                        &mut v,
                        p,
                        p + dir * sz * (t + 0.36),
                        dir.cross(eye - p).normalize_or_zero() * 0.048,
                        c,
                        fade,
                    );
                }
            }
            FxKind::Flash | FxKind::Block => {
                glow(&mut v, p, eye, sz * (0.5 + t), c, fade);
                band(
                    &mut v,
                    p - Vec3::Y * 0.41,
                    p + Vec3::Y * sz * (1. + t),
                    forward(g.yaw + PI * 0.5) * 0.27 * fade,
                    c,
                    fade,
                )
            }
            FxKind::Blast | FxKind::Dust => ring(&mut v, p, sz * t.sqrt(), 0.72, c, fade, true),
            FxKind::Heal => ring(
                &mut v,
                p + Vec3::Y * t,
                sz * (1. - 0.47 * t),
                0.07,
                c,
                fade,
                false,
            ),
        }
    }
    v
}
