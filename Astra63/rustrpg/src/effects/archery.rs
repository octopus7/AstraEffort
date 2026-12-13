use super::*;

pub(super) fn paint(v: &mut Vec<Ink>, g: &Game, crescent: glam::Mat4, chord: Vec3, eye: Vec3) {
    let green = vec3(0.35, 1.32, 0.83);
    for side in [-1., 1.] {
        let tip = crescent.transform_point3(vec3(0., side * 0.57, 0.139));
        let width = (chord - tip).cross(eye - tip).normalize_or(Vec3::X);
        band(v, tip, chord, width * 0.0075, green, 0.98);
        glow(v, tip, eye, 0.067, green, 0.80);
        star(
            v,
            point(tip, vec3(1.4, 1.35, 0.65), 0.77),
            eye,
            0.025,
            0.1 * g.time,
        );
    }
    let center = crescent.transform_point3(vec3(0., 0.02, -0.042));
    glow(v, center, eye, 0.114, green, 0.58);
    let h = &g.hero;
    if h.swing > 0. {
        let phase = h.progress();
        let forward = forward(h.pose_yaw());
        let right = forward.cross(Vec3::Y);
        let light = if h.stage == 4 {
            vec3(0.47, 0.95, 1.47)
        } else {
            green
        };
        if !h.dealt {
            let charge = h.draw_progress();
            let tip = center + forward * 0.23;
            let side = (tip - chord).cross(eye - tip).normalize_or(right);
            band(v, chord, tip, side * 0.024, light, charge);
            band(v, chord, tip, side * 0.009, Vec3::splat(1.56), charge);
            glow(v, tip, eye, charge * 0.21, light, charge * 0.83);
            star(
                v,
                point(tip, Vec3::splat(1.4), charge),
                eye,
                0.124 * charge,
                phase * 2.,
            );
        }
        if h.stage == 4 {
            let radius = if g.mode == Mode::Select { 0.64 } else { 1. };
            let r = (phase * 3.).min(1.) * (0.63 + phase * 0.55) * radius;
            let a = phase * PI;
            let x = right * a.cos() + Vec3::Y * a.sin();
            let y = Vec3::Y * a.cos() - right * a.sin();
            stamp(
                v,
                point(h.p + Vec3::Y * 1.096 + forward * 0.9, light, 0.91 * a.sin()),
                Brush::Sigil,
                x * r,
                y * r,
            );
        }
    }
    for arrow in &g.arrows {
        let scale = match (g.mode, arrow.stage) {
            (Mode::Select, 4) => 0.46,
            (Mode::Select, _) => 0.72,
            _ => 1.,
        };
        trail(v, arrow, eye, scale);
    }
}

fn trail(v: &mut Vec<Ink>, arrow: &SpiritArrow, eye: Vec3, scale: f32) {
    let tint = arrow.tint();
    let head = arrow.position(arrow.phase);
    let tail = (arrow.phase - 0.48).max(0.);
    let power = scale * if arrow.stage >= 3 { 1.23 } else { 1. };
    let mut a = arrow.position(tail);
    for i in 1..=14 {
        let u = i as f32 / 14.;
        let b = arrow.position(tail + u * (arrow.phase - tail));
        let width = (b - a).cross(eye - b).normalize_or(Vec3::X) * power * u.sqrt();
        band(v, a, b, width * 0.106, tint * 1.15, 0.48 * u);
        band(v, a, b, width * 0.026, tint * 0.7 + Vec3::splat(0.87), u);
        if i % 3 == 1 {
            let p = b + width * 0.082 * (i as f32 * 6.3 + arrow.phase * 5.).sin();
            star(
                v,
                point(p, tint * 1.33, u),
                eye,
                (0.036 + 0.024 * u) * scale,
                u * PI,
            );
        }
        a = b;
    }
    let (x, y) = axes(head, eye);
    let dir = (head - arrow.position(arrow.phase - 0.01)).normalize_or(y);
    let side = dir.cross(eye - head).normalize_or(x);
    let tail = head - dir * (0.31 * scale);
    for sign in [-1., 1.] {
        let tip = tail + side * sign * (0.092 * scale);
        v.extend([
            point(head, Vec3::splat(1.63), 1.),
            point(tip, tint, 0.54),
            point(tail - dir * (0.09 * scale), tint, 0.),
        ]);
    }
    glow(v, head, eye, 0.26 * power, tint, 0.73);
    star(
        v,
        point(head, Vec3::splat(1.48), 1.),
        eye,
        0.114 * power,
        0.48,
    );
}
