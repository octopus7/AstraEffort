//! A wheel-thrown cup of coffee with two foam designs.
use super::*;
fn spoon(b: &mut Bench) {
    let metal = Finish(0xe1aa63, Mat::Brass);
    let bowl = |u: f32, t: f32| {
        let a = TAU * u;
        let z = a.sin();
        vec3(
            a.cos() * 0.0117 * t * (1. + 0.179 * z),
            0.0051 * t * t,
            z * 0.0182 * t,
        )
    };
    let thickness = Y * 0.00081;
    for sign in [-1., 1.] {
        let start = b.m.vertices.len();
        b.surface(
            [54, 13],
            vec2(0.097, 0.018),
            Y * sign,
            |u, t| bowl(u, t) - if sign < 0. { thickness } else { O },
            |_, _| metal,
        );
        for v in &mut b.m.vertices[start..] {
            if v.uv[1] == 0. {
                v.n = (Y * sign).to_array();
            }
        }
    }
    let edge: Vec<_> = (0..=54)
        .map(|i| bowl(i as f32 / 54., 1.) - thickness * 0.5)
        .collect();
    b.tube(&edge, 0.00047, metal, 6);
    let path: Vec<_> = (0..=24)
        .map(|i| {
            let a = i as f32 / 24.;
            vec3(
                0.,
                0.0039 + 0.0062 * a + 0.0017 * (a * 5.).sin(),
                -0.017 - 0.09 * a,
            )
        })
        .collect();
    b.band(&path, X, 0.0051, 0.00167, metal);
    b.ball(path[24], vec3(0.0052, 0.0017, 0.012), metal, 20);
    b.pin(path[24] + Y * 0.00107, Y, 0.0022, AGED);
}
fn mug(b: &mut Bench) {
    let r = 0.0538;
    let h = 0.064;
    b.turn(
        O,
        Y,
        &[
            (0., 0.0026),
            (0.018, 0.0026),
            (0.019, 0.),
            (0.023, 0.),
            (0.025, 0.001),
            (0.025, 0.005),
            (0.024, 0.009),
        ],
        CELADON,
        72,
    );
    b.surface(
        [88, 32],
        vec2(0.329, 0.065),
        O,
        |u, t| {
            let s = t * FRAC_PI_2;
            let radius = 0.022 + (r - 0.022) * s.sin().powf(0.941);
            radial(-TAU * u) * radius + Y * (0.004 + t * (h - 0.004))
        },
        |_, t| CELADON.tint(0.796 + 0.312 * t),
    );
    b.ring(Y * 0.054, Y, r - 0.001, 0.00069, LIGHT);
    b.ring(Y * 0.057, Y, r - 0.00037, 0.00041, LIGHT);
    b.turn(
        Y * h,
        Y,
        &[
            (r, 0.),
            (r - 0.00034, 0.00123),
            (r - 0.00196, 0.00231),
            (0.0504, 0.00221),
            (0.0494, 0.0007),
            (0.0486, -0.006),
            (0.045, -0.021),
            (0.033, -0.044),
            (0., -0.053),
        ],
        PORCELAIN,
        88,
    );
    b.ring(Y * (h + 0.00211), Y, 0.0519, 0.00051, LIGHT);
    let handle: Vec<_> = (0..=42)
        .map(|i| {
            let t = i as f32 / 42.;
            let a = vec3(0.051, 0.053, 0.);
            let b = vec3(0.096, 0.069, 0.);
            let c = vec3(0.078, 0.019, 0.);
            let d = vec3(0.037, 0.017, 0.);
            let s = 1. - t;
            a * s * s * s + b * 3. * s * s * t + c * 3. * s * t * t + d * t * t * t
        })
        .collect();
    b.tube(&handle, 0.00471, CELADON, 16);
    for i in [1, 41] {
        b.ball(handle[i], vec3(0.0071, 0.0062, 0.0067), CELADON, 16);
    }

    let start = b.m.vertices.len();
    let surface = Y * (h - 0.0049);
    b.surface(
        [100, 15],
        Vec2::ONE,
        Y,
        |u, t| surface + radial(TAU * u) * (t * 0.0493) + Y * 0.00089 * t.powi(16),
        |_, _| CREMA,
    );
    for v in &mut b.m.vertices[start..] {
        let q = ry(-0.317) * Vec3::from(v.p) / 0.0493;
        v.uv = [q.x, -q.z];
        if v.uv == [0., 0.] {
            v.n = Y.to_array();
        }
    }
}

pub(super) fn make(b: &mut Bench) {
    let r = 0.089;
    plate(b, r, PORCELAIN);
    b.at(Y * (r * 0.067), Quat::IDENTITY, mug);
    b.at(vec3(-0.0285, 0.01015, 0.052), ry(-1.507) * rx(0.021), spoon);
    for (x, y, z, angle) in [
        (-0.061, 0.0112, -0.008, 1.47),
        (-0.064, 0.0124, 0.007, 0.212),
        (-0.056, 0.0106, 0.016, 0.627),
    ] {
        b.at(vec3(x, y, z), ry(angle), bean)
    }
}
