//! A rosette of sensitive leaves on arching, winged petioles. The two
//! halves close along each midrib with staggered marginal cilia.
use super::*;
const GREEN: Finish = Finish(0x78ad25, Mat::Leaf);
const LIME: Finish = Finish(0xc1d83c, Mat::Blade);
const INNER: Finish = Finish(0xce312c, Mat::Leaf);
fn pair(b: &mut Bench, r: f32, opening: f32) {
    b.rod(-X * r, X * r, r * 0.046, STEM, 9);
    for side in [-1., 1.] {
        let shape = |u: f32, v: f32| {
            let x = 2. * u - 1.;
            let q = (1. - x * x).max(0.).sqrt();
            let lift = -0.174 * q * 4. * v * (1. - v) - 0.031 * (1. - v);
            let wing = vec3(x, lift, 0.879 * q * v * side);
            rx(-side * opening) * wing * r
        };
        b.hinge(O, X, -side * (1.524 - opening), |b| {
            let normal = rx(-side * opening) * Y;
            b.surface([27, 13], Vec2::ONE, normal, shape, |u, v| {
                let edge = (2. * u - 1.).abs().powf(7.14).max(v);
                let blush = INNER.mix(0xef6453, smooth(0.28, 0.87, edge));
                blush.mix(0xb9d73c, smooth(0.73, 0.91, edge))
            });
            b.surface(
                [27, 13],
                Vec2::ONE,
                -normal,
                |u, v| shape(u, v) - normal * r * 0.052,
                |u, v| GREEN.mix(0xcfe353, 0.58 * v + 0.106 * (TAU * u * 10.).sin()),
            );
            let line = (0..=48)
                .map(|i| shape(i as f32 / 48., 1.) - normal * r * 0.029)
                .collect::<Vec<_>>();
            b.tube(&line, r * 0.044, LIME, 7);
            for j in 0..19 {
                let u = (j as f32 + 0.8 + 0.25 * side) / 19.65;
                let a = shape(u, 1.);
                let outward = (a - X * 0.13 * r * (2. * u - 1.)).normalize();
                let d = (outward + 0.49 * normal).normalize();
                let mid = a + d * r * 0.161;
                let end = mid + (outward * 0.141 + normal * 0.126) * r;
                b.rod(a, mid, r * 0.0271, LIME, 6);
                b.turn(
                    mid,
                    (end - mid).normalize(),
                    &[(0.0271 * r, 0.), (0.002 * r, end.distance(mid))],
                    LIME,
                    6,
                );
            }
            for u in [0.289, 0.501, 0.717] {
                let p = shape(u, 0.423);
                b.rod(
                    p,
                    p + normal * r * 0.158,
                    r * 0.0109,
                    Finish(0x98242a, Mat::Blade),
                    6,
                );
            }
        });
    }
}
pub(super) fn make(b: &mut Bench) {
    planter(
        b,
        0.136,
        0.125,
        Finish(0xc56b3e, Mat::Plaster),
        Finish(0xed9650, Mat::Plaster),
    );
    let mut rng = Rng::new(84922);
    for i in 0..48 {
        let h = dir(i as f32 * 2.4) * rng.range(0.014, 0.081);
        b.ball(
            h + Y * 0.134,
            vec3(0.022, 0.017, 0.021),
            MOSS.tint(rng.range(0.544, 1.056)),
            9,
        );
    }
    for i in 0..9 {
        let a = i as f32 * 2.403;
        let radius = [
            0.139, 0.164, 0.126, 0.122, 0.136, 0.112, 0.091, 0.048, 0.026,
        ][i];
        let h = [0.103, 0.062, 0.106, 0.156, 0.181, 0.183, 0.26, 0.208, 0.287][i];
        let r = [
            0.041, 0.038, 0.035, 0.047, 0.043, 0.055, 0.047, 0.039, 0.062,
        ][i];
        let d = dir(a);
        let p = vec3(0., 0.143, 0.) + d * 0.017;
        let tip = p + d * radius + Y * h;
        let m = p + d * radius * 0.34 + Y * h * 0.864;
        let at = |v: f32| p.lerp(m, v).lerp(m.lerp(tip, v), v);
        b.tube(&curve(p, m, tip), 0.0041, STEM, 7);
        b.surface(
            [4, 18],
            Vec2::ONE,
            Y,
            |u, v| {
                let s = u * 2. - 1.;
                let w = (0.003 + 0.025 * (PI * v).sin().max(0.).powf(0.571)) * (1.14 - v * 0.72);
                at(v) + d.cross(Y) * s * w + Y * s.abs() * 0.29 * w
            },
            |_, v| GREEN.mix(0x3e8133, 1. - v),
        );
        b.at(
            tip,
            ry(-a + 1.151) * rx(0.307 + 0.264 * (i as f32).sin()) * rz(0.291 * (3.241 * a).sin()),
            |b| pair(b, r, 0.31 + 0.239 * (i as f32 * 2.1).cos().abs()),
        );
    }
}
