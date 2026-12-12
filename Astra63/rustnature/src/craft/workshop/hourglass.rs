//! Turn the two chambers on a common spindle. Sand levels come from the
//! integrated cross section, keeping bulk volume constant as the flow runs.
use super::*;
const M: Vec3 = vec3(0., 0.223, 0.);
const H: f32 = 0.122;
const R: f32 = 0.066;
const NECK: f32 = 0.0028;
const STEPS: usize = 22;
const LOAD: f32 = 0.725;
const CYCLE: f32 = 18.;
const START: f32 = 0.772;
const FLIP: f32 = 16.21;
const GRAIN: Finish = Finish(0xf09c32, Mat::Sand);
const CYAN: Finish = Finish(0x578890, Mat::ClearGlass);
const JADE: Finish = Finish(0x1b4745, Mat::Enamel);
const MAHOGANY: Finish = Finish(0x713321, Mat::Wood);

fn radius(t: f32) -> f32 {
    (NECK * NECK + R * R * t * t).sqrt()
}
/// Fraction of one chamber between the neck and a plane at t*H.
fn volume(t: f32) -> f32 {
    let a = NECK * NECK;
    let b = R * R / 3.;
    (a * t + b * t * t * t) / (a + b)
}
fn height(fill: f32) -> f32 {
    if fill <= 0. {
        return 0.;
    }
    if fill >= 1. {
        return 1.;
    }
    let (mut lo, mut hi) = (0., 1.);
    for _ in 0..21 {
        let m = (lo + hi) * 0.5;
        if volume(m) < fill {
            lo = m;
        } else {
            hi = m;
        }
    }
    0.5 * (lo + hi)
}

// Volume of the conical mound in units of one complete chamber. The
// growing pile is capped near 30 degrees and settles before inversion.
fn mound(t: f32, rise: f32) -> f32 {
    radius(t).powi(2) * rise / (3. * NECK.powi(2) + R.powi(2))
}

fn receiving_level(amount: f32, settled: f32) -> (f32, f32) {
    if settled == 1. || amount <= 0. {
        return (height(1. - amount), 0.);
    }
    let rise = |t: f32| (0.58 * radius(t) / H).min(amount * 0.71 / mound(t, 1.)) * (1. - settled);
    let (mut lo, mut hi) = (height(1. - amount), 1.);
    for _ in 0..20 {
        let mid = (lo + hi) * 0.5;
        if volume(1.) - volume(mid) + mound(mid, rise(mid)) > amount {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let t = (lo + hi) * 0.5;
    (t, rise(t))
}

struct Sand {
    rise: f32,
    high: [f32; 2],
    low: [f32; 2],
    stream: f32,
    spin: f32,
}
fn phase(time: f32) -> Sand {
    let t = time.rem_euclid(CYCLE);
    let transferred = ((t - START) / (FLIP - START)).clamp(0., 1.);
    let slide = (1. - LOAD) * (1. - smooth(0., START, t));
    let upper = LOAD * (1. - transferred);
    let lower = LOAD * transferred;
    let flow = smooth(START, START + 0.176, t) * (1. - smooth(FLIP - 0.22, FLIP, t));
    let (level, rise) = receiving_level(lower, smooth(FLIP - 0.19, FLIP + 0.54, t));
    Sand {
        rise,
        high: [height(slide), height(slide + upper)],
        low: [level, 1.],
        stream: flow,
        spin: smooth(FLIP, CYCLE, t) * PI,
    }
}

pub(super) fn pose(time: f32, _: f32, out: &mut Vec<Mat4>) {
    let s = phase(time);
    let spin =
        Mat4::from_translation(M) * Mat4::from_rotation_x(s.spin) * Mat4::from_translation(-M);
    out.push(spin);
    for (side, [start, end]) in [(1., s.high), (-1., s.low)] {
        for j in 0..=STEPS {
            let t = j as f32 / STEPS as f32;
            let here = start + (end - start) * t;
            let scale = radius(here) / radius(t);
            let offset = Y * side * H * (here - t);
            out.push(
                spin * Mat4::from_scale_rotation_translation(
                    vec3(scale, 1., scale),
                    Quat::IDENTITY,
                    offset,
                ),
            );
        }
    }
    let stream = s.stream.max(0.0001);
    let length = s.low[0] - s.rise;
    out.push(
        spin * Mat4::from_scale_rotation_translation(
            vec3(stream, length, stream),
            Quat::IDENTITY,
            M * (1. - length),
        ),
    );
    out.push(spin * Mat4::from_translation(-Y * length * H));
}
pub(super) fn sweep() -> Vec<Vec3> {
    let mut points = Vec::new();
    for i in 0..24 {
        let q = rx(TAU * i as f32 / 24.);
        for s in [-1., 1.] {
            points.push(M + q * Y * 0.171 + X * s * 0.084);
        }
    }
    points
}

fn chamber(b: &mut Bench, side: f32) {
    // Rings move independently in axial distance and radius. Duplicating
    // only the seam UV keeps vertex positions identical along the cut.
    const N: usize = 48;
    let base = if side > 0. { 1 } else { 2 + STEPS };
    let slot = |j: usize| vec4(-8., (base + j) as f32, 0., 0.);
    let point = |i: usize, j: usize| {
        let t = j as f32 / STEPS as f32;
        let u = i as f32 / N as f32;
        let dir = ry(TAU * (i % N) as f32 / N as f32) * Z;
        let r = radius(t);
        let p = M + dir * r + Y * side * H * t;
        let n = (dir - Y * (side * R * R * t / (H * r))).normalize();
        GRAIN
            .tint(0.91 + t * 0.055)
            .vertex(p, n, vec2(u * R * TAU, t * H))
            .motion(slot(j))
    };
    for j in 0..=STEPS {
        for i in 0..N {
            if j > 0 {
                b.m.panel([
                    point(i, j - 1),
                    point(i + 1, j - 1),
                    point(i + 1, j),
                    point(i, j),
                ]);
            }
            if j == 0 || j == STEPS {
                let n = Y * if j == 0 { -side } else { side };
                let face = |p: Vec3| GRAIN.vertex(p, n, p.xz()).motion(slot(j));
                let a = point(i, j).p;
                let mut center = face(M.with_y(a.y));
                let mut first = face(a);
                let mut last = face(point(i + 1, j).p);
                if side < 0. && j == 0 {
                    center.motion.y = (4 + STEPS * 2) as f32;
                    for v in [&mut center, &mut first, &mut last] {
                        v.data.x = 2.;
                    }
                }
                b.m.tri(center, first, last);
            }
        }
    }
}
fn bulbs(b: &mut Bench) {
    for side in [-1., 1.] {
        b.glass(0.173, |b| {
            b.surface(
                [56, 26],
                vec2(TAU * R, H),
                O,
                |u, v| {
                    let r = radius(v) + 0.0036;
                    let (s, c) = (TAU * u).sin_cos();
                    M + vec3(r * c, side * H * v, -r * s * side)
                },
                |_, _| CYAN,
            );
            for t in [0.061, 0.867, 0.907] {
                b.ring(M + Y * side * H * t, Y, radius(t) + 0.0034, 0.00156, CYAN);
            }
        });
        let axis = Y * side;
        b.turn(
            M,
            axis,
            &[
                (0., 0.121),
                (0.068, 0.121),
                (0.071, 0.118),
                (0.074, 0.12),
                (0.074, 0.128),
                (0., 0.128),
            ],
            AGED,
            48,
        );
        b.disc(M + axis * 0.134, Y, 0.092, 0.016, MAHOGANY);
        b.disc(M + axis * 0.143, Y, 0.084, 0.009, JADE);
        b.ring(M + axis * 0.126, Y, 0.091, 0.0032, LIGHT);
        b.ring(M + axis * 0.141, Y, 0.091, 0.003, BRASS);
        b.ring(M + axis * 0.148, Y, 0.073, 0.0025, BRASS);
        b.at(M + axis * 0.148, rx(-side * FRAC_PI_2), |b| {
            b.star(O, 0.052, 8, BRASS);
            b.star(Z * 0.0028, 0.042, 4, LIGHT);
            b.pin(Z * 0.004, Z, 0.0095, RED);
        });
        for i in 0..24 {
            let dir = ry(i as f32 * TAU / 24.) * Z;
            b.pin(M + axis * 0.134 + dir * 0.092, dir, 0.0023, BRASS);
        }
    }
    for dir in [-1., 1.] {
        let p = M + X * dir * 0.08;
        b.disc(p, Y, 0.0057, 0.253, BRASS);
        for s in [-1., 1.] {
            b.turn(
                p,
                Y * s,
                &[
                    (0.0055, 0.063),
                    (0.0086, 0.071),
                    (0.006, 0.078),
                    (0.0058, 0.105),
                    (0.011, 0.114),
                    (0.011, 0.126),
                ],
                AGED,
                16,
            );
            b.disc(p + Y * s * 0.104, Y, 0.007, 0.006, BRASS);
        }
        b.disc(p, X, 0.0135, 0.02, JADE);
    }
    b.ring(M, Y, 0.0069, 0.0019, BRASS);
}

fn frame(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.128, 0.),
            (0.136, 0.004),
            (0.137, 0.012),
            (0.134, 0.018),
            (0.119, 0.022),
            (0.118, 0.026),
            (0.112, 0.029),
            (0., 0.029),
        ],
        MAHOGANY,
        48,
    );
    b.ring(Y * 0.008, Y, 0.136, 0.0032, BRASS);
    b.ring(Y * 0.022, Y, 0.12, 0.0024, LIGHT);
    b.disc(Y * 0.03, Y, 0.099, 0.0054, JADE);
    for r in [0.046, 0.079, 0.099] {
        b.ring(Y * 0.032, Y, r, 0.00164, BRASS);
    }
    for i in 0..48 {
        let dir = ry(i as f32 * TAU / 48.) * Z;
        b.rod(
            Y * 0.033 + dir * 0.082,
            Y * 0.033 + dir * if i % 4 == 0 { 0.096 } else { 0.089 },
            0.0014,
            BRASS,
            5,
        );
    }
    b.at(Y * 0.033, rx(-FRAC_PI_2), |b| b.star(O, 0.04, 8, LIGHT));
    for dir in [-1., 1.] {
        let p = X * dir * 0.116;
        b.turn(
            p,
            Y,
            &[
                (0.021, 0.013),
                (0.021, 0.036),
                (0.017, 0.042),
                (0.016, 0.05),
                (0.021, 0.058),
                (0.014, 0.071),
                (0.0113, 0.121),
                (0.0137, 0.171),
                (0.019, 0.19),
                (0.014, 0.2),
                (0.011, 0.228),
            ],
            MAHOGANY,
            24,
        );
        for (h, r) in [
            (0.036, 0.023),
            (0.06, 0.0215),
            (0.071, 0.016),
            (0.176, 0.017),
            (0.191, 0.02),
        ] {
            b.disc(p + Y * h, Y, r, 0.006, BRASS);
        }
        b.disc(M + p * 0.906, X, 0.0061, 0.071, AGED);
        b.disc(M + p, X, 0.0226, 0.0236, BRASS);
        b.disc(M + p * 1.102, X, 0.0184, 0.007, JADE);
        b.pin(M + p * 1.14, X * dir, 0.0122, LIGHT);
        b.ball(p + Y * 0.248, Vec3::splat(0.0096), BRASS, 12);
    }
}

pub(super) fn make(b: &mut Bench) {
    frame(b);
    b.joint(0, bulbs);
    chamber(b, 1.);
    chamber(b, -1.);
    b.joint(3 + STEPS * 2, |b| {
        let start = b.m.vertices.len();
        b.rod(M, M - Y * H, 0.00136, GRAIN, 9);
        for v in &mut b.m.vertices[start..] {
            v.data[0] = 1.;
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn sand_volume_and_inversion_are_continuous() {
        for frame in 0..=1080 {
            let s = phase(frame as f32 / 60.);
            let amount = |[a, b]: [f32; 2]| volume(b) - volume(a);
            assert!(
                (amount(s.high) + amount(s.low) + mound(s.low[0], s.rise) - LOAD).abs() < 0.000006
            );
            let mut joints = Vec::new();
            pose(frame as f32 / 60., 0., &mut joints);
            assert_eq!(joints.len(), 5 + 2 * STEPS);
            assert!(s.rise >= 0. && s.rise < s.low[0]);
            assert!(joints.iter().all(|m| m.is_finite()));
        }
        let before = phase(CYCLE - 0.00002);
        let after = phase(0.);
        assert!((before.spin - PI).abs() < 1e-5);
        assert_eq!(before.low, after.high);
    }
}
