use super::*;
const AZURE: Vec3 = vec3(0.19, 1.05, 1.48);
const FOAM: Vec3 = vec3(0.66, 1.34, 1.53);

// Sample the changing center, width vector and opacity together, so tapered
// tips follow the same curve as the narrow, bright line down each ribbon.
fn wisp(v: &mut Vec<Ink>, n: usize, color: Vec3, path: impl Fn(f32) -> (Vec3, Vec3, f32)) {
    let mut previous = None;
    for i in 0..=n {
        let u = i as f32 / n as f32;
        let (p, width, opacity) = path(u);
        let border = |sign: f32| {
            let mut ink = point(p + width * sign, color, opacity);
            ink.uv = [(Brush::Feather as u32 * 4) as f32 + u, sign];
            ink
        };
        let edge = (border(-1.), border(1.));
        if let Some((a, b)) = previous {
            quad(v, a, edge.0, edge.1, b);
        }
        previous = Some(edge);
    }
}

pub(super) fn dash(v: &mut Vec<Ink>, h: &Hero, eye: Vec3) {
    let t = (1. - h.dodge / 0.29).clamp(0., 1.);
    let right = h.dash_dir.cross(Vec3::Y);
    let life = (t * PI).sin().max(0.).sqrt();
    let distance = (t * 4.43).min(2.64);
    let center = h.p + Vec3::Y * 0.68;
    for i in 0..5 {
        let a = i as f32 * 2.4;
        let color = if i % 2 == 0 { AZURE } else { FOAM };
        wisp(v, 18, color, |u| {
            let spin = a + t * 3.35 - u * 1.68;
            let spoke = right * spin.cos() + Vec3::Y * spin.sin();
            let radius = 0.33 + 0.27 * u + 0.07 * (u * 4.7 + t * 8.).sin();
            let p = center + spoke * radius - h.dash_dir * (u * distance - 0.042);
            let width = (u * PI).sin().max(0.);
            (
                p,
                spoke * width * (0.108 + 0.096 * (1. - u)),
                life * (1. - u) * 1.22,
            )
        });
    }
    for i in 0..16 {
        let angle = i as f32 * 2.4;
        let u = (i as f32 * 0.377 + t * 1.83).fract();
        let dir = right * angle.cos() + Vec3::Y * angle.sin();
        let p = center + dir * (0.25 + u * 0.54) - h.dash_dir * (u * distance);
        let pulse = (u * PI).sin() * life;
        star(v, point(p, FOAM, pulse), eye, 0.056 * pulse, angle + t);
    }
    glow(v, center, eye, 0.73, AZURE, 0.18 * life);
}

pub(super) fn spell(v: &mut Vec<Ink>, f: &Effect, t: f32, eye: Vec3) {
    let radius = f.size * t.sqrt();
    let lift = (PI * t).sin().max(0.);
    let life = (1. - t * t) * ((t + 0.02) * 10.).min(1.);
    let base = floor(f.p);
    let pulse = 1. - (1. - t).powi(3);
    ring(
        v,
        base,
        radius,
        0.174_f32.min(radius),
        AZURE,
        life * 0.69,
        true,
    );
    ring(
        v,
        base,
        radius * 0.91,
        0.058_f32.min(radius * 0.91),
        FOAM,
        life * 0.83,
        true,
    );
    for i in 0..5 {
        let phase = i as f32 * 2.4;
        let offset = phase + f.yaw - 5.48 * pulse;
        let height = if i % 2 == 0 { 1.12 } else { 0.48 };
        let c = if i % 2 == 0 { AZURE } else { FOAM };
        wisp(v, 42, c, |u| {
            let angle = offset + 2.74 * u;
            let reach = radius * (1. - u * 0.47 + phase.cos() * 0.091);
            let p = floor(base + forward(angle) * reach)
                + Vec3::Y * (0.083 + height * lift * (0.22 + u * u * 1.25));
            let shape = (u * PI).sin().max(0.);
            let width = (0.24 + height * 0.144) * shape * (1. - 0.39 * u);
            let normal = Vec3::Y * 0.84 + forward(angle) * 0.69;
            (p, normal * width, shape.sqrt() * life * 0.82)
        });
    }
    let mut rng = Rng(124739);
    for i in 0..55 {
        let a = rng.value() * TAU + f.yaw;
        let theta = a - pulse * (1. + rng.value() * 2.);
        let p = floor(base + forward(theta) * (radius * rng.range(0.44, 1.18)))
            + Vec3::Y * (0.10 + rng.range(0.12, 2.1) * lift);
        let size = rng.range(0.048, 0.114) * life;
        let (x, y) = axes(p, eye);
        let (s, c) = (a + t * 9.83).sin_cos();
        if i % 3 == 0 {
            star(v, point(p, FOAM, life), eye, size, a + t);
        } else {
            let leaf = if i % 3 == 1 {
                vec3(0.34, 1.25, 1.08)
            } else {
                vec3(0.68, 0.95, 0.24)
            };
            stamp(
                v,
                point(p, leaf, life),
                Brush::Leaf,
                (x * c + y * s) * size * 0.42,
                (y * c - x * s) * size,
            );
        }
    }
}
