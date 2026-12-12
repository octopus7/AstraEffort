//! A rolled waffle cone and two scoops. The chocolate cap follows the
//! uneven surface of the upper scoop rather than a separate sphere.
use super::*;
const WAFER: Finish = Finish(0xda8331, Mat::Pastry);
const MINT: Finish = Finish(0x82dbc2, Mat::Gelato);
const BERRY: Finish = Finish(0xfda7a2, Mat::Gelato);
const FUDGE: Finish = Finish(0x631f13, Mat::Syrup);
const TOP: f32 = 0.128;
fn cone(b: &mut Bench) {
    let radius = |t: f32| 0.00247 + t * 0.0382;
    b.turn(
        O,
        Y,
        &[
            (0., 0.),
            (radius(0.), 0.),
            (radius(1.), TOP),
            (0.038, TOP),
            (0.029, TOP - 0.026),
            (0., TOP - 0.027),
        ],
        WAFER,
        72,
    );
    // Spiral ribs. Pitch contracts towards the tip to keep the slope close
    // to constant when the cone is viewed in profile.
    for sign in [-1., 1.] {
        for j in 0..18 {
            let start = TAU * j as f32 / 18.;
            b.surface(
                [5, 68],
                vec2(0.0027, 0.21),
                O,
                |u, t| {
                    let a = start + sign * 2.671 * (0.147 + t).ln();
                    let n = radial(a);
                    let tangent = Y.cross(n);
                    let w = 0.00024 + 0.00091 * t.sqrt();
                    let arc = u * PI;
                    Y * (TOP * t) + n * (radius(t) + w * arc.sin()) + tangent * w * arc.cos()
                },
                |u, t| WAFER.mix(0xffce71, 0.117 + 0.47 * (u * PI).sin() + 0.121 * t),
            );
        }
    }
    b.ring(Y * TOP, Y, radius(1.), 0.00161, WAFER.tint(1.159));
    b.ring(Y * 0.121, Y, radius(0.95), 0.00139, WAFER.tint(1.097));
}
fn scoop(b: &mut Bench, r: f32, c: Finish, top: bool) {
    let mut rng = Rng::new(if top { 2903 } else { 8409 });
    let point = |a: f32, t: f32| {
        let (h, w) = ((t - 0.5) * PI).sin_cos();
        let n = radial(a) * w.max(0.) + Y * h;
        let grit = 0.017 * (12. * n.x + 8. * n.z).cos() * (13. * n.y + 5. * n.z).sin();
        let edge = 0.119 * (-((t - 0.376) * 13.7).powi(2)).exp();
        let crimp = edge * (0.721 + 0.683 * (a * 14. + t * 6.).cos());
        let offset = 0.031 * (5. * n.z - 4.2 * n.x + 2.4 * n.y).sin();
        n * r * (1. + crimp + grit + offset)
    };
    b.surface(
        [112, 61],
        vec2(0.268, 0.143),
        O,
        |u, t| point(-TAU * u, t),
        |u, t| c.tint(0.969 + 0.029 * (u * 31. + t * 13.).sin() + 0.041 * t),
    );
    for i in 0..24 {
        let a = TAU * i as f32 / 24.;
        let center = point(a, rng.range(0.33, 0.39)) * 0.931;
        b.ball(
            center,
            vec3(0.0059, 0.0061, 0.0071) * rng.range(0.831, 1.396),
            c.tint(rng.range(0.913, 1.063)),
            10,
        );
    }
    if top {
        let rim = |a: f32| {
            let k = 0.5 + 0.5 * (a * 7. + 0.581 * (a * 3.).sin()).cos();
            0.704 - 0.217 * k.powi(4) - 0.026 * (a * 2.).cos() - 0.039 * (a * 11.).sin()
        };
        let cap = |a: f32, t: f32| {
            point(a, rim(a) + (1. - rim(a)) * t) * (1. + 0.049 * smooth(0., 0.106, t))
        };
        b.surface(
            [165, 24],
            vec2(0.24, 0.066),
            O,
            |u, t| cap(-TAU * u, t),
            |_, t| FUDGE.tint(0.891 + 0.149 * t),
        );
        for i in 0..69 {
            let a = i as f32 * 2.399;
            let p = cap(a, rng.range(0.164, 0.716));
            let tangent = around(p.normalize(), TAU * rng.unit());
            let tint = Finish(
                [0xffdee1, 0xfcf198, 0x8ce9dc, 0xff825d, 0xefe7fd][i % 5],
                Mat::Enamel,
            );
            b.rod(p - tangent * 0.0026, p + tangent * 0.0026, 0.00084, tint, 8)
        }
    } else {
        for i in 0..84 {
            let a = i as f32 * 2.399;
            let p = point(a, rng.range(0.369, 0.786));
            b.at(p * 0.988, ry(-a) * rx(a), |b| {
                b.block(O, vec3(0.0038, 0.0056, 0.00261), 0.00071, CHOCOLATE)
            });
        }
    }
}
fn cherry(b: &mut Bench) {
    b.ball(
        O,
        vec3(0.0138, 0.012, 0.0137),
        Finish(0xf01a2e, Mat::Enamel),
        36,
    );
    let arc: Vec<_> = (0..=18)
        .map(|i| {
            let t = i as f32 / 18.;
            vec3(0.024 * t * t - 0.0061 * t, 0.009 + 0.034 * t, 0.0093 * t)
        })
        .collect();
    b.tube(&arc, 0.00102, Finish(0x6f7917, Mat::Blade), 7)
}
pub(super) fn make(b: &mut Bench) {
    cone(b);
    b.at(Y * 0.147, Quat::IDENTITY, |b| scoop(b, 0.0461, MINT, false));
    b.at(vec3(-0.006, 0.207, 0.002), ry(0.652), |b| {
        scoop(b, 0.0432, BERRY, true)
    });
    b.at(vec3(-0.008, 0.259, 0.003), rz(-0.317), cherry)
}
