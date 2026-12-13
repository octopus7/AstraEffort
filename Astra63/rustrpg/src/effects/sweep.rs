use super::*;
use crate::pose::HeroPose;
use glam::Mat4;

pub(super) fn crystal(v: &mut Vec<Ink>, pose: &HeroPose, g: &Game, eye: Vec3) {
    let at = |z: f32| pose.crystal.transform_point3(Vec3::Z * z);
    let azure = vec3(0.33, 0.87, 1.28);
    let x = pose
        .crystal
        .z_axis
        .truncate()
        .cross(eye - at(0.))
        .normalize_or(Vec3::Y);
    band(v, at(0.16), at(1.015), x * 0.087, azure, 0.25);
    glow(v, at(0.118), eye, 0.129, azure, 0.28);
    if pose.path.len() < 2 {
        return;
    }
    let special = g.hero.stage == 4;
    let tint = if special {
        vec3(0.11, 0.86, 1.45)
    } else {
        vec3(1.34, 0.69, 0.15)
    };
    let core = if special {
        vec3(0.82, 1.59, 1.82)
    } else {
        vec3(1.83, 1.47, 0.77)
    };
    let sample = |(m, weight): (Mat4, f32), radius: f32, color: Vec3, a: f32| {
        let width = 1. - (1. - weight).powi(3);
        let p = m.transform_point3(Vec3::Z * (1.004 - (1.004 - radius) * width));
        point(p, color, a * weight)
    };
    for pair in pose.path.windows(2) {
        for (a, b, ca, cb, sa, sb) in [
            (1.105, 1.012, tint, core, 0., 0.58),
            (1.012, 0.981, core, core, 0.94, 0.88),
            (0.981, 0.86, core, tint, 0.68, 0.5),
            (0.86, 0.26, tint, tint, 0.5, 0.),
            (0.64, 0.624, core, tint, 0.35, 0.08),
        ] {
            quad(
                v,
                sample(pair[0], a, ca, sa),
                sample(pair[1], a, ca, sa),
                sample(pair[1], b, cb, sb),
                sample(pair[0], b, cb, sb),
            );
        }
    }
    let intensity = pose.path.last().unwrap().1;
    glow(v, at(1.015), eye, 0.16, core, intensity * 0.62);
}

pub(super) fn crescent(v: &mut Vec<Ink>, f: &Effect, t: f32) {
    let spin = f.kind == FxKind::Spin;
    let lifted = f.kind == FxKind::Lift;
    let rainbow = spin && f.size > 4.;
    let side = f.size.signum();
    let force = 1. - (1. - t).powi(2);
    let angle = if spin { TAU * 0.95 } else { PI * 0.91 };
    let base = f.size.abs() * (0.63 + 0.39 * force);
    let tint = f.tint * 1.31;
    let life = (1. - t * t) * (1. - t * 0.28);
    let center = f.p + Vec3::Y * if lifted { 0.15 } else { 0. };
    let sample = |u: f32, d: f32, layer: f32| {
        let q = (u - 0.56) * angle + force * 0.78 + layer * 2.4;
        let a = -q * side;
        let dir = if lifted {
            forward(f.yaw) * q.cos() + Vec3::Y * q.sin()
        } else {
            let tilt = if spin { 0.066 } else { 0.266 };
            forward(f.yaw + a) + Vec3::Y * (a.sin() * tilt + layer * 0.15)
        };
        let shape = (u * PI).sin().max(0.).sqrt();
        let width = (0.51 + 0.16 * life) * (1. - layer * 0.61) * shape;
        let taper = 0.77 + u * 0.23;
        let radius =
            base * taper * (1. - 0.27 * layer) + (d * width) * if d > 0. { 0.48 } else { 1. };
        let mut ink = point(
            center + dir * radius,
            tint,
            life * shape * (1. - 0.28 * layer),
        );
        ink.uv = [(Brush::Arc as u32 * 4) as f32 + u, d];
        ink
    };
    let steps = if spin { 86 } else { 52 };
    let layers = if rainbow { 2 } else { 1 };
    for layer in 0..layers {
        let layer = layer as f32;
        for i in 0..steps {
            let a = i as f32 / steps as f32;
            let b = (i + 1) as f32 / steps as f32;
            for (start, end) in [(-1., 0.), (0., 1.)] {
                quad(
                    v,
                    sample(a, start, layer),
                    sample(b, start, layer),
                    sample(b, end, layer),
                    sample(a, end, layer),
                );
            }
        }
    }
}
