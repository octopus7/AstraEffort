use crate::{geometry::*, terrain::*};
use macroquad::prelude::*;
use std::f32::consts::{PI, TAU};

fn shore(x: f32) -> f32 {
    creek(x) - bank_width(x, false)
}

// Share rings along each curved root so tapered forks keep a continuous bark surface.
fn root(
    g: &mut Geometry,
    start: Vec3,
    end: Vec2,
    radius: f32,
    bend: f32,
    phase: f32,
) -> [Vec3; 25] {
    let from = vec2(start.x, start.z);
    let across = (end - from).normalize().perp();
    let points = std::array::from_fn(|i| {
        let t = i as f32 / 24.;
        let bow = (PI * t).sin() * (bend + 0.075 * (t * TAU + phase).sin());
        let p = from.lerp(end, t) + across * bow;
        let surface = height(p.x, p.y);
        let buried = radius * (-0.12 + 0.86 * (t * 9. + phase).cos()) * (1. - t) - 0.04 * t * t;
        let y = surface
            + buried
            + (start.y - height(from.x, from.y) - buried) * (1. - smooth(0., 0.24, t));
        vec3(p.x, y, p.y)
    });
    let mut side = Vec3::X;
    let mut previous = [Vec3::ZERO; 8];
    for (i, &p) in points.iter().enumerate() {
        let t = i as f32 / 24.;
        let axis = (points[(i + 1).min(24)] - points[i.saturating_sub(1)]).normalize();
        side = (side - axis * side.dot(axis)).normalize_or_zero();
        let up = side.cross(axis);
        let width = radius * (1. - t).powf(0.84) + 0.004;
        let ring = std::array::from_fn(|k| {
            let a = TAU * k as f32 / 8.;
            p + width
                * (side * a.cos() + up * a.sin() * 0.82)
                * (1. + 0.085 * (3. * a + phase).cos())
        });
        if i > 0 {
            for k in 0..8 {
                let j = (k + 1) % 8;
                let n = (ring[k] + ring[j]) * 0.5 - p;
                let wood = mix(
                    rgb(0x99704c),
                    rgb(0xbb9063),
                    0.48 + 0.30 * (k as f32 * 1.8 + phase).sin(),
                );
                g.quad(previous[k], previous[j], ring[j], ring[k], lit(wood, n));
            }
        }
        previous = ring;
    }
    points
}

fn exposed_roots(g: &mut Geometry) {
    let base = vec3(BANK_TREE.x, height(BANK_TREE.x, BANK_TREE.y), BANK_TREE.y);
    for (i, (dx, reach, r, bend)) in [
        (-3.67, 0.14, 0.235, -0.14),
        (-1.78, 0.28, 0.195, 0.21),
        (-0.18, 0.12, 0.17, -0.17),
        (1.73, -0.02, 0.20, 0.16),
    ]
    .into_iter()
    .enumerate()
    {
        let x = base.x + dx;
        let tip = vec2(x, shore(x) + reach);
        let pts = root(
            g,
            base + Vec3::Y * (0.43 + 0.07 * i as f32),
            tip,
            r,
            bend,
            i as f32,
        );
        for (index, spread) in [(11, -0.55), (17, 0.32)] {
            let end_x = x + spread;
            root(
                g,
                pts[index],
                vec2(end_x, shore(end_x) + 0.07),
                r * 0.34,
                -bend * 0.46,
                i as f32 + 2.3,
            );
        }
    }
}

// A short cantilever of cohesive soil remains above each scour pocket.
// Tuck both ends and the back into the heightfield, then turn the face under.
fn ledge(g: &mut Geometry, center: f32, span: f32) {
    let section = |u: f32| {
        let x = center + u * span;
        let lip = (1. - u * u).max(0.).powf(1.3);
        let top = 0.34 + 0.095 * (center * 1.43 + x * 0.62).sin() + 0.045 * (x * 4.3).sin();
        // Follow a bedding horizon across the pocket, even where the slope turns.
        let toe = shore(x);
        let (mut low, mut high) = (0., 1.05);
        for _ in 0..9 {
            let mid = (low + high) * 0.5;
            if height(x, toe - mid) < top {
                low = mid;
            } else {
                high = mid;
            }
        }
        let back = toe - high - 0.035;
        let ext = lip * (0.18 + 0.057 * (x * 7.4).sin() + 0.027 * (x * 14.2).cos());
        [
            vec3(x, top, back - 0.10),
            vec3(x, top + 0.02 * lip, back + ext * 0.64),
            vec3(x, top - 0.048 * lip, back + ext),
            vec3(x, top - 0.12 * lip, back + ext * 0.86),
            vec3(x, top - 0.18 * lip, back - 0.075),
        ]
    };
    let clay = [0xcb9b72, 0xbe916e, 0xb38764, 0x9a765c];
    for i in 0..20 {
        let a = section(i as f32 / 10. - 1.);
        let b = section((i + 1) as f32 / 10. - 1.);
        for j in 0..4 {
            let n = (a[j + 1] - a[j]).cross(b[j] - a[j]);
            g.quad(a[j], b[j], b[j + 1], a[j + 1], lit(rgb(clay[j]), n));
        }
    }
}

// Rolled and broken pieces of the same earth, with a flattened fracture face.
fn clod(g: &mut Geometry, p: Vec3, size: Vec3, rng: &mut Rng) {
    let rotation = rng.range(0., TAU);
    let mut crown = [Vec3::ZERO; 7];
    let mut rim = crown;
    let mut foot = crown;
    for k in 0..7 {
        let a = rotation + TAU * k as f32 / 7.;
        let ray = vec3(a.cos() * size.x, 0., a.sin() * size.z) * rng.range(0.76, 1.16);
        foot[k] = p + ray * 0.80 - Vec3::Y * size.y * 0.55;
        rim[k] = p + ray + Vec3::Y * size.y * rng.range(-0.18, 0.32);
        crown[k] = p + ray * rng.range(0.40, 0.78) + Vec3::Y * size.y * rng.range(0.62, 0.91);
    }
    let clay = mix(rgb(0xab7955), rgb(0xcb9d70), rng.unit());
    for k in 0..7 {
        let j = (k + 1) % 7;
        g.quad(
            foot[k],
            foot[j],
            rim[j],
            rim[k],
            lit(tint(clay, 0.90), rim[k] - p),
        );
        g.quad(
            rim[k],
            rim[j],
            crown[j],
            crown[k],
            lit(clay, rim[k] - p + Vec3::Y * size.y),
        );
        g.face(crown[k], crown[j], p + Vec3::Y * size.y, lit(clay, Vec3::Y));
    }
}

pub fn build(g: &mut Geometry) {
    exposed_roots(g);
    let mut rng = Rng::new(28471);
    for (center, span) in [(-2.22, 0.86), (-0.42, 0.62), (1.75, 1.12), (4.25, 0.82)] {
        ledge(g, center, span);
        for i in 0..9 {
            let x = center + rng.range(-span, span) * 0.78;
            let z = shore(x) + rng.range(-0.15, 0.27);
            let r = if i < 2 {
                rng.range(0.16, 0.29)
            } else {
                rng.range(0.045, 0.13)
            };
            clod(
                g,
                vec3(x, height(x, z) - 0.015, z),
                vec3(r * 1.22, r * 0.77, r * 0.92),
                &mut rng,
            );
        }
    }
}
