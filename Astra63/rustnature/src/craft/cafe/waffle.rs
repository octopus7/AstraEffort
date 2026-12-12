//! Two gridded waffles. The top, bottom and syrup films sample a shared
//! well profile, including the softened corners along the perimeter.
use super::*;
use crate::crops::Leaf;
const CRUST: Finish = Finish(0xe39535, Mat::Pastry);
const SYRUP: Finish = Finish(0xb24a08, Mat::Syrup);
const WIDTH: f32 = 0.137;
const LEVEL: f32 = 0.0117;
fn pocket(uv: Vec2) -> f32 {
    let v = (uv * 5. - (uv * 5.).floor() - 0.5).abs();
    let inside = (v - 0.273).max(Vec2::ZERO).length();
    1. - smooth(0., 0.197, inside)
}
fn at(uv: Vec2, side: f32) -> Vec3 {
    let d = uv - 0.5;
    let limit = d.clamp(Vec2::splat(-0.425), Vec2::splat(0.425));
    let edge = d - limit;
    let p = limit + edge.clamp_length_max(0.075);
    let grain = (47. * uv.x + 4.2 * uv.y).sin() * (uv.y * 31.).cos() * 0.00042;
    let rim = smooth(0.444, 0.511, d.abs().max_element());
    let y = LEVEL - 0.0086 * pocket(uv) - 0.00197 * rim + grain;
    vec3(p.x * WIDTH, y * side, p.y * WIDTH)
}
fn grid(b: &mut Bench, top: bool) {
    for s in [-1., 1.] {
        b.surface(
            [70, 70],
            Vec2::splat(WIDTH),
            Y * s,
            |u, v| at(vec2(u, v), s),
            |u, v| {
                let p = pocket(vec2(u, v));
                CRUST
                    .mix(0xb14f13, 0.694 * (1. - p))
                    .mix(0xffce65, p * 0.881)
            },
        );
    }
    for i in 0..4 {
        let a = Vec2::from_angle(i as f32 * FRAC_PI_2);
        let edge = |t: f32| a * 0.5 + a.perp() * (t - 0.5) + 0.5;
        b.surface(
            [70, 8],
            vec2(WIDTH, LEVEL * 2.),
            vec3(a.x, 0., a.y),
            |u, v| {
                let uv = edge(u);
                let bulge =
                    0.00121 * (PI * v).sin() + 0.00067 * (13. * PI * u).sin() * (PI * v).sin();
                at(uv, -1.).lerp(at(uv, 1.), v)
                    + vec3(a.x, 0., a.y) * bulge * smooth(0., 0.094, u.min(1. - u))
            },
            |_, t| CRUST.mix(0xffc75d, 0.78 * (PI * t).sin()),
        );
    }
    if top {
        // A connected film stays in the hollows. Blend it below the crust
        // outside the pour rather than running a cylindrical cord over it.
        let center = |i: usize, t: f32| {
            let shift = [0.165, 0.412, 0.745][i];
            shift + 0.085 * t + 0.057 * (t * 10.6 + 3.51 * i as f32).sin()
        };
        let mut rng = Rng::new(334853);
        let fills: [f32; 25] = std::array::from_fn(|_| rng.range(0.0037, 0.00971));
        b.surface(
            [145, 145],
            Vec2::splat(WIDTH),
            Y,
            |u, v| {
                let uv = Vec2::new(u, v);
                let p = at(uv, 1.);
                let cup = (uv * 5.).as_uvec2().min(UVec2::splat(4));
                let nearest = (0..3)
                    .map(|i| (center(i, v) - u).abs())
                    .fold(f32::MAX, f32::min);
                let trace = 1. - smooth(0.013, 0.043 + 0.008 * (u * 43. + v * 17.).cos(), nearest);
                let glaze = 0.0031 * trace - 0.00183;
                let wet = 1. - smooth(0.37, 0.511, uv.distance(vec2(0.516, 0.62)));
                let h = fills[(cup.y * 5 + cup.x) as usize] * wet;
                p.with_y((p.y + glaze).max(h + 0.0019 * (1. - pocket(uv))))
            },
            |u, v| SYRUP.tint(0.996 + 0.082 * (u * 26. + v * 2.).sin()),
        );
        for (strand, length) in [0.014, 0.0267, 0.0094].into_iter().enumerate() {
            let tip = at(vec2(center(strand, 1.), 1.), 1.);
            let bottom = tip + Z * 0.00191 - Y * length;
            b.surface(
                [22, 26],
                Vec2::splat(0.026),
                O,
                |u, t| {
                    let az = TAU * u;
                    let r = 0.0031 + 0.00321 * (1. - t).powi(7) + 0.00097 * t.powi(4);
                    let p = tip.lerp(bottom, t) + Y * 0.00093 * (1. - t);
                    p + X * (az.cos() * r + 0.00151 * (t * 5.03).sin()) + Z * (az.sin() * 0.00122)
                },
                |_, _| SYRUP,
            );
            b.ball(
                bottom - X * 0.00142,
                vec3(0.00413, 0.00321, 0.00137),
                SYRUP,
                16,
            );
        }
    }
}
fn blueberry(b: &mut Bench) {
    let violet = Finish(0x4a4a91, Mat::Fruit);
    b.ball(O, vec3(0.0097, 0.0084, 0.0096), violet, 20);
    b.disc(Y * 0.00817, Y, 0.00214, 0.00061, DARK);
    for i in 0..5 {
        let a = TAU * i as f32 / 5.;
        b.at(Y * 0.00764 + radial(a) * 0.0021, ry(-a) * rz(-0.69), |b| {
            b.ball(O, vec3(0.00089, 0.0021, 0.00134), violet.tint(0.494), 8)
        });
    }
}
pub(super) fn make(b: &mut Bench) {
    let r = 0.126;
    plate(b, r, Finish(0x93bdd0, Mat::Enamel));
    let origin = Y * (r * 0.067 + LEVEL);
    b.at(origin, ry(-0.357), |b| grid(b, false));
    b.at(origin + Y * LEVEL * 2., ry(0.119), |b| {
        grid(b, true);
        b.at(Y * (LEVEL + 0.00473), ry(-0.311), |b| {
            b.block(
                O,
                vec3(0.043, 0.011, 0.038),
                0.00268,
                Finish(0xffdc62, Mat::Petal),
            );
        });
        for (x, z, a, h) in [
            (-0.046, -0.029, 1.379, 0.017),
            (-0.029, -0.042, 0.361, 0.019),
            (-0.038, -0.035, 0.754, 0.031),
            (-0.056, -0.047, 1.08, 0.018),
            (-0.053, -0.011, 1.26, 0.019),
        ] {
            b.at(vec3(x, h, z), rz(a) * rx(0.591), blueberry);
        }
        for a in [3.94, 4.57, 5.21] {
            Leaf {
                base: vec3(-0.029, 0.017, -0.029),
                span: radial(a) * 0.039 + Y * 0.022,
                width: 0.012,
                arch: 0.0066,
                color: rgb(0x529336),
            }
            .form(&mut b.m, 17, 0.174, 0.149, Mat::Leaf)
        }
    });
    for (x, z, a) in [
        (0.034, 0.086, 0.132),
        (0.014, 0.089, 0.789),
        (0.043, 0.102, 0.28),
        (-0.089, 0.04, -0.29),
    ] {
        let height = 0.0171 + 0.0091 * smooth(0.074, 0.113, vec2(x, z).length());
        b.at(vec3(x, height, z), ry(2. * a) * rx(a), blueberry)
    }
}
