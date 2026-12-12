//! A short wheelbase camper with a hinged sleeping loft. The canvas joins
//! the fixed roof rail to the moving lip of the cap along all three edges.
use super::*;
const AQUA: Finish = Finish(0x229087, Mat::Enamel);
const SEA: Finish = Finish(0x156467, Mat::Enamel);
const MILK: Finish = Finish(0xffedc5, Mat::Enamel);
const CANVAS: Finish = Finish(0xd55d31, Mat::Canvas);
const SEAM: Finish = Finish(0xfec57a, Mat::Canvas);
const VENT: Finish = Finish(0x384954, Mat::Cloth);
const PIVOT: Vec3 = vec3(0., 2.321, -1.924);
fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    out.push(Mat4::IDENTITY);
    out.push(pivot(PIVOT, rx(-0.351 * a)));
}

fn fold(b: &mut Bench, from: Vec3, to: Vec3, inset: Vec3, windows: bool) {
    let along = (to - from).normalize();
    let across = |u: f32, t: f32| {
        let fabric = (PI * t).sin().max(0.) * (PI * u).sin().max(0.);
        let ripple = (8. * PI * t).cos() * 0.014 + 0.061;
        from.lerp(to, u) + Y * (0.067 * t) + inset * (ripple * fabric)
    };
    // Lay out the window and its piping in the cloth's rest coordinates.
    // Neighbouring pieces use identical points at the curved trim and the
    // same two skinning weights, even when the roof is halfway up.
    let (center, half) = if windows {
        (0.709, 0.154)
    } else {
        (0.5, 0.342)
    };
    let edges = |v: f32| {
        let span = |h: f32, scale: f32| {
            let rad = 0.129;
            let t = ((v - 0.5).abs() - (h - rad)).max(0.).min(rad) / rad;
            half * scale * (0.726 + 0.274 * (1. - t * t).max(0.).sqrt())
        };
        let outer = span(0.35, 1.);
        let inner = span(0.30, 0.893).min(outer * 0.951);
        [
            0.,
            center - outer,
            center - inner,
            center + inner,
            center + outer,
            1.,
        ]
    };
    for k in 0..40 {
        let row = |j: usize| {
            let v = j as f32 / 40.;
            (v, edges(v))
        };
        let lower = row(k);
        let upper = row(k + 1);
        for (id, sub) in [12, 2, 18, 2, 12].into_iter().enumerate() {
            let color = if id == 2 && (8..32).contains(&k) {
                VENT
            } else if (id > 0 && id < 4 && (6..34).contains(&k)) || k == 2 || k == 37 {
                SEAM
            } else {
                CANVAS
            };
            let at = |(v, edge): (f32, [f32; 6]), i: usize| {
                let t = i as f32 / sub as f32;
                let f = edge[id] * (1. - t) + edge[id + 1] * t;
                let c = color.tint(0.929 + 0.071 * (7. * PI * v).sin());
                let n = (-inset + Y * 0.184 * (8. * PI * v).sin() + along * 0.032).normalize();
                c.vertex(across(f, v), n, vec2(f, v))
                    .motion(vec4(-8., 0., 1., v))
            };
            for j in 0..sub {
                b.m.panel([
                    at(lower, j),
                    at(lower, j + 1),
                    at(upper, j + 1),
                    at(upper, j),
                ]);
            }
        }
    }
}
fn loft(b: &mut Bench) {
    b.block(vec3(0., 2.239, 0.), vec3(2.03, 0.18, 4.492), 0.089, MILK);
    b.block(vec3(0., 2.186, 0.), vec3(2.076, 0.059, 4.54), 0.028, STEEL);
    b.block(
        vec3(0., 2.313, -0.154),
        vec3(1.824, 0.081, 3.613),
        0.039,
        SEA,
    );
    b.joint(1, |b| {
        b.block(
            vec3(0., 2.418, -0.153),
            vec3(1.891, 0.159, 3.76),
            0.079,
            MILK,
        );
        b.block(
            vec3(0., 2.479, -0.152),
            vec3(1.689, 0.109, 3.553),
            0.051,
            MILK,
        );
        for j in -3..=3 {
            b.block(
                vec3(j as f32 * 0.219, 2.532, -0.153),
                vec3(0.063, 0.051, 3.138),
                0.024,
                MILK,
            );
        }
        for s in [-1., 1.] {
            b.block(
                vec3(s * 0.911, 2.369, -0.149),
                vec3(0.043, 0.049, 3.611),
                0.018,
                CANVAS,
            );
        }
    });
    for s in [-1., 1.] {
        fold(
            b,
            vec3(s * 0.823, PIVOT.y, -1.877),
            vec3(s * 0.823, PIVOT.y, 1.548),
            -X * s,
            true,
        );
    }
    fold(
        b,
        vec3(-0.823, PIVOT.y, 1.548),
        vec3(0.823, PIVOT.y, 1.548),
        -Z,
        false,
    );
}

fn lower(b: &mut Bench) {
    b.block(Y * 0.521, vec3(1.419, 0.437, 4.219), 0.142, DARK);
    b.block(Y * 0.992, vec3(1.961, 0.541, 4.469), 0.191, AQUA);
    b.block(Y * 1.261, vec3(1.986, 0.203, 4.482), 0.098, MILK);
    b.block(Y * 1.193, vec3(1.998, 0.071, 4.502), 0.034, STEEL);
    b.block(Y * 1.148, vec3(1.989, 0.049, 4.497), 0.023, SEAM);
    for z in [-1.291, 1.279] {
        b.rod(
            Y * 0.369 + Z * z - X * 0.871,
            Y * 0.369 + Z * z + X * 0.871,
            0.096,
            IRON,
            9,
        );
        for s in [-1., 1.] {
            let p = vec3(s * 0.843, 0.372, z);
            let n = s * X;
            tyre(b, p, n, 0.371, 0.124, MILK);
            b.pin(p + n * 0.124, n, 0.134, STEEL);
            b.pin(p + n * 0.203, n, 0.046, SEA);
            let at = |t: f32| vec3(0., (PI * t).sin(), (PI * t).cos());
            b.surface(
                [28, 4],
                vec2(1.34, 0.13),
                n,
                |u, v| p + n * (0.164 + 0.031 * (v * PI).sin()) + at(u) * (0.418 + 0.119 * v),
                |_, _| AQUA,
            );
            let trim = (0..=28)
                .map(|i| p + n * 0.184 + at(i as f32 / 28.) * 0.429)
                .collect::<Vec<_>>();
            b.tube(&trim, 0.018, MILK, 7);
        }
    }
    b.block(Y * 0.631, vec3(1.942, 0.484, 1.736), 0.089, AQUA);
    for s in [-1., 1.] {
        let n = Z * s;
        b.block(
            n * 1.946 + Y * 0.661,
            vec3(1.938, 0.576, 0.562),
            0.116,
            AQUA,
        );
        b.block(
            n * 2.201 + Y * 0.458,
            vec3(2.052, 0.193, 0.184),
            0.086,
            MILK,
        );
        b.block(n * 2.286 + Y * 0.457, vec3(1.904, 0.067, 0.039), 0.017, SEA);
        b.at(
            n * 2.313 + Y * 0.474,
            if s > 0. { Quat::IDENTITY } else { ry(PI) },
            |b| {
                b.block(O, vec3(0.522, 0.172, 0.028), 0.013, SEA);
                b.label(Z * 0.018, "TRIP", 0.091, MILK);
            },
        );
        b.block(
            X * s * 1.001 + Y * 0.428,
            vec3(0.183, 0.079, 1.551),
            0.031,
            STEEL,
        );
        for z in [0.626, -0.926, 1.92] {
            b.block(
                vec3(0.989 * s, 0.952, z),
                vec3(0.021, 0.43, 0.012),
                0.005,
                SEA,
            );
        }
        for z in [0.787, 0.395] {
            b.block(
                vec3(0.998 * s, 1.047, z),
                vec3(0.039, 0.029, 0.168),
                0.013,
                STEEL,
            );
        }
        for j in 0..6 {
            b.block(
                vec3(s * 0.985, 0.856 + j as f32 * 0.045, -1.74),
                vec3(0.02, 0.024, 0.396),
                0.009,
                SEA,
            );
        }
        let front = vec3(s * 0.711, 0.848, 2.231);
        light(b, front, Z, 0.149, MILK);
        light(
            b,
            front + Y * 0.219,
            Z,
            0.054,
            Finish(0xff9d16, Mat::Enamel),
        );
        let rear = vec3(s * 0.849, 0.829, -2.213);
        b.block(rear, vec3(0.174, 0.427, 0.091), 0.043, STEEL);
        for (j, c) in [MILK, CHERRY, CHERRY, SEAM].into_iter().enumerate() {
            b.block(
                rear - Z * 0.053 + Y * (j as f32 - 1.5) * 0.093,
                vec3(0.128, 0.086, 0.057),
                0.026,
                c,
            );
        }
        b.rod(
            vec3(s * 0.931, 1.197, 2.204),
            vec3(s * 0.074, 0.782, 2.251),
            0.028,
            MILK,
            9,
        );
    }
    let spare = vec3(0., 0.956, 2.344);
    b.disc(spare, Z, 0.351, 0.292, SEA);
    b.ring(spare + Z * 0.121, Z, 0.326, 0.041, PALE);
    b.disc(spare + Z * 0.15, Z, 0.312, 0.031, SEAM);
    b.disc(spare + Z * 0.169 + Y * 0.099, Z, 0.112, 0.019, CANVAS);
    for j in 0..3 {
        let y = 0.027 - j as f32 * 0.068;
        let path = (0..=20)
            .map(|i| {
                let a = i as f32 / 20. - 0.5;
                spare + vec3(a * 0.464, y + 0.018 * (a * TAU * 1.643).sin(), 0.192)
            })
            .collect::<Vec<_>>();
        b.tube(&path, 0.024, if j == 1 { MILK } else { SEA }, 8);
    }
    b.block(
        vec3(0., 0.909, -2.24),
        vec3(0.881, 0.343, 0.051),
        0.024,
        SEA,
    );
    b.at(vec3(0., 0.929, -2.271), ry(PI), |b| {
        b.label(O, "COAST", 0.12, MILK)
    });
}

fn windows(b: &mut Bench) {
    for s in [-1., 1.] {
        for t in [-1., 1.] {
            b.rail(
                vec3(s * 0.916, 1.267, t * 2.169),
                vec3(s * 0.899, 2.188, t * 2.141),
                0.138,
                0.143,
                0.049,
                MILK,
            );
        }
        for j in 0..4 {
            let z = -1.593 + j as f32 * 1.064;
            let p = vec3(s * 0.927, 1.737, z);
            pane(b, p, vec3(0.031, 0.871, 1.036));
            if j < 3 {
                b.block(p + Z * 0.526, vec3(0.109, 0.939, 0.108), 0.039, MILK);
            }
            for sign in [-1., 1.] {
                b.block(p + Y * 0.381 * sign, vec3(0.096, 0.046, 1.054), 0.019, SEA);
                if j < 3 {
                    let root = p - X * s * 0.08 + Z * sign * 0.437;
                    b.surface(
                        [12, 13],
                        vec2(0.384, 0.913),
                        X * s,
                        |u, t| {
                            let width = 0.108 + 0.098 * (TAU * t).cos();
                            root - X * s * 0.031 * (u * 17.1).sin()
                                + Y * ((t - 0.5) * 0.813)
                                + Z * sign * (0.034 - u * width)
                        },
                        |u, t| {
                            if (t - 0.49).abs() < 0.059 {
                                Finish(SEA.0, Mat::Canvas)
                            } else {
                                CANVAS.mix(0xffb463, 0.291 + u * 0.437)
                            }
                        },
                    );
                }
            }
        }
        let front = vec3(s * 0.454, 1.739, 2.186);
        pane(b, front, vec3(0.886, 0.828, 0.044));
        b.rod(
            front + Y * 0.379 - X * 0.437,
            front + Y * 0.379 + X * 0.437,
            0.021,
            SEA,
            6,
        );
        b.rod(
            front + Z * 0.034 - Y * 0.378 - X * s * 0.211,
            front + Z * 0.036 - X * s * 0.063,
            0.017,
            DARK,
            8,
        );
        b.rod(
            front + Z * 0.036 - X * s * 0.291 - Y * 0.061,
            front + Z * 0.036 + X * s * 0.157 + Y * 0.061,
            0.022,
            DARK,
            8,
        );
        let mirror = vec3(s * 1.164, 1.672, 1.946);
        b.rod(front + X * s * 0.446 - Y * 0.23, mirror, 0.022, STEEL, 8);
        b.block(mirror, vec3(0.168, 0.284, 0.106), 0.052, MILK);
        b.block(
            mirror - Z * 0.052,
            vec3(0.141, 0.246, 0.024),
            0.011,
            Finish(0xa1b9c3, Mat::Optic),
        );
        b.block(
            vec3(s * 0.497, 1.339, 1.122),
            vec3(0.668, 0.694, 0.166),
            0.069,
            LEATHER,
        );
        b.block(
            vec3(s * 0.497, 1.702, 1.126),
            vec3(0.391, 0.183, 0.143),
            0.059,
            EDGE,
        );
    }
    b.block(
        vec3(0., 1.731, 2.192),
        vec3(0.081, 0.879, 0.074),
        0.023,
        MILK,
    );
    steering(b, vec3(-0.417, 1.419, 1.718), 0.204);
    pane(b, vec3(0., 1.766, -2.192), vec3(1.773, 0.822, 0.027));
    for x in [-0.676, -0.237] {
        b.tube(
            &[
                vec3(x, 0.627, -2.192),
                vec3(x, 0.649, -2.394),
                vec3(x, 2.176, -2.394),
                vec3(x, 2.314, -2.276),
                vec3(x, 2.327, -2.149),
            ],
            0.033,
            STEEL,
            7,
        );
    }
    for j in 0..6 {
        let h = 0.761 + j as f32 * 0.268;
        b.rod(
            vec3(-0.676, h, -2.394),
            vec3(-0.237, h, -2.394),
            0.026,
            STEEL,
            7,
        );
    }
}
pub(super) fn model() -> Model {
    Bench::exhibit("Coastal camper", 0.718, 0.182, |b| {
        lower(b);
        windows(b);
        loft(b);
    })
    .interactive(["Raise roof", "Fold roof"])
    .animated(pose, vec![vec3(0., 3.797, 1.538)])
}

#[test]
fn canopy_preserves_base_seam_and_reaches_the_lid() {
    for j in 0..=100 {
        let mut out = vec![];
        pose(j as f32, j as f32 / 100., &mut out);
        let p = vec3(0., 2.388, 1.548);
        assert_eq!(out[0], Mat4::IDENTITY);
        assert!(PIVOT.distance(out[1].transform_point3(PIVOT)) < 1e-5);
        assert!(out[1].transform_point3(p).y >= p.y - 1e-6);
    }
}
