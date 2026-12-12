//! A cast iron brewing pot on three curved feet. The fluid and each rising
//! bubble have separate motion. A cluster of translucent wisps follows the heat.
use super::*;
pub(super) const LIQUID: Vec3 = vec3(0., 0.452, 0.);
const BODY: Finish = Finish(0x292b40, Mat::Metal);
const BAND: Finish = Finish(0x44374e, Mat::Metal);
const COPPER: Finish = Finish(0xba6136, Mat::Brass);
const BREW: Finish = Finish(0x38cb76, Mat::Brew);
const VAPOUR: Finish = Finish(0x5cce96, Mat::ClearGlass);
const N: usize = 19;

fn vessel(b: &mut Bench) {
    // Three short iron feet splay under the full belly.
    for i in 0..3 {
        b.at(O, ry(TAU * i as f32 / 3. + 0.13), |b| {
            let curve = [
                (0.16, 0.136),
                (0.174, 0.114),
                (0.183, 0.083),
                (0.205, 0.042),
                (0.219, 0.027),
            ]
            .map(|(z, y)| vec3(0., y, z));
            b.band(&curve, X, 0.081, 0.042, BODY);
            b.ball(vec3(0., 0.023, 0.217), vec3(0.057, 0.023, 0.04), BAND, 12);
            b.at(vec3(0., 0.09, 0.186), rx(-0.53), |b| {
                b.block(O, vec3(0.088, 0.036, 0.055), 0.008, COPPER);
                b.pin(Z * 0.028, Z, 0.011, BRASS);
            });
        });
    }
    b.turn(
        O,
        Y,
        &[
            (0., 0.08),
            (0.093, 0.08),
            (0.158, 0.094),
            (0.209, 0.117),
            (0.252, 0.152),
            (0.283, 0.197),
            (0.299, 0.246),
            (0.301, 0.294),
            (0.293, 0.342),
            (0.272, 0.382),
            (0.247, 0.416),
            (0.243, 0.446),
            (0.259, 0.462),
            (0.257, 0.479),
            (0.234, 0.487),
            (0.219, 0.473),
            (0.221, 0.423),
            (0.262, 0.336),
            (0.28, 0.257),
            (0.235, 0.183),
            (0., 0.106),
        ],
        BODY,
        52,
    );
    b.ring(Y * 0.474, Y, 0.244, 0.022, BAND);
    b.ring(Y * 0.452, Y, 0.25, 0.0096, COPPER);
    b.turn(
        O,
        Y,
        &[
            (0.295, 0.339),
            (0.301, 0.344),
            (0.288, 0.374),
            (0.268, 0.389),
        ],
        BAND,
        48,
    );
    for (y, r) in [(0.342, 0.299), (0.381, 0.278)] {
        b.ring(Y * y, Y, r, 0.0062, COPPER);
    }
    for i in 0..26 {
        let r = ry(i as f32 * TAU / 26.) * Z;
        b.pin(
            Y * 0.361 + r * 0.294,
            (r + Y * 0.48).normalize(),
            0.0096,
            AGED,
        );
    }
    for s in [-1., 1.] {
        let ear = vec3(0.305 * s, 0.357, 0.);
        b.disc(ear, X, 0.049, 0.087, COPPER);
        b.disc(ear + X * s * 0.046, X, 0.041, 0.023, BODY);
        b.pin(ear + X * s * 0.058, X * s, 0.027, BRASS);
        b.ring(ear - X * s * 0.004 - Y * 0.083, X, 0.086, 0.015, COPPER);
    }
    b.at(vec3(0., 0.272, 0.306), Quat::IDENTITY, |b| {
        b.disc(O, Z, 0.092, 0.044, COPPER);
        b.disc(Z * 0.021, Z, 0.078, 0.014, BODY);
        b.ring(Z * 0.027, Z, 0.074, 0.005, BRASS);
        b.star(Z * 0.032, 0.058, 6, LIGHT);
        b.star(Z * 0.035, 0.034, 6, COPPER);
        b.pin(Z * 0.039, Z, 0.016, BREW);
    });
}
fn spoon(b: &mut Bench) {
    b.at(vec3(-0.194, 0.473, 0.022), rz(0.536) * rx(-0.2), |b| {
        b.turn(
            O,
            Y,
            &[
                (0., -0.327),
                (0.022, -0.29),
                (0.019, 0.031),
                (0.017, 0.052),
                (0.019, 0.2),
                (0.024, 0.291),
                (0.021, 0.298),
                (0., 0.301),
            ],
            OAK,
            14,
        );
        b.ball(-Y * 0.308, vec3(0.047, 0.094, 0.017), WALNUT, 12);
        for i in 0..8 {
            let h = 0.183 + 0.012 * i as f32;
            b.ring(
                Y * h,
                Y,
                0.0211,
                0.0067,
                if i == 0 || i == 7 { LEATHER } else { ROPE },
            );
        }
        b.ring(Y * 0.296, Z, 0.018, 0.0037, AGED);
    });
}
fn vapour(b: &mut Bench, p: Vec3, phase: f32, height: f32, size: f32) {
    let start = b.m.vertices.len();
    let axis = |t: f32| {
        let a = phase + 7.1 * t;
        p + Y * (height * t) + vec3(0.057 * a.cos(), 0., 0.043 * a.sin()) * t
    };
    b.surface(
        [13, 29],
        Vec2::ONE,
        O,
        |u, t| {
            let a = phase + TAU * u;
            let r = size * (0.27 + 0.75 * (t * PI).sin());
            axis(t) + vec3(a.cos(), 0., -a.sin()) * r
        },
        |_, _| VAPOUR,
    );
    for v in &mut b.m.vertices[start..] {
        v.motion = [-9., v.uv[1], phase, 0.053];
        v.data = [0., 0., 1., 0.54];
    }
}
fn bubbles(i: usize) -> (Vec3, f32, f32) {
    let mut rng = Rng::new(90063 + 79083 * i as u32);
    let r = rng.range(0.012, 0.036);
    let center = LIQUID + ry(i as f32 * 2.4) * Z * rng.range(0.028, 0.173);
    (center, r, rng.unit())
}

pub(super) fn pose(t: f32, action: f32, out: &mut Vec<Mat4>) {
    for i in 0..N {
        let (base, r, offset) = bubbles(i);
        let intensity = 1. - action;
        let u = (offset + t * (0.321 + r * 7.14)).rem_euclid(1.);
        let grow = (u * PI).sin().max(0.).powf(0.46);
        let flight = if i % 4 == 1 { 0.207 } else { 0.021 };
        let start = base - Y * 0.024;
        let p = start + Y * (u * (flight + 0.027) + r * 0.142) + X * (0.017 * (TAU * u).sin());
        let scale = (grow * intensity).max(0.001);
        let target = p.lerp(base - Y * 0.048, action);
        out.push(Mat4::from_scale_rotation_translation(
            Vec3::splat(scale),
            Quat::IDENTITY,
            target - base * scale,
        ));
    }
}
pub(super) fn make(b: &mut Bench) {
    vessel(b);
    spoon(b);
    let surface = b.m.vertices.len();
    b.surface(
        [56, 32],
        vec2(1.38, 0.227),
        Y,
        |u, v| {
            let a = u * TAU;
            let r = v * 0.226;
            LIQUID + vec3(a.cos() * r, 0.004 * v.powi(6), a.sin() * r)
        },
        |_, _| BREW,
    );
    for v in &mut b.m.vertices[surface..] {
        v.data[1] = 1.;
    }
    for i in 0..N {
        let (p, r, _) = bubbles(i);
        b.joint(i, |b| b.ball(p, Vec3::splat(r), BREW.tint(1.19), 12));
    }
    for (x, z, seed, h, r) in [
        (-0.074, -0.023, 1.427, 0.32, 0.057),
        (0.046, 0.053, 4.15, 0.221, 0.043),
        (0.103, -0.098, 5.26, 0.271, 0.046),
        (-0.116, -0.097, 2.87, 0.191, 0.033),
    ] {
        vapour(b, LIQUID + vec3(x, -0.014, z), seed, h, r);
    }
}
