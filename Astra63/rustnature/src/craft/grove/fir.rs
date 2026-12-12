//! Snow fir. Drooping boughs carry short secondary branches and needles.
//! The rounded, scalloped upper layer follows their upper surface.
use super::*;
const SNOW: Finish = Finish(0xe3f3ff, Mat::Cotton);
const NEEDLE: Finish = Finish(0x126054, Mat::Blade);

fn branch(index: usize) -> Batch {
    spray(|b| {
        let mut rng = Rng::new(1361 + index as u32 * 32358);
        let green = NEEDLE.mix(0x2f8664, index as f32 / 10.);
        let slope = rng.range(-0.327, -0.187);
        let bend = rng.range(-0.239, 0.203);
        let at = |t: f32| {
            vec3(
                1.817 * t,
                slope * t - 0.154 * (PI * t).sin() + 0.094 * t.powi(7),
                bend * t * t,
            )
        };
        let spine = (0..=12)
            .map(|i| {
                let t = i as f32 / 12.;
                (at(t), 0.062 - 0.053 * t)
            })
            .collect::<Vec<_>>();
        limb(b, &spine, TWIG, 6);
        for s in [-1., 1.] {
            for j in 0..13 {
                let t = (j as f32 + 0.537) / 13.;
                let p = at(t);
                let len = (0.728 - 0.629 * t) * rng.range(0.84, 1.19);
                let delta = vec3(
                    0.548 + t * 0.38,
                    rng.range(-0.461, -0.129),
                    s * (0.78 - 0.31 * t),
                ) * len;
                let point =
                    |u: f32| p + delta * u + Y * (0.067 * u * u * u - 0.066 * (PI * u).sin());
                let c = green.tint(rng.range(0.71, 1.16));
                limb(
                    b,
                    &[(p, 0.026), (point(0.52), 0.017), (point(1.), 0.004)],
                    c,
                    4,
                );
                let side = delta.cross(Y).normalize();
                for i in 0..41 {
                    let v = (i as f32 + 0.63) / 41.;
                    let a = i as f32 * 2.39;
                    let outward = side * a.sin() + Y * a.cos();
                    let n = (outward * 0.91 + Y * 0.24).normalize();
                    let q = point(v);
                    let dir = (delta.normalize() * 0.92 + outward * 0.91).normalize();
                    let tip = q + dir * rng.range(0.126, 0.231) * (1. - 0.4 * t);
                    let w = delta.normalize().cross(outward).normalize() * 0.033;
                    let m = q.lerp(tip, 0.358);
                    let tone = c.mix(0x84b581, v * 0.277).tint(rng.range(0.84, 1.17));
                    let vtx = |p, u, v| tone.tint(0.72 + v * 0.61).vertex(p, n, vec2(u, v));
                    b.m.panel([
                        vtx(q, 0.5, 0.),
                        vtx(m - w, 0., 0.4),
                        vtx(tip, 0.5, 1.),
                        vtx(m + w, 1., 0.4),
                    ]);
                }
                if j % 3 == 1 && index != 2 {
                    let pt = point(0.52) + Y * 0.079;
                    b.at(pt, ry(-delta.z.atan2(delta.x)) * rz(-0.32), |b| {
                        b.ball(O, vec3(len * 0.67, 0.105, 0.175), SNOW, 10);
                    });
                }
            }
        }
        let mass = if index == 2 { 0.49 } else { 1. };
        // Independent upper and lower arcs close around the snow's rim.
        let phase = index as f32 * 1.613;
        for sign in [-1., 1.] {
            b.surface(
                [15, 32],
                vec2(1., 2.),
                Y * sign,
                |u, t| {
                    let angle = u * PI;
                    let h = (t * PI).sin().max(0.).powf(0.3188);
                    let ripple = 1.
                        + 0.111 * (t * 42. + phase + u * 6.21).cos()
                        + 0.053 * (t * 67. - u * 4.12).sin();
                    let width = (0.532 - t * 0.35) * h * mass * ripple;
                    let z = width * angle.cos();
                    let thick = if sign > 0. { 0.207 } else { 0.096 };
                    at(t)
                        + Z * z
                        + Y * (0.111 + sign * thick * h * angle.sin().max(0.) * ripple
                            - z.abs() * 0.204)
                },
                |u, t| SNOW.mix(0x84a8d5, 0.48 * (1. - (u * PI).sin()) + 0.15 * t),
            );
        }
    })
}

pub(super) fn snow() -> Model {
    let mut branches: Vec<_> = (0..4).map(branch).collect();
    let model = Bench::exhibit("Snow fir", 0.621, 0.144, |b| {
        let mut rng = Rng::new(97083);
        let path = (0..=16)
            .map(|j| {
                let t = j as f32 / 16.;
                (Y * (t * 5.683), 0.238 * (1. - t).powf(1.13) + 0.031)
            })
            .collect::<Vec<_>>();
        limb(b, &path, TIMBER, 17);
        roots(b, O, 0.263, TIMBER, 293);
        for i in 0..18 {
            let d = dir(i as f32 * 2.4);
            let size = rng.range(0.223, 0.401);
            b.ball(
                d * rng.range(0.191, 0.681),
                vec3(1., 0.53, 1.116) * size,
                SNOW,
                12,
            );
        }
        for level in 0..13 {
            let t = level as f32 / 12.;
            let n = 10 - level / 3;
            let phase = level as f32 * 2.16;
            for j in 0..n {
                let k = (j + level) % 4;
                let a = phase + j as f32 * TAU / n as f32 + rng.range(-0.17, 0.166);
                let p = Y * (1.103 + t * 4.35 + rng.range(-0.11, 0.145));
                let q = ry(a)
                    * rz(t * t * 0.664 - 0.076 + rng.range(-0.076, 0.079))
                    * rx(rng.range(-0.14, 0.15));
                let size = (1.05 - 0.777 * t.powf(1.417)) * rng.range(0.842, 1.057);
                let light = rng.range(0.863, 1.029) * (0.882 + t * 0.152);
                plant(&mut branches[k], p, q, size, Vec3::splat(light));
            }
        }
        plant(&mut branches[1], Y * 5.462, rz(1.497), 0.291, Vec3::ONE);
    });
    crown(model, branches, 5.892, 0.015)
}
