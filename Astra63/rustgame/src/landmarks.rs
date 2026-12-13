//! Joinery and masonry at the two crossings of the paths.
use super::{mesh::*, terrain::*};
use glam::*;
use std::f32::consts::TAU;
const UP: Vec3 = Vec3::Y;

fn bridge(m: &mut Mesh, rng: &mut Rng) {
    let [a, b] = SPAN.map(|q| ground(q) + UP * 0.032);
    let run = (b - a).normalize();
    let right = UP.cross(run);
    let at = |t: f32, w: f32, h: f32| a.lerp(b, t) + UP * (1.425 * t * (1. - t) + h) + right * w;
    let plank = rgb(0xc28951);
    let ash = rgb(0x9d6439);
    let sap = rgb(0xd3995e);
    // Stacked bent stringers, joined under the deck with cross bars.
    for sign in [-1., 1.] {
        for i in 0..18 {
            let t = i as f32 / 18.;
            let u = (i + 1) as f32 / 18.;
            for (y, w, d, col) in [
                (-0.18, 0.59, 0.17, ash),
                (-0.289, 0.563, 0.086, rgb(0x734329)),
            ] {
                m.beam(
                    at(t - 0.003, w * sign, y),
                    at(u + 0.003, w * sign, y),
                    0.146,
                    d,
                    col,
                    Mat::Wood,
                );
            }
        }
        for t in [0.08, 0.92] {
            let r = if t < 0.5 { 1. } else { -1. };
            m.beam(
                at(t, sign * 0.556, -0.07),
                at(t, sign * 0.556, -0.83),
                0.165,
                0.165,
                ash,
                Mat::Wood,
            );
            m.beam(
                at(t, sign * 0.556, -0.79),
                at(t + r * 0.189, sign * 0.556, -0.296),
                0.147,
                0.154,
                ash,
                Mat::Wood,
            );
            for tier in 0..2 {
                let p = at(
                    t - r * 0.024,
                    tier as f32 * sign * 0.44 + sign * 0.509,
                    -0.59 - 0.14 * tier as f32,
                );
                m.rock(
                    p,
                    vec3(0.388, 0.416, 0.409),
                    Quat::from_rotation_y(t * 4.),
                    rng.unit() * 27.,
                    rgb(0x978a7a),
                    Mat::Stone,
                );
            }
        }
    }
    for i in 0..25 {
        let t = (i as f32 + 0.5) / 25.;
        let w = rng.range(0.805, 0.848);
        let col = plank.lerp(sap, rng.unit()) * rng.range(0.946, 1.041);
        let x = right;
        let y = (at(t + 0.02, 0., 0.) - at(t - 0.02, 0., 0.)).normalize();
        let rot = Quat::from_mat3(&Mat3::from_cols(x.cross(y).normalize(), x, y));
        m.block(
            at(t, 0., -0.043),
            vec3(0.09, 2. * w, 0.172),
            rot,
            col,
            Mat::Wood,
        );
        for side in [-1., 1.] {
            let p = at(t, side * 0.533, 0.001);
            m.cylinder(
                p - UP * 0.008,
                p + UP * 0.006,
                0.015,
                0.013,
                7,
                rgb(0x594437),
                Mat::Metal,
            );
        }
    }
    for side in [-1., 1.] {
        for i in 0..=5 {
            let t = 0.019 + 0.962 * (i as f32 / 5.);
            let post = at(t, side * 0.707, -0.188);
            let tip = at(t, side * 0.729, rng.range(0.721, 0.766));
            m.beam(
                post,
                tip,
                0.132,
                0.135,
                plank * rng.range(0.93, 1.025),
                Mat::Wood,
            );
            m.block(
                tip,
                vec3(0.134, 0.022, 0.134),
                Quat::from_rotation_y(run.x.atan2(run.z)),
                sap,
                Mat::EndGrain,
            );
            for h in [0.273, 0.569] {
                let pin = at(t, side * 0.79, h);
                m.cylinder(
                    pin - right * side * 0.03,
                    pin + right * side * 0.016,
                    0.025,
                    0.022,
                    7,
                    ash * 0.7,
                    Mat::EndGrain,
                );
                if i > 0 {
                    for j in 0..3 {
                        let l = t - 0.962 * (3 - j) as f32 / 15.;
                        let r = l + 0.962 / 15.;
                        m.beam(
                            at(l - 0.001, side * 0.695, h),
                            at(r + 0.001, side * 0.695, h),
                            0.078,
                            0.105,
                            if h > 0.4 { sap } else { plank },
                            Mat::Wood,
                        );
                    }
                }
            }
        }
    }
}

fn fence(m: &mut Mesh, points: &[(f32, f32)], r: &mut Rng) {
    let mut last = None;
    for (k, q) in points.windows(2).enumerate() {
        let a = Vec2::from(q[0]);
        let b = Vec2::from(q[1]);
        let count = ((a.distance(b) / 1.17).round() as usize).max(1);
        let normal = vec3(b.y - a.y, 0., a.x - b.x).normalize();
        for i in (if k == 0 { 0 } else { 1 })..=count {
            let t = i as f32 / count as f32;
            let foot = ground(a.lerp(b, t));
            let tilt = vec3(
                r.range(-0.046, 0.046),
                r.range(0.666, 0.783),
                r.range(-0.053, 0.053),
            );
            let oak = rgb(0xb47a48) * r.range(0.86, 1.09);
            m.beam(foot - UP * 0.117, foot + tilt, 0.117, 0.121, oak, Mat::Wood);
            if let Some((previous, lean)) = last {
                for j in [0.34, 0.791] {
                    let hook = foot + tilt * j - normal * 0.039;
                    m.beam(
                        previous + lean * j - normal * 0.039,
                        hook,
                        0.071,
                        0.102,
                        oak.lerp(rgb(0xd19858), 0.53),
                        Mat::Wood,
                    );
                    m.cylinder(
                        hook + normal * 0.079,
                        hook + normal * 0.111,
                        0.023,
                        0.021,
                        6,
                        rgb(0x654434),
                        Mat::Wood,
                    );
                }
            }
            last = Some((foot, tilt));
        }
    }
}

// Every sett has a tapered bed, exposed rim and clipped corners. The shape is
// generated directly as a wedge to keep the joints concentric around the well.
pub fn paving(m: &mut Mesh, rng: &mut Rng, study: bool) {
    let origin = ground(WELL);
    for (r, s, count, angle) in [
        (0.785, 1.309, 13, 0.21),
        (1.343, 1.879, 18, 0.02),
        (1.926, 2.47, 23, 0.147),
    ] {
        if study && r > 1.9 {
            return;
        }
        for i in 0..count {
            let gap = rng.range(0.007, 0.015);
            let a = i as f32 * TAU / count as f32 + angle + gap;
            let b = (i + 1) as f32 * TAU / count as f32 + angle - gap;
            let at = |u: f32, v: f32| {
                let (sin, cos) = a.lerp(b, u).sin_cos();
                vec3(sin, 0., cos) * (r + (s - r) * v)
            };
            let shape = [
                at(0.085, 0.),
                at(0.89, 0.),
                at(1., 0.1),
                at(1., 0.82),
                at(0.89, 1.),
                at(0.12, 1.),
                at(0., 0.855),
                at(0., 0.122),
            ];
            let mid = at(0.5, 0.50);
            let y = rng.range(0.032, 0.069);
            let top = origin + UP * y;
            let tint = rgb(0xc2aa8c).lerp(rgb(0xe2cba6), rng.unit());
            let inner = |p: Vec3| top + mid.lerp(p, 0.911) + UP * 0.014;
            for j in 0..8 {
                let p = shape[j];
                let q = shape[(j + 1) % 8];
                let dx = (q - p).normalize();
                let radial = vec3(dx.z, 0., -dx.x);
                let radial = radial * (radial.dot(p - mid)).signum();
                let v = |p: Vec3, n: Vec3| {
                    V::new(p, n, p.xz(), tint, Mat::Path).data(vec4(0.46, 0.076, 0., 0.))
                };
                m.tri(v(inner(mid), UP), v(inner(p), UP), v(inner(q), UP));
                let slope = (radial + UP).normalize();
                m.panel([
                    v(inner(p), slope),
                    v(inner(q), slope),
                    v(top + q, slope),
                    v(top + p, slope),
                ]);
                m.panel([
                    v(top + p, radial),
                    v(top + q, radial),
                    v(origin + q - UP * 0.041, radial),
                    v(origin + p - UP * 0.041, radial),
                ]);
            }
        }
    }
    for _ in 0..2600 {
        let x = rng.range(-10., 11.2);
        let z = rng.range(-17., 6.7);
        let q = vec2(x, z);
        let lane = crate::orchard::local(q);
        if lane.x > -0.05 && lane.x < 2.75 && (lane.y - 0.09).abs() < 0.235 {
            continue;
        }
        if q.distance(WELL) < 2.54 || clearance(x, z) < 0.23 {
            continue;
        }
        let d = trail(x, z);
        if !(-0.59..0.16).contains(&d) {
            continue;
        }
        let l = if d < -0.29 && rng.unit() < 0.34 {
            rng.range(0.116, 0.242)
        } else {
            rng.range(0.021, 0.09)
        };
        let rot =
            Quat::from_rotation_arc(UP, normal(x, z)) * Quat::from_rotation_y(rng.unit() * TAU);
        // Flatten the exposed tops of the most trodden cobbles.
        let wear = smooth(0., -0.36, d) * (l * 0.131 + 0.004);
        m.rock(
            ground(q) - Vec3::Y * wear,
            vec3(l, l * 0.205 + 0.012, l * 0.68),
            rot,
            rng.unit() * 22.,
            rgb(0xad8763).lerp(rgb(0xf3d7a2), rng.unit()),
            Mat::Path,
        );
    }
}

pub fn build(m: &mut Mesh) {
    let mut r = Rng::new(8230);
    bridge(m, &mut r);
    paving(m, &mut r, false);
    for line in [
        &[
            (-4.71, -4.65),
            (-5.85, -5.07),
            (-6.76, -5.58),
            (-6.66, -6.94),
        ][..],
        &[(0.21, -3.82), (1.1, -4.43), (1.59, -5.26)],
        &[(3.04, -1.43), (4.36, -1.22), (5.65, -1.44), (6.44, -1.69)],
        &[
            (-10.29, -10.51),
            (-11.71, -11.08),
            (-12.36, -12.39),
            (-12.26, -14.57),
        ],
        &[(-6.21, -11.18), (-4.52, -12.48), (-3.33, -12.74)],
        &[(2.52, -11.69), (3.83, -12.26), (4.83, -12.97)],
        &[(-6.21, -15.89), (-4.18, -17.3), (-2.13, -17.97)],
        &[(2.54, -18.96), (4.56, -18.1), (6.49, -16.76)],
        &[(13.7, -11.54), (13.86, -10.04), (13.25, -8.75)],
        &[(9.71, -1.51), (11.18, -2.73), (12.14, -4.36)],
        &[(-10.11, 2.69), (-10.97, 4.31), (-11.03, 6.67)],
    ] {
        fence(m, line, &mut r);
    }
}
