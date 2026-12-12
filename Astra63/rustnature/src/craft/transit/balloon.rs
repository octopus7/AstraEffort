//! Seamed hot-air envelope with a woven basket. The suspension lines
//! interpolate between two moving frames and go taut above the burner.
use super::*;
const SEA: Finish = Finish(0x135c79, Mat::Cloth);
const NIGHT: Finish = Finish(0x133459, Mat::Cloth);
const ROSE: Finish = Finish(0xdf422f, Mat::Cloth);
const MANGO: Finish = Finish(0xffa22e, Mat::Cloth);
const CLOUD: Finish = Finish(0xffe6ae, Mat::Cloth);
const BAND: Finish = Finish(0xdf9830, Mat::Leather);
const LINE: Finish = Finish(0x7a4726, Mat::Rope);
const SKIRT: f32 = 2.711;
const DEPTH: f32 = 6.932;
const HEIGHT: f32 = SKIRT + DEPTH;
const BURNER: Vec3 = vec3(0., 1.717, 0.);
const COUNT: usize = 18;
fn dir(a: f32) -> Vec3 {
    vec3(a.cos(), 0., a.sin())
}

fn gore(i: usize, u: f32, v: f32) -> Vec3 {
    let a = TAU * (i as f32 + u) / COUNT as f32;
    let radius = 0.749 * (1. - v) + 6.31 * v.powf(0.712) * (1. - v).powf(0.483);
    let puff = 1. + 0.034 * (u * PI).sin();
    dir(a) * radius * puff + Y * (SKIRT + v * DEPTH)
}

fn envelope(b: &mut Bench) {
    for i in 0..COUNT {
        let normal = dir((i as f32 + 0.5) * TAU / COUNT as f32);
        let stripe = [NIGHT, SEA, CLOUD, ROSE, MANGO, ROSE][i % 6];
        let point = |u, t| gore(i, u, t);
        let peak = |u: f32| {
            if i % 2 == 0 {
                u * 0.097
            } else {
                (1. - u) * 0.097
            }
        };
        // Each zigzag boundary belongs to both adjacent strips. Seams
        // remain welded at every elevation, including the accent band.
        for (k, (steps, c)) in [
            (4, NIGHT),
            (1, MANGO),
            (11, stripe),
            (2, CLOUD),
            (2, NIGHT),
            (2, CLOUD),
            (16, stripe),
            (2, MANGO),
            (3, NIGHT),
        ]
        .into_iter()
        .enumerate()
        {
            let bounds = |u: f32| {
                [
                    0.,
                    0.057,
                    0.078,
                    0.332 + peak(u),
                    0.369 + peak(u),
                    0.437 + peak(u),
                    0.478 + peak(u),
                    0.912,
                    0.942,
                    1.,
                ]
            };
            b.surface(
                [10, steps],
                vec2(1.131, steps as f32 * 0.216),
                normal,
                |u, v| {
                    let edge = bounds(u);
                    point(u, edge[k] + v * (edge[k + 1] - edge[k]))
                },
                |u, _| c.tint(0.902 + 0.121 * (u * PI).sin()),
            );
        }
        let seam = (0..=50)
            .map(|k| point(0., k as f32 / 50.))
            .collect::<Vec<_>>();
        b.tube(&seam, 0.013, LINE, 6);
        if i % 2 == 0 {
            // A loop of trim with one weighted tassel between the stays.
            let p = |t: f32| {
                let v = 0.326 - 0.083 * (t * PI).sin();
                let f = t * 2.;
                gore((i + (f as usize)) % COUNT, f.fract(), v)
                    + dir((i as f32 + f) * TAU / COUNT as f32) * 0.023
            };
            let path = (0..=30).map(|k| p(k as f32 / 30.)).collect::<Vec<_>>();
            b.tube(&path, 0.029, BAND, 6);
            b.ball(p(0.), Vec3::splat(0.083), BRASS, 9);
            let end = p(0.5);
            b.ball(end, Vec3::splat(0.069), LIGHT, 9);
            b.turn(
                end,
                -Y,
                &[(0.031, 0.), (0.027, 0.129), (0.073, 0.253), (0., 0.251)],
                BAND,
                9,
            );
        }
    }
    b.ring(Y * SKIRT, Y, 0.754, 0.054, BAND);
    b.disc(Y * (HEIGHT - 0.017), Y, 0.43, 0.084, NIGHT);
    b.ring(Y * (HEIGHT + 0.021), Y, 0.376, 0.022, BAND);
}

fn basket(b: &mut Bench) {
    b.disc(Y * 0.086, Y, 0.754, 0.172, WALNUT);
    b.turn(
        O,
        Y,
        &[
            (0.731, 0.112),
            (0.876, 0.911),
            (0.804, 0.918),
            (0.69, 0.107),
        ],
        Finish(0x8d5126, Mat::Rope),
        32,
    );
    for j in 0..36 {
        let a = j as f32 * TAU / 36.;
        let n = dir(a);
        b.rod(
            n * 0.752 + Y * 0.09,
            n * 0.889 + Y * 0.927,
            0.031,
            WALNUT,
            6,
        );
    }
    for i in 0..10 {
        let y = 0.143 + 0.079 * i as f32;
        let edge = (0..=108)
            .map(|j| {
                let a = (j % 108) as f32 * TAU / 108.;
                let r = 0.739 + y * 0.171 + 0.023 * (a * 18. + PI * i as f32).cos();
                dir(a) * r + Y * y
            })
            .collect::<Vec<_>>();
        b.tube(
            &edge,
            0.044,
            ROPE.tint(0.85 + 0.213 * (i as f32 * 2.46).sin()),
            5,
        );
    }
    b.ring(Y * 0.943, Y, 0.876, 0.074, EDGE);
    b.ring(Y * 0.086, Y, 0.761, 0.05, EDGE);
    for j in 0..6 {
        let a = (j as f32 + 0.5) * TAU / 6.;
        let n = dir(a);
        let p = n * 1.013 + Y * 0.513;
        let c = Finish(0xdba360, Mat::Canvas);
        b.rod(n * 0.876 + Y * 0.973, p + Y * 0.09, 0.022, LINE, 7);
        b.at(
            p,
            Quat::from_rotation_arc(Y, (Y - n * 0.216).normalize()),
            |b| {
                b.turn(
                    O,
                    Y,
                    &[
                        (0., -0.192),
                        (0.119, -0.199),
                        (0.181, -0.116),
                        (0.169, 0.046),
                        (0.061, 0.194),
                        (0.104, 0.268),
                        (0., 0.257),
                    ],
                    c,
                    13,
                );
                b.ring(Y * 0.189, Y, 0.07, 0.021, LINE);
                b.ring(Y * 0.037, Y, 0.171, 0.018, ROSE);
            },
        );
    }
    for s in [-1., 1.] {
        for t in [-1., 1.] {
            let v = vec3(s, 0., t);
            b.rod(v * 0.591 + Y * 0.938, v * 0.337 + Y * 1.669, 0.036, DARK, 9);
        }
        b.rod(
            vec3(s * 0.34, 1.673, -0.341),
            vec3(s * 0.34, 1.673, 0.341),
            0.046,
            STEEL,
            8,
        );
        b.rod(
            vec3(-0.34, 1.673, s * 0.341),
            vec3(0.34, 1.673, s * 0.341),
            0.046,
            STEEL,
            8,
        );
    }
    b.disc(BURNER - Y * 0.119, Y, 0.343, 0.3187, BRASS);
    for i in 0..4 {
        b.ring(
            BURNER + Y * (-0.139 + i as f32 * 0.073),
            Y,
            0.353,
            0.027,
            IRON,
        );
    }
}

fn pose(t: f32, a: f32, out: &mut Vec<Mat4>) {
    let free = 1. - a;
    let lift = (1.216 + 0.148 * (1.733 * t).sin()) * free;
    let air =
        Mat4::from_translation(Y * lift) * pivot(Y * 6.849, rz(0.039 * (1.328 * t).sin() * free));
    let cab =
        Mat4::from_translation(Y * lift) * pivot(Y * SKIRT, rz(0.091 * (t * 1.981).sin() * free));
    out.extend([air, cab]);
    let height = (1.028 + 0.147 * (17.19 * t).cos() + 0.112 * (7.236 * t).sin()) * free;
    out.push(
        cab * Mat4::from_translation(BURNER) * Mat4::from_scale(Vec3::new(free, height, free)),
    );
}

pub(super) fn model() -> Model {
    Bench::exhibit("Hot air balloon", 0.367, 0.137, |b| {
        b.joint(0, envelope);
        b.joint(1, basket);
        for i in 0..9 {
            let a = i as f32 * TAU / 9.;
            let start = b.m.vertices.len();
            let p = dir(a) * 0.869 + Y * 0.912;
            let q = dir(a) * 0.761 + Y * SKIRT;
            b.rod(p, q, 0.019, LINE, 6);
            for v in &mut b.m.vertices[start..] {
                let weight = ((v.p[1] - 0.912) / (SKIRT - 0.912)).clamp(0., 1.);
                v.motion = [-8., 1., 0., weight];
            }
        }
        b.joint(2, |b| {
            b.turn(
                O,
                Y,
                &[(0.159, 0.), (0.247, 0.416), (0.143, 0.617), (0., 1.183)],
                Finish(0xff901b, Mat::Neon),
                12,
            );
            for j in 0..7 {
                let p = dir(j as f32 * TAU / 7.) * 0.186;
                b.turn(p, Y, &[(0.052, 0.), (0.073, 0.391), (0., 0.741)], LAMP, 6);
            }
        });
    })
    .animated(pose, vec![O, Y * (HEIGHT + 1.54)])
    .interactive(["Land basket", "Lift off"])
    .ground(0.)
    .lit(
        BURNER + Y * 0.609,
        3.124,
        vec3(1., 0.414, 0.112) * 2.37,
        0.178,
    )
    .track_light(1)
}

#[test]
fn land_flat_with_the_burner_out_and_clear_the_floor_during_flight() {
    for i in 0..=128 {
        let mut out = vec![];
        pose(0.187 * i as f32, 1., &mut out);
        assert!(out[1].transform_point3(O).length() < 1e-5);
        assert!(out[2].transform_vector3(Y).length() < 1e-5);
        out.clear();
        pose(0.187 * i as f32, 0., &mut out);
        for x in [-0.761, 0.761] {
            assert!(out[1].transform_point3(x * X).y > 0.94);
        }
    }
}
