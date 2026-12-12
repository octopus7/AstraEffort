//! An autumn maple in a rectangular exhibition pot. The supported
//! branches carry distinct pads of palmate leaves in a windswept crown.
use super::*;
fn pot(b: &mut Bench) {
    let c = Finish(0x233d48, Mat::Enamel);
    for s in [-1., 1.] {
        for q in [-1., 1.] {
            b.block(
                vec3(0.191 * s, 0.017, q * 0.103),
                vec3(0.058, 0.034, 0.049),
                0.011,
                c,
            );
        }
    }
    b.block(Y * 0.065, vec3(0.484, 0.093, 0.283), 0.029, c);
    b.block(Y * 0.105, vec3(0.521, 0.026, 0.317), 0.011, c);
    b.block(Y * 0.115, vec3(0.466, 0.019, 0.278), 0.009, EARTH);
    b.block(Y * 0.043, vec3(0.48, 0.006, 0.281), 0.003, BRASS);
    b.block(
        vec3(0., 0.072, 0.142),
        vec3(0.103, 0.036, 0.006),
        0.003,
        AGED,
    );
    b.label(vec3(0., 0.072, 0.145), "ACER", 0.016, CHINA);
    let mut rng = Rng::new(67026);
    for i in 0..9 {
        let p = vec3(rng.range(-0.169, 0.169), 0.119, rng.range(-0.07, 0.07));
        b.m.rock(
            p,
            vec3(0.051, 0.066, 0.045) * rng.range(0.534, 1.34),
            ry(i as f32),
            i as f32,
            rgb(0x6d675a),
            Mat::Stone,
        );
    }
    for _ in 0..81 {
        let p = vec3(rng.range(-0.198, 0.198), 0.12, rng.range(-0.105, 0.105));
        b.ball(
            p,
            vec3(0.035, 0.024, 0.032) * rng.range(0.564, 1.353),
            MOSS.tint(rng.range(0.59, 1.166)),
            8,
        );
    }
}
/// Interpolate radius together with the centreline so branch collars
/// do not turn into a stack of rings. The cross section follows the curve.
fn limb(b: &mut Bench, control: &[Vec4]) {
    let count = control.len() - 1;
    let at = |v: f32| {
        let t = v * count as f32;
        let i = (t as usize).min(count - 1);
        let k = t - i as f32;
        let a = control[i];
        let d = control[i + 1];
        let l = (d - control[i.saturating_sub(1)]) * 0.5;
        let r = (control[(i + 2).min(count)] - a) * 0.5;
        a + k * (l + k * (3. * (d - a) - 2. * l - r + k * (2. * (a - d) + l + r)))
    };
    b.surface(
        [13, count * 6],
        vec2(0.196, 0.527),
        O,
        |u, v| {
            let p = at(v);
            let n = (at((v + 0.002).min(1.)) - at((v - 0.002).max(0.)))
                .xyz()
                .normalize();
            let right = n.cross(Z).normalize();
            let second = n.cross(right);
            let r = p.w * (1. + 0.078 * (TAU * u * 4. + 8.1 * v).sin());
            p.xyz() + r * (right * (TAU * u).cos() + second * (TAU * u).sin())
        },
        |_, _| BARK.tint(0.822),
    );
}
fn twig(b: &mut Bench, p: Vec3, q: Vec3, r: f32, end: f32) {
    let bark = BARK.tint(0.696);
    b.turn(p, q - p, &[(r, 0.), (end, p.distance(q))], bark, 9);
    b.ball(q, Vec3::splat(end), bark, 9);
}
fn maple(b: &mut Bench, p: Vec3, d: Vec3, r: f32, color: Finish) {
    let right = d.cross(Y).normalize();
    let n = right.cross(d).normalize();
    let tip = |t: f32, s: f32| {
        p + r * (s * (d * t.cos() + right * t.sin()) + n * (0.045 - 0.196 * s * s))
    };
    let hub = p + d * r * 0.144;
    for i in -3..=3 {
        let a = i as f32 * 0.661;
        let width = 0.944 - 0.058 * (i * i) as f32;
        let left = tip(a - 0.337, 0.291);
        let right = tip(a + 0.337, 0.291);
        let end = tip(a, width);
        let paint = |v: Vec3, uv: Vec2, t: f32| color.tint(t).vertex(v, n, uv);
        let root = paint(hub, vec2(0.5, 0.), 0.754);
        let apex = paint(end, vec2(0.5, 1.), 1.051);
        b.m.tri(root, apex, paint(left, vec2(0., 0.32), 0.912));
        b.m.tri(root, paint(right, vec2(1., 0.32), 0.953), apex);
    }
}
fn crown(b: &mut Bench, p: Vec3, size: f32, rng: &mut Rng) {
    for i in 0..22 {
        let u = (i as f32 / 22.).sqrt();
        let toward = dir(i as f32 * 2.399);
        let branch = p + size * (toward * u + Y * (0.28 - 0.156 * u));
        twig(b, p, branch, 0.004, 0.00191);
        for _ in 0..11 {
            let d = dir(rng.unit() * TAU);
            let stem = branch + d * size * rng.range(0.08, 0.281) + Y * rng.range(0., 0.031);
            b.rod(branch, stem, 0.00088, STEM, 4);
            let x = (d - Y * rng.range(-0.38, 0.707)).normalize();
            let tint = rng.unit() * 0.574 + 0.24 * (1. - u);
            let c = Finish(0xad1923, Mat::Flower)
                .mix(0xff4f1a, tint * 1.19)
                .mix(0xffb52c, tint.powi(5));
            maple(b, stem, x, rng.range(0.02, 0.045), c);
        }
    }
}
pub(super) fn make(b: &mut Bench) {
    pot(b);
    let start = b.m.vertices.len();
    let mut rng = Rng::new(24377);
    let trunk = [
        (-0.09, 0.121, 0.047),
        (-0.044, 0.174, 0.039),
        (-0.018, 0.224, 0.034),
        (-0.089, 0.306, 0.028),
        (-0.071, 0.343, 0.026),
        (0.065, 0.41, 0.019),
        (0.11, 0.484, 0.014),
        (0.077, 0.523, 0.011),
        (0.156, 0.601, 0.0058),
    ];
    for i in 0..9 {
        let d = dir(i as f32 * TAU / 9.);
        twig(
            b,
            vec3(-0.059, 0.151, 0.),
            vec3(-0.067, 0.122, 0.) + d * 0.111,
            0.019,
            0.009,
        );
    }
    limb(b, &trunk.map(|(x, y, r)| vec4(x, y, 0., r)));
    for (i, x, h, z, r) in [
        (3, -0.223, 0.358, 0.017, 0.13),
        (4, 0.103, 0.324, 0.11, 0.11),
        (5, 0.297, 0.387, -0.009, 0.132),
        (5, -0.037, 0.477, -0.141, 0.123),
        (6, -0.058, 0.536, 0.069, 0.107),
        (7, 0.244, 0.509, 0.055, 0.113),
        (8, 0.152, 0.623, 0., 0.135),
    ] {
        let from = vec3(trunk[i].0, trunk[i].1, 0.);
        let end = vec3(x, h, z);
        let mid = from.lerp(end, 0.62) + vec3(0.021, -0.041, 0.021);
        limb(
            b,
            &[from.extend(0.015), mid.extend(0.0091), end.extend(0.0042)],
        );
        crown(b, end, r, &mut rng);
    }
    windy(b, start, 0.691, 0.048, 3.);
}
