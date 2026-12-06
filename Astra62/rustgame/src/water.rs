use crate::{geometry::*, terrain::*};
use macroquad::prelude::*;

// Samples follow the channel, so speed and eddies turn with the banks.
// Keep the water in one draw: the refraction input is the opaque scene.
pub fn build() -> Geometry {
    const STATIONS: usize = 168;
    const LANES: usize = 28;
    let mut sheet = Geometry::default();
    let mut strip = Vec::with_capacity((STATIONS + 1) * (LANES + 1));
    let mut along = 0.;
    let mut last = vec2(-EDGE, creek(-EDGE));
    for i in 0..=STATIONS {
        let x = 2. * EDGE * i as f32 / STATIONS as f32 - EDGE;
        let center = vec2(x, creek(x));
        along += last.distance(center);
        last = center;
        let curve = (creek(x + 0.1) - creek(x - 0.1)) / 0.2;
        for j in 0..=LANES {
            let lane = j as f32 / (0.5 * LANES as f32) - 1.;
            let cross = lane * (bank_width(x, lane > 0.) + 0.16);
            let z = center.y + cross;
            let floor = height(x, z);
            let depth = (0.006 - floor).max(0.);
            let speed =
                (0.98 - 0.45 * lane.abs().powf(1.4) - 0.08 * (x * 0.65).cos()).clamp(0.3, 1.);
            let mut v = vert(
                vec3(x, 0.006, z),
                Color::new(speed, (curve + 0.5) * 0.58, 0., 1.),
                0.,
            );
            v.uv = vec2(along, cross);
            v.normal.y = depth;
            v.normal.z = smooth(0.015, 0.21, depth);
            strip.push(v);
        }
    }
    for i in 0..STATIONS {
        for j in 0..LANES {
            let at = i * (LANES + 1) + j;
            let [a, b, c, d] = [
                strip[at],
                strip[at + LANES + 1],
                strip[at + LANES + 2],
                strip[at + 1],
            ];
            sheet.tri([a, c, b]);
            sheet.tri([a, d, c]);
        }
    }
    sheet
}

pub fn wind_leaves(time: f32) -> Geometry {
    let mut air = Geometry::default();
    for i in 0..26 {
        let n = i as f32;
        let start = vec2(
            -9.2 + (n * 4.849).rem_euclid(16.1),
            -8.7 + (n * 7.312).rem_euclid(17.),
        );
        let phase = (time * 1.39 - start.x * 0.90 - start.y * 0.38 + n.sin() * 0.37)
            .rem_euclid(std::f32::consts::TAU);
        let t = phase / 2.42;
        if t > 1. {
            continue;
        }
        let fan = (t * std::f32::consts::PI).sin();
        let q = start
            + vec2(
                2.3 * t + 0.13 * (t * 5. + n).cos(),
                0.85 * t + 0.19 * (6. * t + n).sin(),
            );
        if q.abs().max_element() > EDGE || under_building(q.x, q.y) || crate::ruin::inside(q, 0.) {
            continue;
        }
        let p = vec3(q.x, height(q.x, q.y).max(0.) + 0.16 + 0.46 * fan, q.y);
        let angle = time * 3.6 + n;
        let long = vec3(0.80, 0.46 * angle.cos(), 0.34) * 0.061 * fan;
        let w = vec3(-0.31, angle.sin() * 0.82, angle.cos()) * 0.027 * fan;
        let spine = p + Vec3::Y * 0.008 * fan;
        let c = mix(rgb(0xc7b56a), rgb(0x8eaa5f), (n * 1.7).sin() * 0.5 + 0.5);
        air.face(p - long, p + w, spine, c);
        air.face(spine, p + w, p + long, c);
        air.face(p - long, spine, p - w, tint(c, 0.81));
        air.face(spine, p + long, p - w, tint(c, 0.81));
    }
    air
}
