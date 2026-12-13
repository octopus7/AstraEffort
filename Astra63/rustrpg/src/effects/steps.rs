//! Wet and powdery surfaces react to contact, even after the weather changes.
use super::*;

pub(super) fn paint(v: &mut Vec<Ink>, g: &Game, eye: Vec3) {
    for step in &g.steps {
        let age = (g.time - step.born).max(0.);
        let face = forward(step.yaw);
        let right = face.cross(Vec3::Y);
        let snow = step.snow.min(g.climate.snow);
        let water = step.wet.min(g.climate.wet) * (1. - snow);
        let fade = 1. - (age / 5.8).powi(3);
        if snow > 0.025 {
            let ink = point(step.p, vec3(0.32, 0.52, 0.81), snow * fade * 0.76);
            stamp(v, ink, Brush::Boot, right * 0.105, face * 0.156);
        }
        if age > 0.58 {
            continue;
        }
        let t = age / 0.58;
        let air = (1. - t).powi(2);
        let dry = 1. - (snow + water).min(1.);
        let force = step.force;
        let seed = (step.p.x + step.p.z * 17.4).to_bits();
        if water > 0.015 && t < 0.61 {
            ring(
                v,
                step.p,
                0.07 + t * 0.62,
                0.038,
                vec3(0.66, 0.89, 1.17),
                water * air * 0.56,
                true,
            );
        }
        if dry + snow > 0.03 {
            let cloud = vec3(0.95, 0.87, 0.53).lerp(vec3(0.94, 0.99, 1.14), snow);
            for i in [-1., 1.] {
                let p =
                    step.p + right * i * t * 0.24 - face * t * 0.33 + Vec3::Y * (0.079 + 0.17 * t);
                let (x, y) = axes(p, eye);
                let size = (0.14 + t * 0.36) * force;
                stamp(
                    v,
                    point(p, cloud, air * (0.27 * dry + 0.68 * snow)),
                    Brush::Mist,
                    x * size,
                    y * size * 0.68,
                );
            }
        }
        // Seed by particle, so an early landing cannot re-roll its neighbors.
        for i in 0_u32..10 {
            let mut rng = Rng(seed ^ i.wrapping_mul(0x9e37_79b9));
            let dir = right * rng.range(-1.69, 1.69) - face * rng.range(0.06, 1.50);
            let launch = rng.range(1.1, 3.26) * force;
            let height = (launch - age * 7.9) * age;
            if height <= 0. {
                continue;
            }
            let p = step.p + Vec3::Y * (height + 0.04) + dir * age;
            let (x, y) = axes(p, eye);
            let size = rng.range(0.009, 0.023);
            let life = 1. - t * t;
            if dry > 0.025 && i < 5 {
                let (s, c) = (i as f32 * 2.75 + t * 9.).sin_cos();
                let leaf = vec3(0.50, 0.77, 0.13).lerp(vec3(0.97, 0.83, 0.26), rng.value());
                stamp(
                    v,
                    point(p, leaf, life * dry),
                    Brush::Leaf,
                    (x * c + y * s) * size,
                    (y * c - x * s) * size * 2.14,
                );
            }
            if water + snow > 0.025 {
                let tint = vec3(0.78, 1., 1.21).lerp(vec3(1.15, 1.18, 1.20), snow);
                let tangent = dir + Vec3::Y * (launch - 15.8 * age);
                let axis = x * x.dot(tangent) + y * y.dot(tangent);
                let scale = 1. + snow * 0.4;
                stamp(
                    v,
                    point(p, tint, (water + snow) * life),
                    Brush::Drop,
                    axis.cross((p - eye).normalize_or(Vec3::Z)).normalize_or(x)
                        * size
                        * 0.72
                        * scale,
                    axis.normalize_or(y) * size * (1.15 + water * 1.42),
                );
            }
        }
    }
}
