//! A small prize machine. A suspended three-finger claw descends, folds
//! under the plush toy's head and only then lifts it from the pile.
use super::*;
const PINK: Finish = Finish(0xea4882, Mat::Enamel);
const LILAC: Finish = Finish(0x6c4d96, Mat::Enamel);
const BASE: Vec3 = vec3(0.032, 1.104, 0.096);
const HUB: Vec3 = vec3(0.032, 1.427, 0.096);
const REACH: f32 = 0.329;

fn plush(b: &mut Bench, c: Finish) {
    let soft = Finish(c.0, Mat::Cloth).mix(0xffedd4, 0.27);
    let cream = Finish(0xffdda2, Mat::Canvas);
    b.ball(O, vec3(0.128, 0.109, 0.107), soft, 13);
    b.ball(-Y * 0.157, vec3(0.11, 0.139, 0.083), soft, 12);
    b.ball(-Y * 0.154 + Z * 0.061, vec3(0.064, 0.084, 0.026), cream, 11);
    for s in [-1., 1.] {
        let ear = vec3(0.097 * s, 0.088, -0.021);
        b.ball(ear, Vec3::splat(0.051), soft, 10);
        b.ball(ear + Z * 0.026, vec3(0.034, 0.041, 0.024), cream, 9);
        let eye = vec3(0.046 * s, 0.014, 0.096);
        b.ball(eye, Vec3::splat(0.014), DARK, 9);
        b.ball(
            eye + vec3(0.004, 0.004, 0.011),
            Vec3::splat(0.004),
            CREAM,
            6,
        );
        b.ball(
            vec3(0.117 * s, -0.146, 0.031),
            vec3(0.046, 0.077, 0.059),
            soft,
            10,
        );
        b.ball(
            vec3(0.071 * s, -0.248, 0.057),
            vec3(0.056, 0.059, 0.073),
            soft,
            10,
        );
        b.ball(
            vec3(0.071 * s, -0.247, 0.106),
            vec3(0.039, 0.042, 0.032),
            cream,
            8,
        );
    }
    b.ball(
        vec3(0., -0.021, 0.103),
        vec3(0.048, 0.039, 0.026),
        cream,
        10,
    );
    b.ball(vec3(0., -0.013, 0.13), vec3(0.018, 0.013, 0.009), EDGE, 8);
    b.ring(-Y * 0.087, Y, 0.092, 0.017, PINK);
}
fn lift(a: f32) -> f32 {
    REACH * smooth(0.526, 0.967, a)
}
fn drop(a: f32) -> f32 {
    REACH * (1. - smooth(0.019, 0.341, a)) + lift(a)
}
fn pose(_t: f32, a: f32, out: &mut Vec<Mat4>) {
    let head = HUB + Y * drop(a);
    out.push(Mat4::from_translation(head));
    let angle = 0.352 * (1. - smooth(0.298, 0.493, a));
    for i in 0..3 {
        let q = ry(-0.073 + i as f32 * TAU / 3.);
        out.push(Mat4::from_rotation_translation(
            q * rz(angle),
            head + q * X * 0.061,
        ));
    }
    out.push(Mat4::from_translation(BASE + Y * lift(a)));
    out.push(Mat4::from_translation(HUB));
}
fn grabber(b: &mut Bench) {
    let top = vec3(HUB.x, 1.951, HUB.z);
    b.block(top, vec3(0.289, 0.103, 0.282), 0.029, IRON);
    b.block(top, vec3(1.051, 0.083, 0.067), 0.027, STEEL);
    let first = b.m.vertices.len();
    let helix = (0..=72)
        .map(|j| {
            let t = j as f32 / 72.;
            HUB.lerp(top, t) + dir(TAU * t * 9.) * 0.027
        })
        .collect::<Vec<_>>();
    b.tube(&helix, 0.008, INK, 6);
    b.rod(HUB, top, 0.013, STEEL, 8);
    for v in &mut b.m.vertices[first..] {
        let w = ((v.p[1] - HUB.y) / (top.y - HUB.y)).clamp(0., 1.);
        v.motion = [-8., 0., 5., w];
        v.p = (Vec3::from(v.p) - HUB).to_array();
    }
    b.joint(0, |b| {
        b.disc(O, Y, 0.084, 0.121, STEEL);
        b.disc(Y * 0.027, Y, 0.091, 0.041, PINK);
        b.disc(-Y * 0.049, Y, 0.088, 0.029, INK);
    });
    for i in 0..3 {
        b.joint(i + 1, |b| {
            let points = [
                O,
                vec3(0.079, -0.166, 0.),
                vec3(0.103, -0.314, 0.),
                vec3(0.086, -0.381, 0.),
                vec3(0.019, -0.416, 0.),
            ];
            b.tube(&points, 0.014, STEEL, 9);
            b.disc(O, Z, 0.039, 0.052, BRASS);
            b.pin(Z * 0.027, Z, 0.018, DARK);
            b.ball(points[4], vec3(0.026, 0.019, 0.023), PINK, 7);
        });
    }
    b.joint(4, |b| plush(b, Finish(0xc67333, Mat::Canvas)));
}

fn cabinet(b: &mut Bench) {
    b.block(Y * 0.083, vec3(1.197, 0.166, 1.012), 0.069, INK);
    b.block(Y * 0.436, vec3(1.172, 0.686, 0.993), 0.086, TURQUOISE);
    b.block(Y * 0.131, vec3(1.196, 0.113, 1.012), 0.046, PINK);
    b.block(Y * 0.769, vec3(1.201, 0.103, 1.023), 0.049, CREAM);
    b.block(Y * 2.049, vec3(1.246, 0.261, 1.071), 0.107, PINK);
    b.block(Y * 2.163, vec3(1.187, 0.121, 1.029), 0.054, CREAM);
    for s in [-1., 1.] {
        for t in [-1., 1.] {
            let p = vec3(s * 0.546, 1.368, t * 0.457);
            b.block(p, vec3(0.094, 1.196, 0.096), 0.036, PINK);
            b.rod(
                p - Y * 0.546 + Z * t * 0.046,
                p + Y * 0.536 + Z * t * 0.046,
                0.014,
                BLUE_LAMP,
                6,
            );
        }
        pane(b, vec3(s * 0.562, 1.381, 0.), vec3(0.021, 1.136, 0.861));
        b.block(
            vec3(s * 0.586, 0.436, 0.),
            vec3(0.041, 0.409, 0.683),
            0.019,
            LILAC,
        );
        b.at(vec3(s * 0.617, 0.436, 0.), ry(FRAC_PI_2 * s), |b| {
            b.star(O, 0.179, 5, GOLD_LAMP)
        });
    }
    b.block(
        vec3(0., 1.381, -0.461),
        vec3(1.041, 1.163, 0.059),
        0.023,
        LILAC,
    );
    pane(b, vec3(0., 1.381, 0.478), vec3(1.037, 1.144, 0.019));
    for j in -2..=2 {
        let p = vec3(
            0.188 * j as f32,
            1.591 + 0.139 * (j as f32 * 2.18).cos(),
            -0.421,
        );
        b.star(p, 0.074, 5, if j % 2 == 0 { BLUE_LAMP } else { PINK_LAMP });
    }
    b.block(
        vec3(0., 2.158, 0.543),
        vec3(1.089, 0.362, 0.117),
        0.053,
        INK,
    );
    b.label(vec3(0., 2.158, 0.606), "LUCKY", 0.162, GOLD_LAMP);
    for i in -5..=5 {
        for sign in [-1., 1.] {
            bulb(
                b,
                vec3(0.089 * i as f32, 2.158 + 0.131 * sign, 0.609),
                0.022,
                if i % 2 == 0 { PINK_LAMP } else { BLUE_LAMP },
            );
        }
    }
    b.block(
        vec3(0., 0.734, 0.571),
        vec3(1.171, 0.137, 0.381),
        0.061,
        PINK,
    );
    b.block(
        vec3(-0.171, 0.431, 0.513),
        vec3(0.617, 0.316, 0.068),
        0.034,
        INK,
    );
    b.block(
        vec3(-0.171, 0.46, 0.557),
        vec3(0.541, 0.187, 0.036),
        0.017,
        LILAC,
    );
    b.label(vec3(-0.171, 0.463, 0.579), "PRIZE", 0.079, CREAM);
    b.block(
        vec3(0.319, 0.436, 0.513),
        vec3(0.213, 0.336, 0.039),
        0.018,
        STEEL,
    );
    b.block(
        vec3(0.319, 0.494, 0.536),
        vec3(0.039, 0.14, 0.018),
        0.007,
        DARK,
    );
    b.disc(vec3(0.319, 0.357, 0.549), Z, 0.047, 0.052, ROSE);
    b.disc(vec3(0.248, 0.821, 0.634), Y, 0.086, 0.056, YELLOW);
    b.rod(
        vec3(-0.237, 0.803, 0.629),
        vec3(-0.251, 0.957, 0.656),
        0.019,
        STEEL,
        9,
    );
    b.ball(vec3(-0.251, 0.957, 0.656), Vec3::splat(0.066), ROSE, 13);
    let mut rng = Rng::new(876435);
    for j in 0..147 {
        let p = vec3(
            rng.range(-0.471, 0.473),
            0.864 + rng.range(-0.016, 0.043),
            rng.range(-0.362, 0.337),
        );
        if p.xz().distance(BASE.xz()) > 0.154 {
            b.ball(p, Vec3::splat(0.062), PALETTE[j % 5], 8);
        }
    }
    for (i, (x, z)) in [
        (-0.317, -0.203),
        (0.023, -0.241),
        (0.331, -0.19),
        (-0.344, 0.187),
        (0.343, 0.233),
    ]
    .into_iter()
    .enumerate()
    {
        let angle = rng.range(-0.46, 0.46);
        b.at(vec3(x, 1.153, z), ry(angle) * rz(angle * 0.66), |b| {
            plush(b, [PINK, BLUE, LIME, YELLOW, TURQUOISE][i])
        });
    }
}
pub(super) fn model() -> Model {
    Bench::exhibit("Claw machine", 0.424, 0.139, |b| {
        cabinet(b);
        grabber(b);
    })
    .animated(pose, vec![])
    .interactive(["Pick up bear", "Put it back"])
}
