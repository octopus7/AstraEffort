//! Lapstrake rowing skiff. Skin, floors, thwarts and oar fittings all
//! sample the same loft, from a square transom to a high pointed stem.
use super::*;
const HULL: Finish = Finish(0x1c7379, Mat::Wood);
const FOAM: Finish = Finish(0xffe4b5, Mat::Wood);
const KEEL: Finish = Finish(0x56322b, Mat::Wood);
const MAPLE: Finish = Finish(0xd59251, Mat::Wood);
const SIDE: Finish = Finish(0xab6633, Mat::Wood);
const BOOT: Finish = Finish(0x803329, Mat::Wood);

fn beam(t: f32) -> f32 {
    let normalized = (t - 0.388) / 0.612;
    0.019 + 0.726 * (1. - normalized.powi(2))
}
fn shell(s: f32, t: f32, h: f32) -> Vec3 {
    let chine = 0.207 + 0.801 * (1. - (1. - h).powf(2.6));
    let x = beam(t) * chine;
    let rocker = 0.187 * t.powi(5) + 0.074 * (1. - t).powi(4);
    let y = 0.083 + 0.594 * h + rocker;
    let z = (2. * t - 1.) * (1.628 + 0.121 * h);
    vec3(x * s, y, z)
}
fn gunwale(s: f32, t: f32) -> Vec3 {
    shell(s, t, 1.)
}

fn hull(b: &mut Bench) {
    // Each overlapping strake is subtly proud at its lower edge.
    const EDGES: [f32; 8] = [0., 0.068, 0.159, 0.291, 0.437, 0.637, 0.831, 1.];
    for s in [-1., 1.] {
        for (i, range) in EDGES.windows(2).enumerate() {
            let [a, d] = [range[0], range[1]];
            let finish = [BOOT, BOOT, HULL, HULL, HULL, FOAM, HULL][i].tint(if i % 2 == 0 {
                1.
            } else {
                0.922
            });
            let at = |u: f32, v: f32| {
                let level = a + (d - a) * v;
                shell(s, u, level) + X * s * (0.012 + 0.014 * (1. - v))
            };
            b.surface([40, 4], vec2(3.6, 0.18), X * s, at, |_, _| finish);
            b.surface(
                [40, 1],
                vec2(3.6, 0.028),
                -Y,
                |u, v| at(u, 0.) - X * s * (0.031 * v),
                |_, _| finish.tint(0.56),
            );
            if i >= 3 {
                for j in 1..=9 {
                    let t = (j as f32 - 0.52) / 9.;
                    let out = vec3(s, 0., 1.31 * (t - 0.41)).normalize();
                    b.pin(at(t, 0.147), out, 0.0084, AGED);
                }
            }
        }
        b.surface(
            [40, 14],
            vec2(3.6, 0.94),
            -s * X,
            |u, h| shell(s, u, h) - s * X * 0.011,
            |u, h| SIDE.tint(0.811 + 0.029 * ((u * 3. + h * 48.).sin())),
        );
        let rail = (0..=44)
            .map(|i| gunwale(s, i as f32 / 44.))
            .collect::<Vec<_>>();
        b.band(&rail, Y, 0.063, 0.088, WALNUT);
        b.tube(
            &rail
                .iter()
                .map(|p| *p + X * s * 0.038 + Y * 0.018)
                .collect::<Vec<_>>(),
            0.018,
            MAPLE,
            9,
        );
        // Strong frames running from the keel to the sheer.
        for j in 1..=10 {
            let t = j as f32 * 0.086;
            let mut rib = vec![shell(0., t, 0.) + Y * 0.023];
            for step in 0..=13 {
                let h = step as f32 / 13.;
                rib.push(shell(s, t, h) + vec3(-0.025 * s, 0.026 - 0.057 * h, 0.));
            }
            b.band(&rib, Z, 0.046, 0.042, OAK);
        }
    }
    for (h, c) in [(0., BOOT), (0.024, SIDE)] {
        b.surface(
            [40, 1],
            vec2(3.42, 0.36),
            if h == 0. { -Y } else { Y },
            |u, v| shell(v * 2. - 1., u, 0.) + X * (v * 2. - 1.) * 0.019 + Y * h,
            |_, _| c,
        );
    }
    let line = (0..=48)
        .map(|i| shell(0., i as f32 / 48., 0.) - Y * 0.033)
        .collect::<Vec<_>>();
    b.band(&line, X, 0.103, 0.1, KEEL);
    for end in [0., 1.] {
        let n = if end == 0. { -Z } else { Z };
        let mut points = vec![];
        for k in 0..=14 {
            points.push(shell(0., end, k as f32 / 14.) + n * 0.019);
        }
        if end == 1. {
            b.band(&points, X, 0.113, 0.069, WALNUT);
            b.ring(points[11] + Z * 0.052, X, 0.066, 0.013, AGED);
            b.pin(points[11] + Z * 0.031, Z, 0.037, BRASS);
        } else {
            for h in 0..5 {
                let c = [BOOT, HULL, HULL, FOAM, HULL][h];
                for (offset, side, wood) in [(0.014, n, c), (-0.023, -n, OAK)] {
                    b.surface(
                        [2, 5],
                        vec2(0.91, 0.13),
                        side,
                        |u, v| {
                            let t = (h as f32 + v) * 0.2;
                            shell(u * 2. - 1., end, t) + n * offset + X * (u * 2. - 1.) * 0.012
                        },
                        |_, _| wood,
                    );
                }
            }
            b.rail(
                gunwale(-1., end),
                gunwale(1., end),
                0.064,
                0.083,
                0.011,
                WALNUT,
            );
        }
    }
}
// Intersect a horizontal board with the inside of the shell. Sections
// lean outwards towards each end, so z and t must be solved together.
fn clearance(z: f32, y: f32) -> f32 {
    let (mut lo, mut hi) = (0., 1.);
    for _ in 0..18 {
        let h = 0.5 * (lo + hi);
        let t = 0.5 * (z / (1.628 + 0.121 * h) + 1.);
        if shell(1., t, h).y > y {
            hi = h;
        } else {
            lo = h;
        }
    }
    let t = 0.5 * (z / (1.628 + 0.121 * lo) + 1.);
    if lo <= 0. || !(0. ..=1.).contains(&t) {
        return 0.;
    }
    (shell(1., t, lo).x - 0.026).max(0.)
}
const DECK: f32 = 0.277;
fn plank(x: f32) -> (f32, f32) {
    let edge = |sign: f32| {
        let (mut lo, mut hi) = (0., 1.535);
        for _ in 0..17 {
            let d = (lo + hi) * 0.5;
            if clearance(sign * d, DECK - 0.019) > x.abs() + 0.062 {
                lo = d;
            } else {
                hi = d;
            }
        }
        lo * sign
    };
    (edge(-1.), edge(1.))
}
fn interior(b: &mut Bench) {
    for i in -3i32..=3 {
        let x = i as f32 * 0.117;
        let (start, end) = plank(x);
        b.block(
            vec3(x, DECK, 0.5 * (start + end)),
            vec3(0.108, 0.037, end - start),
            0.007,
            SIDE.tint(0.94 + 0.03 * (i + 3) as f32),
        );
        for z in [start + 0.07, end - 0.066] {
            b.pin(vec3(x, DECK + 0.019, z), Y, 0.009, AGED);
        }
    }
    for t in [0.128, 0.415, 0.709] {
        let h = 0.713;
        let center = shell(0., t, h);
        let reach = clearance(center.z - 0.16, center.y - 0.084)
            .min(clearance(center.z + 0.16, center.y - 0.084))
            - 0.059;
        let foot = 0.214f32.min(reach - 0.08);
        for s in [-1., 1.] {
            b.block(
                center + X * s * reach - Y * 0.05,
                vec3(0.1, 0.062, 0.311),
                0.009,
                WALNUT,
            );
            b.rail(
                center + X * s * (reach - 0.009) - Y * 0.05,
                vec3(foot * s, DECK + 0.016, center.z),
                0.054,
                0.062,
                0.006,
                WALNUT,
            );
        }
        for z in [-0.072, 0.072] {
            let p = center + Z * z;
            b.block(p, vec3(reach * 2. + 0.047, 0.049, 0.137), 0.01, MAPLE);
            for s in [-1., 1.] {
                b.pin(p + X * s * (reach - 0.012) + Y * 0.026, Y, 0.012, AGED);
            }
        }
    }
    // Fitted stem deck, eye and hand-coiled painter.
    for i in 0..5 {
        let t = 0.837 + 0.034 * i as f32;
        let w = (beam(t) - 0.019).max(0.071);
        b.block(
            shell(0., t, 0.921),
            vec3(w * 2., 0.044, 0.113),
            0.009,
            OAK.tint(1. + i as f32 * 0.028),
        );
    }
    let deck = shell(0., 0.86, 0.922) + Y * 0.044;
    b.at(deck, rx(-0.145), |b| {
        let line = (0..=163)
            .map(|i| {
                let a = i as f32 * TAU / 40.;
                let r = 0.048 + 0.029 * a / TAU;
                vec3(r * a.cos() * 1.39, 0., r * a.sin())
            })
            .collect::<Vec<_>>();
        b.tube(&line, 0.015, ROPE, 8);
    });
    let eye = gunwale(0., 0.971);
    b.disc(eye, Y, 0.038, 0.131, AGED);
    b.disc(eye + Y * 0.065, Y, 0.058, 0.021, BRASS);
}

fn oar(b: &mut Bench, s: f32) {
    let pivot = gunwale(s, 0.499) + Y * 0.153;
    b.disc(pivot - Y * 0.098, Y, 0.023, 0.145, AGED);
    b.disc(pivot - Y * 0.12, Y, 0.039, 0.018, BRASS);
    b.hinge(pivot, Y, -1.218 * s, |b| {
        let angle = FRAC_PI_2 - 0.256 * s;
        b.at(pivot, ry(angle) * rz(-0.044), |b| {
            b.ring(O, X, 0.056, 0.012, BRASS);
            b.turn(
                O,
                X,
                &[
                    (0., -0.646),
                    (0.021, -0.646),
                    (0.029, -0.627),
                    (0.024, -0.463),
                    (0.035, -0.409),
                    (0.036, 0.13),
                    (0.027, 1.12),
                    (0., 1.16),
                ],
                MAPLE,
                16,
            );
            b.disc(O, X, 0.039, 0.256, LEATHER);
            for x in [-0.11, 0.11] {
                b.ring(X * x, X, 0.039, 0.005, THREAD);
            }
            let outline = [
                (-0.348, -0.022),
                (-0.205, -0.069),
                (0.151, -0.096),
                (0.276, -0.097),
                (0.308, -0.074),
                (0.312, 0.069),
                (0.284, 0.097),
                (0.104, 0.095),
                (-0.203, 0.069),
                (-0.348, 0.022),
            ];
            let points = outline.map(|(x, y)| vec2(x, y));
            b.plate(X * 1.339, &points, 0.041, 0.009, MAPLE);
            for (d, w, c) in [(1.469, 0.081, HULL), (1.539, 0.023, BOOT)] {
                b.block(X * d, vec3(w, 0.194, 0.044), 0.004, c);
            }
            b.rail(X * 1.007, X * 1.414, 0.037, 0.049, 0.011, OAK);
        });
    });
}
pub(super) fn make(b: &mut Bench) {
    hull(b);
    interior(b);
    oar(b, -1.);
    oar(b, 1.);
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn planks_stay_inside_the_loft() {
        for i in 0..=3 {
            let x = i as f32 * 0.117;
            let (a, b) = plank(x);
            assert!(b - a > 1.1);
            for sample in 0..=180 {
                let z = a + (b - a) * sample as f32 / 180.;
                assert!(clearance(z, DECK - 0.019) >= x + 0.055, "{x}, {z}");
            }
        }
    }
}
