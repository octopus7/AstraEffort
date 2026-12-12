//! A bell buoy with a small water cutaway. Its centre follows the water
//! height. Tilt responds to the mean gradient across the float, which damps
//! short waves. Both CPU and GPU read SWELLS (kx, kz, speed, amplitude).
use super::*;
pub(crate) const SWELLS: [Vec4; 3] = [
    vec4(2.64, 1.39, 2.266, 0.063),
    vec4(-1.47, 3.811, 2.831, 0.028),
    vec4(5.127, -2.27, 3.42, 0.018),
];
const WATER: Finish = Finish(0x168889, Mat::Sea);
const FIRE: Finish = Finish(0xe9461e, Mat::Enamel);
const OXIDE: Finish = Finish(0x9e3524, Mat::Metal);
const YELLOW: Finish = Finish(0xf5b338, Mat::Enamel);
const DARK_IRON: Finish = Finish(0x293744, Mat::Metal);
const WHITE: Finish = Finish(0xffe6bc, Mat::Enamel);
const GLASS: Finish = Finish(0x95eded, Mat::Beacon);
const R: f32 = 1.828;
const DEPTH: f32 = 0.464;
const PIN: Vec3 = vec3(0., 1.789, 0.);
pub(super) const LAMP: Vec3 = vec3(0., 2.261, 0.);

fn water(b: &mut Bench) {
    let first = b.m.vertices.len();
    b.surface(
        [128, 38],
        vec2(TAU * R, R),
        Y,
        |u, v| {
            let (s, c) = (u * TAU).sin_cos();
            vec3(c, 0., s) * R * v
        },
        |_, _| WATER,
    );
    for v in &mut b.m.vertices[first..] {
        v.data[0] = 1.;
    }
    let edge = b.m.vertices.len();
    b.turn(
        O,
        Y,
        &[
            (0., -DEPTH),
            (R - 0.016, -DEPTH),
            (R, -DEPTH + 0.024),
            (R, 0.),
        ],
        WATER,
        128,
    );
    for v in &mut b.m.vertices[edge..] {
        v.data[0] = if v.p[1] > -0.001 { 1. } else { 0. };
        v.data[1] = 1.;
    }
}
fn body(b: &mut Bench) {
    b.turn(
        O,
        Y,
        &[
            (0., -0.209),
            (0.694, -0.209),
            (0.851, -0.065),
            (0.846, 0.093),
            (0.792, 0.127),
            (0., 0.127),
        ],
        OXIDE,
        48,
    );
    b.turn(
        O,
        Y,
        &[
            (0.851, 0.068),
            (0.848, 0.266),
            (0.815, 0.307),
            (0.744, 0.461),
            (0.653, 0.531),
            (0., 0.531),
        ],
        YELLOW,
        48,
    );
    b.disc(Y * 0.153, Y, 0.864, 0.084, DARK_IRON);
    b.disc(Y * 0.259, Y, 0.861, 0.113, YELLOW);
    b.disc(Y * 0.33, Y, 0.827, 0.059, FIRE);
    b.ring(Y * 0.491, Y, 0.707, 0.024, OXIDE);
    b.disc(Y * 0.537, Y, 0.591, 0.035, FIRE);
    b.disc(Y * 0.57, Y, 0.286, 0.073, DARK_IRON);
    b.ring(Y * 0.604, Y, 0.259, 0.022, BRASS);
    for i in 0..16 {
        let q = ry(i as f32 * TAU / 16.);
        b.rod(
            Y * 0.529 + q * Z * 0.611,
            Y * 0.553 + q * Z * 0.611,
            0.025,
            IRON,
            6,
        );
        let p = Y * 0.259 + q * Z * 0.857;
        if i % 2 == 1 {
            b.pin(p, q * Z, 0.031, WHITE);
        } else {
            b.pin(p, q * Z, 0.039, OXIDE);
        }
    }
    for s in [-1., 1.] {
        let p = Y * 0.526 + X * 0.719 * s;
        b.ring(p, Z, 0.107, 0.026, FIRE);
        b.disc(p - Y * 0.045, Y, 0.082, 0.075, OXIDE);
    }
}
fn frame(b: &mut Bench) {
    let leg = |i: usize, u: f32| {
        let a = PI * 0.25 + i as f32 * FRAC_PI_2;
        let r = 0.562 - 0.243 * u;
        ry(a) * Z * r + Y * (0.554 + 1.402 * u)
    };
    for i in 0..4 {
        let a = leg(i, 0.);
        let d = leg(i, 1.);
        let dir = (d - a).normalize();
        b.disc(a, Y, 0.094, 0.093, OXIDE);
        b.rod(a, d, 0.061, FIRE, 12);
        b.rod(leg(i, 0.152), leg(i, 0.359), 0.062, WHITE, 12);
        for h in [0.155, 0.357, 0.851] {
            b.disc(leg(i, h), dir, 0.066, 0.052, OXIDE);
        }
        b.rod(leg(i, 0.091), leg(i + 1, 0.329), 0.028, FIRE, 9);
        b.rod(leg(i, 0.333), leg(i + 1, 0.085), 0.027, FIRE, 9);
        b.rod(leg(i, 0.365), leg(i + 1, 0.365), 0.038, WHITE, 9);
        b.rod(leg(i, 0.836), leg(i + 1, 0.836), 0.037, OXIDE, 9);
    }
    b.disc(Y * 1.939, Y, 0.46, 0.116, FIRE);
    b.disc(Y * 1.898, Y, 0.474, 0.049, OXIDE);
    b.rod(PIN, Y * 1.897, 0.044, IRON, 10);
    b.disc(PIN, X, 0.062, 0.35, DARK_IRON);
    for s in [-1., 1.] {
        b.pin(PIN + X * s * 0.173, X * s, 0.039, BRASS);
    }
}
fn signal(b: &mut Bench) {
    b.disc(Y * 2.006, Y, 0.331, 0.042, DARK_IRON);
    b.disc(Y * 2.041, Y, 0.235, 0.096, YELLOW);
    b.turn(
        LAMP,
        Y,
        &[
            (0., -0.173),
            (0.187, -0.173),
            (0.187, 0.141),
            (0.162, 0.182),
            (0.116, 0.217),
            (0., 0.224),
        ],
        GLASS,
        24,
    );
    for j in 0..7 {
        b.ring(Y * (2.113 + j as f32 * 0.044), Y, 0.189, 0.012, GLASS);
    }
    for j in 0..4 {
        let q = ry(TAU * j as f32 / 4.);
        let line = [
            (0.255, 2.021),
            (0.255, 2.398),
            (0.221, 2.503),
            (0.105, 2.571),
            (0., 2.571),
        ]
        .map(|(r, h)| q * Z * r + Y * h);
        b.tube(&line, 0.018, DARK_IRON, 8);
    }
    b.ring(Y * 2.406, Y, 0.254, 0.019, DARK_IRON);
    b.disc(Y * 2.563, Y, 0.106, 0.047, IRON);
}
fn bell(b: &mut Bench) {
    b.turn(
        PIN,
        Y,
        &[
            (0.239, -0.534),
            (0.258, -0.512),
            (0.247, -0.487),
            (0.206, -0.441),
            (0.166, -0.239),
            (0.15, -0.203),
            (0.114, -0.179),
            (0.05, -0.171),
            (0.041, 0.),
            (0., 0.),
        ],
        BRASS,
        32,
    );
    b.turn(
        PIN,
        -Y,
        &[
            (0., 0.236),
            (0.132, 0.236),
            (0.172, 0.432),
            (0.23, 0.533),
            (0.24, 0.534),
        ],
        AGED,
        28,
    );
    for (d, r) in [(0.28, 0.175), (0.321, 0.181), (0.496, 0.249)] {
        b.ring(PIN - Y * d, Y, r, 0.009, LIGHT);
    }
}

fn swell(point: Vec2, time: f32) -> (f32, Vec2) {
    let mut height = 0.;
    let mut gradient = Vec2::ZERO;
    for w in SWELLS {
        let (s, c) = (point.dot(w.xy()) - time * w.z).sin_cos();
        height += w.w * s;
        gradient += w.xy() * (w.w * c);
    }
    (height, gradient)
}
pub(super) fn pose(t: f32, _: f32, out: &mut Vec<Mat4>) {
    let (h, _) = swell(Vec2::ZERO, t);
    let mut slope = Vec2::ZERO;
    for i in 0..8 {
        let a = TAU * i as f32 / 8.;
        slope += swell(vec2(a.cos(), a.sin()) * 0.421, t).1 * 0.125;
    }
    let up = vec3(-slope.x, 1., -slope.y).normalize();
    let tilt = Quat::from_rotation_arc(Y, up);
    let q = Mat4::from_rotation_translation(tilt, Y * h);
    out.push(q);
    let bell = 0.157 * (t * 2.79 + 0.187).sin();
    let clapper = bell + 0.274 * (t * 3.263 + 1.493).sin();
    for angle in [bell, clapper] {
        let arc = rx(angle);
        out.push(q * Mat4::from_rotation_translation(arc, PIN - arc * PIN));
    }
}
pub(super) fn sweep() -> Vec<Vec3> {
    (0..16)
        .flat_map(|i| {
            let d = ry(TAU * i as f32 / 16.) * Z;
            [d * R + Y * 0.117, d * 0.734 + Y * 2.681]
        })
        .collect()
}
pub(super) fn make(b: &mut Bench) {
    water(b);
    b.joint(0, |b| {
        body(b);
        frame(b);
        signal(b);
    });
    b.joint(1, bell);
    b.joint(2, |b| {
        b.rod(PIN - Y * 0.19, PIN - Y * 0.532, 0.029, IRON, 9);
        b.ball(PIN - Y * 0.529, Vec3::splat(0.061), DARK_IRON, 14);
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn the_buoy_follows_the_water_and_the_bell_retains_its_pivot() {
        for i in 0..480 {
            let t = i as f32 / 24.;
            let mut pose_data = vec![];
            pose(t, 0., &mut pose_data);
            let point = pose_data[0].transform_point3(O);
            assert!((point.y - swell(Vec2::ZERO, t).0).abs() < 0.00001);
            let pin = pose_data[0].transform_point3(PIN);
            for m in &pose_data[1..] {
                assert!(pin.distance(m.transform_point3(PIN)) < 0.00001);
            }
            let local = pose_data[1].inverse() * pose_data[2];
            let clapper = local.transform_point3(PIN - Y * 0.529);
            assert!(clapper.z.abs() + 0.061 < 0.21);
        }
    }
}
