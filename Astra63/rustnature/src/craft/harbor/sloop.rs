//! Gaff-less coastal sloop. The mainsail and boom share a gooseneck,
//! while the headsail stays attached to its own forestay.
use super::*;
const BLUE: Finish = Finish(0x204262, Mat::Wood);
const IVORY_PAINT: Finish = Finish(0xf6e2b9, Mat::Wood);
const BOTTOM: Finish = Finish(0x973220, Mat::Wood);
const COPPER: Finish = Finish(0xb76634, Mat::Brass);
const FENDER: Finish = Finish(0x282b38, Mat::Enamel);
const LINE: Finish = Finish(0x5a4136, Mat::Rope);
const MAIN: Finish = Finish(0xffedca, Mat::Sail);
const JIB: Finish = Finish(0x38a59d, Mat::Sail);
const MAST: Vec3 = vec3(0., 0., 0.219);
const SPRIT: Vec3 = vec3(0., 1.756, 3.776);
const TOP: Vec3 = vec3(0., 7.168, 0.219);

fn skin(t: f32, h: f32, s: f32) -> Vec3 {
    let rocker = 0.487 * t.powi(4) + 0.327 * (1. - t).powi(4);
    let breadth = 1.296 * (1. - ((t - 0.403) / 0.597).powi(2)) + 0.034;
    let x = breadth * (0.079 + 0.93 * (0.5 * PI * h).sin());
    let y = 0.102 + rocker + 1.204 * h;
    let z = (2. * t - 1.) * (2.967 + 0.283 * h);
    vec3(s * x, y, z)
}
fn hull(b: &mut Bench) {
    let bands = [
        (0., 0.345, BOTTOM),
        (0.345, 0.398, IVORY_PAINT),
        (0.398, 0.853, BLUE),
        (0.853, 0.879, COPPER),
        (0.879, 0.946, BLUE),
        (0.946, 1., IVORY_PAINT),
    ];
    for s in [-1., 1.] {
        for (a, d, c) in bands {
            let n = if d - a < 0.08 { 1 } else { 8 };
            b.surface(
                [48, n],
                vec2(6.912, (d - a) * 1.72),
                s * X,
                |u, v| skin(u, a + (d - a) * v, s),
                |_, _| c,
            );
        }
        let rail = (0..=48)
            .map(|i| skin(i as f32 / 48., 1., s))
            .collect::<Vec<_>>();
        b.band(&rail, Y, 0.11, 0.148, WALNUT);
        b.tube(
            &rail.iter().map(|p| *p + Y * 0.051).collect::<Vec<_>>(),
            0.039,
            OAK,
            9,
        );
        for t in [0.16, 0.273, 0.389, 0.511, 0.63, 0.748] {
            let p = skin(t, 0.671, s);
            let dir = (skin(t + 0.002, 0.671, s) - p).normalize();
            let up = (skin(t, 0.673, s) - p).normalize();
            let n = up.cross(dir).normalize() * s;
            b.disc(p, n, 0.129, 0.082, COPPER);
            b.disc(p + n * 0.046, n, 0.098, 0.029, FENDER);
            b.ring(p + n * 0.056, n, 0.107, 0.014, BRASS);
        }
        // Short bulwarks and a continuous capped rail at each end.
        for (a, d) in [(0.011, 0.207), (0.77, 0.989)] {
            let mut line = vec![];
            for i in 0..=4 {
                let p = skin(a + (d - a) * i as f32 / 4., 1., s);
                let end = p + Y * 0.357;
                b.rod(p, end, 0.018, IRON, 8);
                b.disc(p + Y * 0.071, Y, 0.038, 0.093, COPPER);
                line.push(end);
            }
            b.tube(&line, 0.029, WALNUT, 8);
        }
    }
    for t in [0., 1.] {
        for (a, d, c) in bands {
            b.surface(
                [2, 5],
                vec2(1.54, (d - a) * 1.61),
                Z * (2. * t - 1.),
                |u, v| skin(t, a + (d - a) * v, 2. * u - 1.),
                |_, _| c,
            );
        }
        b.rail(skin(t, 1., -1.), skin(t, 1., 1.), 0.114, 0.126, 0.019, OAK);
    }
    b.surface(
        [48, 2],
        vec2(6.4, 0.253),
        -Y,
        |u, v| skin(u, 0., 2. * v - 1.),
        |_, _| BOTTOM,
    );
    let keel = (0..=48)
        .map(|i| skin(i as f32 / 48., 0., 0.) - Y * 0.042)
        .collect::<Vec<_>>();
    b.band(&keel, X, 0.187, 0.137, WALNUT);
    let stem = (0..=16)
        .map(|i| skin(1., i as f32 / 16., 0.) + Z * 0.023)
        .collect::<Vec<_>>();
    b.band(&stem, X, 0.133, 0.132, OAK);
    b.surface(
        [48, 12],
        vec2(6.71, 2.5),
        Y,
        |u, v| skin(u, 1., 2. * v - 1.),
        |_, _| OAK,
    );
    b.rail(
        vec3(0., 1.327, 1.967),
        SPRIT + Z * 0.194 + Y * 0.038,
        0.129,
        0.14,
        0.015,
        WALNUT,
    );
    b.ring(SPRIT, Z, 0.117, 0.025, BRASS);
    b.rod(SPRIT, skin(1., 0.248, 0.), 0.021, LINE, 8);
    b.at(vec3(0., 0.972, -3.289), ry(FRAC_PI_2), |b| {
        let rudder = [
            (-0.103, -0.617),
            (0.093, -0.617),
            (0.477, -0.57),
            (0.5, -0.438),
            (0.113, 0.172),
            (0.017, 0.763),
            (-0.107, 0.763),
        ]
        .map(|(x, y)| vec2(x, y));
        b.plate(O, &rudder, 0.103, 0.021, BOTTOM.tint(0.79));
    });
    for h in [0.881, 1.32] {
        b.block(vec3(0., h, -3.165), vec3(0.193, 0.083, 0.532), 0.022, IRON);
    }
}
fn cabin(b: &mut Bench) {
    b.block(
        vec3(0., 1.677, -0.863),
        vec3(1.577, 0.659, 1.867),
        0.093,
        IVORY_PAINT,
    );
    b.block(
        vec3(0., 2.029, -0.863),
        vec3(1.783, 0.153, 2.),
        0.062,
        WALNUT,
    );
    b.block(
        vec3(0., 2.117, -0.824),
        vec3(1.572, 0.061, 1.779),
        0.026,
        OAK,
    );
    b.block(
        vec3(0., 2.172, -1.213),
        vec3(0.823, 0.081, 0.662),
        0.037,
        BLUE,
    );
    for s in [-1., 1.] {
        for z in [-1.395, -0.912, -0.429] {
            let p = vec3(0.796 * s, 1.742, z);
            b.block(p, vec3(0.061, 0.347, 0.429), 0.027, WALNUT);
            b.block(
                p + X * s * 0.037,
                vec3(0.024, 0.26, 0.344),
                0.011,
                Finish(0x23616b, Mat::Glass),
            );
        }
        b.block(
            vec3(s * 0.21, 1.692, -1.805),
            vec3(0.397, 0.609, 0.083),
            0.029,
            OAK,
        );
        b.pin(vec3(s * 0.096, 1.711, -1.851), -Z, 0.046, BRASS);
        b.block(
            vec3(s * 0.512, 1.57, -2.373),
            vec3(0.397, 0.386, 0.951),
            0.039,
            WALNUT,
        );
        b.block(
            vec3(s * 0.512, 1.781, -2.373),
            vec3(0.416, 0.061, 0.999),
            0.023,
            OAK,
        );
    }
    b.disc(vec3(0., 1.47, 1.527), Y, 0.317, 0.239, WALNUT);
    b.disc(vec3(0., 1.589, 1.527), Y, 0.277, 0.046, BLUE);
    b.ring(vec3(0., 1.614, 1.527), Y, 0.241, 0.016, BRASS);
}

fn canvas(b: &mut Bench, foot: Vec3, end: Vec3, peak: Vec3, finish: Finish) {
    let first = b.m.vertices.len();
    b.surface(
        [36, 32],
        Vec2::ONE,
        X,
        |u, v| foot.lerp(end, u).lerp(peak, v),
        |_, _| finish,
    );
    // Barycentric panel coordinates. All three luff, leech and foot lines
    // have exactly zero billow and remain attached to their fittings.
    for v in &mut b.m.vertices[first..] {
        v.uv[0] *= 1. - v.uv[1];
        v.n = X.to_array();
    }
    for (a, d) in [(foot, end), (end, peak), (peak, foot)] {
        b.rod(a, d, 0.018, THREAD, 7);
        b.ball(a, Vec3::splat(0.052), COPPER, 12);
    }
}
fn mainsail(b: &mut Bench) {
    let foot = vec3(0., 2.71, 0.062);
    let end = vec3(0., 2.822, -3.024);
    let peak = vec3(0., 7.031, 0.062);
    b.rod(
        MAST + Y * 2.587,
        end + vec3(0., -0.112, -0.081),
        0.069,
        OAK,
        14,
    );
    for i in 0..=8 {
        let t = i as f32 / 8.;
        let lower = foot.lerp(end, t);
        b.rod(lower, lower - Y * 0.132, 0.021, LINE, 6);
        let mast = foot.lerp(peak, t);
        b.rod(mast, mast + Z * 0.144, 0.021, BRASS, 7);
    }
    canvas(b, foot, end, peak, MAIN);
}
fn rig(b: &mut Bench) {
    let head = MAST + Y * 7.852;
    b.rod(MAST + Y * 1.28, head, 0.073, WALNUT, 16);
    for h in [1.386, 2.56, 4.743, 6.57, 7.134, 7.834] {
        b.disc(MAST + Y * h, Y, 0.103, 0.088, BRASS);
    }
    b.pin(head + Y * 0.027, Y, 0.131, LIGHT);
    for s in [-1., 1.] {
        let p = skin(0.53, 1., s);
        let end = MAST + vec3(s * 0.72, 4.743, 0.);
        b.rod(p, end, 0.015, LINE, 6);
        b.rod(p, p.lerp(end, 0.089), 0.041, COPPER, 8);
        b.rod(end, TOP, 0.016, LINE, 6);
        b.rod(end, MAST + Y * 4.743, 0.044, OAK, 8);
        b.ball(end, Vec3::splat(0.06), BRASS, 10);
    }
    b.rod(SPRIT, MAST + Y * 6.576, 0.022, LINE, 6);
    let base = vec3(0., 2.283, 0.617);
    let top = vec3(0., 6.481, 0.313);
    canvas(b, base, SPRIT, top, JIB);
    for s in [-1., 1.] {
        b.rod(base, skin(0.548, 1., s), 0.014, LINE, 6);
    }
    let first = b.m.vertices.len();
    b.surface(
        [24, 6],
        Vec2::ONE,
        X,
        |u, v| {
            head + vec3(
                0.,
                -0.081 - 0.179 * u - 0.464 * v * (1. - u),
                -0.044 - 1.398 * u,
            )
        },
        |_, _| Finish(0xd03920, Mat::Cloth),
    );
    for v in &mut b.m.vertices[first..] {
        v.motion = [-11., v.uv[0], v.uv[1], 1.];
    }
    b.hinge(MAST, Y, 0.763, |b| {
        b.at(MAST, ry(-0.462), |b| b.at(-MAST, Quat::IDENTITY, mainsail))
    });
}
pub(super) fn make(b: &mut Bench) {
    hull(b);
    cabin(b);
    rig(b);
}
