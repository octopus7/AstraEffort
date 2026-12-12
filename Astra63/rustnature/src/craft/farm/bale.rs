//! A spiral-wound straw bale. Stalks and loose fibres cross the softly
//! rounded edges and expose the coiled layers on both cut ends.
use super::*;
const HAY: Finish = Finish(0xe39b31, Mat::Straw);
const CORD: Finish = Finish(0x51756b, Mat::Rope);
const C: Vec3 = vec3(0., 0.613, 0.);
fn ray(a: f32) -> Vec3 {
    vec3(a.cos(), a.sin(), 0.)
}
fn straw(b: &mut Bench, p: Vec3, d: Vec3, across: Vec3, bend: Vec3, c: Finish) {
    let start = p - d;
    let tip = p + d;
    b.m.panel([
        c.vertex(start - across, bend.normalize(), vec2(0., 0.)),
        c.vertex(start + across, bend.normalize(), vec2(1., 0.)),
        c.vertex(p + across + bend, bend.normalize(), vec2(1., 0.5)),
        c.vertex(p - across + bend, bend.normalize(), vec2(0., 0.5)),
    ]);
    b.m.tri(
        c.vertex(p - across + bend, bend.normalize(), vec2(0., 0.5)),
        c.vertex(p + across + bend, bend.normalize(), vec2(1., 0.5)),
        c.vertex(tip, bend.normalize(), vec2(0.5, 1.)),
    );
}
pub(super) fn make(b: &mut Bench) {
    b.turn(
        C,
        Z,
        &[
            (0., -0.609),
            (0.527, -0.609),
            (0.578, -0.592),
            (0.611, -0.536),
            (0.613, 0.536),
            (0.578, 0.592),
            (0.527, 0.609),
            (0., 0.609),
        ],
        HAY,
        72,
    );
    let mut rng = Rng::new(88847);
    for s in [-1., 1.] {
        let coil = (0..=432)
            .map(|i| {
                let t = i as f32 / 432.;
                let r = 0.019 + 0.528 * t;
                C + ray(s * TAU * t * 7.41) * r + s * Z * (0.608 + 0.0027 * (41. * t).sin())
            })
            .collect::<Vec<_>>();
        b.tube(&coil, 0.0073, Finish(0xa96e22, Mat::Rope), 5);
        for _ in 0..1024 {
            let a = TAU * rng.unit();
            let d = ray(a);
            let w = rng.range(0.012, 0.083);
            let r = rng.range(0.046, 0.573);
            let p = C + d * r + Z * s * (0.611 - (r - 0.524).max(0.) * 0.236);
            let c = Finish(0xd89129, Mat::Blade).mix(0xffed80, rng.unit());
            straw(
                b,
                p,
                d.cross(Z) * w,
                d * 0.0036,
                Z * s * rng.range(0.001, 0.016),
                c,
            );
        }
        for i in 0..2 {
            b.ring(
                C + s * Z * (0.323 + 0.021 * i as f32),
                Z,
                0.619,
                0.0117,
                CORD,
            );
        }
        let knot = C + s * Z * 0.332 + Y * 0.619;
        b.ball(knot, vec3(0.042, 0.024, 0.024), CORD, 10);
        b.tube(
            &[
                knot,
                knot + vec3(0.071, 0.009, 0.047),
                knot + vec3(0.142, -0.011, 0.025),
            ],
            0.0086,
            CORD,
            7,
        );
    }
    for i in 0..2526 {
        let a = rng.unit() * TAU;
        let d = ray(a);
        let z = rng.range(-0.588, 0.588);
        let p = C + d * (0.612 - 0.43 * (z.abs() - 0.536).max(0.)) + Z * z;
        let c = Finish(0xad6820, Mat::Blade).mix(0xffed93, rng.unit());
        let tip = d.cross(Z) * rng.range(0.041, 0.147) + Z * rng.range(-0.029, 0.044);
        straw(
            b,
            p,
            tip,
            Z * rng.range(0.0023, 0.0086),
            d * rng.range(0.007, if i % 5 == 0 { 0.043 } else { 0.016 }),
            c,
        );
    }
    // Compress the bottom few centimetres under the weight of the roll.
    for v in &mut b.m.vertices {
        v.p[1] = v.p[1].max(0.044) - 0.044;
    }
}
