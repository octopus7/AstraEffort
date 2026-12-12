//! Galvanised watering can with an arched carry handle, a rolled rim
//! and a removable brass rose. A brief lift precedes the pour.
use super::*;
const MINT: Finish = Finish(0x49a28d, Mat::Enamel);
const SHADE: Finish = Finish(0x1a5559, Mat::Enamel);
const DROP: Finish = Finish(0x69cce9, Mat::Enamel);
const END: Vec3 = vec3(0.351, 0.268, 0.);
const NOZZLES: usize = 14;
const N: usize = 6;
fn axis() -> Vec3 {
    vec3(1., 0.382, 0.).normalize()
}
fn face(i: usize) -> Vec3 {
    let n = axis();
    END + n * 0.043 + around(n, i as f32 * 2.4) * (0.039 * (i as f32 / NOZZLES as f32).sqrt())
}
fn body(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (0.113, 0.),
            (0.127, 0.016),
            (0.131, 0.211),
            (0.123, 0.249),
            (0.081, 0.269),
            (0.077, 0.281),
            (0.071, 0.281),
            (0.074, 0.269),
            (0.119, 0.231),
            (0.119, 0.028),
            (0., 0.026),
        ],
        MINT,
        48,
    );
    b.disc(Y * 0.112, Y, 0.122, 0.002, SHADE);
    for (r, h) in [
        (0.124, 0.013),
        (0.129, 0.067),
        (0.132, 0.183),
        (0.077, 0.281),
    ] {
        b.ring(
            Y * h,
            Y,
            r,
            0.0048,
            if h == 0.067 || h == 0.183 {
                SHADE
            } else {
                STEEL
            },
        );
    }
    let path = |p: Vec3, a: Vec3, d: Vec3| {
        (0..=27)
            .map(|i| {
                let t = i as f32 / 27.;
                p.lerp(a, t).lerp(a.lerp(d, t), t)
            })
            .collect::<Vec<_>>()
    };
    b.tube(
        &path(
            vec3(-0.117, 0.036, 0.),
            vec3(-0.369, 0.154, 0.),
            vec3(-0.116, 0.233, 0.),
        ),
        0.014,
        SHADE,
        10,
    );
    let lift = (0..=39)
        .map(|i| {
            let a = PI * i as f32 / 39.;
            vec3(0., 0.233 + 0.158 * a.sin(), 0.119 * a.cos())
        })
        .collect::<Vec<_>>();
    b.tube(&lift, 0.009, STEEL, 10);
    b.tube(&lift[12..28], 0.0165, OAK, 14);
    for d in [-Z, Z] {
        b.disc(Y * 0.231 + 0.124 * d, d, 0.022, 0.015, SHADE);
        b.pin(Y * 0.231 + 0.133 * d, d, 0.008, BRASS);
        b.at(
            d * 0.131 + Y * 0.126,
            ry(if d == Z { 0. } else { PI }),
            |b| {
                b.ring(O, Z, 0.043, 0.0032, LINEN);
                b.star(Z * 0.002, 0.034, 6, LINEN);
            },
        );
    }
    let from = vec3(0.113, 0.056, 0.);
    let tip = END - axis() * 0.021;
    b.turn(
        from,
        tip - from,
        &[(0.037, 0.), (0.018, tip.distance(from))],
        MINT,
        20,
    );
    b.rod(
        vec3(0.118, 0.213, 0.),
        vec3(0.254, 0.185, 0.),
        0.006,
        SHADE,
        9,
    );
    let n = axis();
    b.turn(
        END,
        n,
        &[
            (0., -0.032),
            (0.02, -0.032),
            (0.022, -0.008),
            (0.048, 0.026),
            (0.049, 0.04),
            (0., 0.043),
        ],
        BRASS,
        28,
    );
    b.ring(END + n * 0.037, n, 0.048, 0.003, STEEL);
    for i in 0..NOZZLES {
        b.disc(face(i), n, 0.0034, 0.0018, IRON);
    }
}
pub(super) fn make(b: &mut Bench) {
    b.joint(0, body);
    for i in 0..NOZZLES * N {
        b.joint(i + 1, |b| {
            b.ball(Y * 0.013, vec3(0.0037, 0.0087, 0.0037), DROP, 8)
        });
    }
}
fn tilt(a: f32) -> Mat4 {
    Mat4::from_translation(Y * (smooth(0., 0.596, a) * 0.252))
        * pivot(Y * 0.12, rz(-1.061 * smooth(0.182, 0.893, a)))
}
pub(super) fn pose(time: f32, a: f32, out: &mut Vec<Mat4>) {
    let lift = tilt(a);
    out.push(lift);
    let flow = smooth(0.608, 0.843, a);
    for i in 0..NOZZLES {
        let from = lift.transform_point3(face(i));
        let outward = face(i) - END - axis() * 0.043;
        let velocity = lift.transform_vector3(axis() * 0.808 + outward * 6.831);
        // Positive root of y + vy*t - g*t²/2 = 0 terminates each drop.
        let fall = (velocity.y + (velocity.y * velocity.y + 19.62 * from.y.max(0.)).sqrt()) / 9.81;
        for j in 0..N {
            let t = (time / fall.max(0.07) + i as f32 * 0.139 + j as f32 / N as f32).rem_euclid(1.);
            let sec = fall * t;
            let q = from + velocity * sec - Y * 4.905 * sec * sec;
            let align = Quat::from_rotation_arc(-Y, (velocity - Y * 9.81 * sec).normalize());
            let size = (flow * (1. - smooth(0.84, 1., t)))
                .min(q.y / 0.0087)
                .max(0.00001);
            out.push(Mat4::from_scale_rotation_translation(
                Vec3::splat(size),
                align,
                q - align * (Y * 0.013 * size),
            ));
        }
    }
}
pub(super) fn sweep() -> Vec<Vec3> {
    let mut points = vec![vec3(0.58, 0., 0.05)];
    for j in 0..13 {
        let mat = tilt(j as f32 / 12.);
        for p in [vec3(-0.231, 0.144, 0.), Y * 0.407, END + Y * 0.054] {
            points.push(mat.transform_point3(p));
        }
    }
    points
}

#[test]
fn droplets_end_at_the_floor_and_remain_bounded() {
    let mut transforms = Vec::new();
    for k in 0..=720 {
        transforms.clear();
        pose(k as f32 / 60., (k % 121) as f32 / 120., &mut transforms);
        for drop in &transforms[1..] {
            let p = drop.transform_point3(Y * 0.013);
            let r = 0.0087 * drop.y_axis.xyz().length();
            assert!(drop.is_finite() && p.y - r >= -1e-6 && p.y + r < 0.64);
        }
    }
}
