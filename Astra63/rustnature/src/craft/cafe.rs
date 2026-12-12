//! Café items, hand-shaped pastries and working equipment.
use super::*;
mod cake;
mod croissant;
mod espresso;
mod fizz;
mod gelato;
mod grinder;
mod latte;
mod waffle;

pub fn models() -> Vec<Model> {
    vec![
        Bench::exhibit("Rosetta latte", 0.309, 0.747, latte::make)
            .interactive(["Pour heart", "Pour leaves"]),
        Bench::exhibit("Butter croissant", 0.368, 0.568, croissant::make),
        Bench::exhibit("Lever espresso", 0.535, 0.274, espresso::make)
            .interactive(["Pull shot", "Reset cup"])
            .cycle(3.2)
            .animated(espresso::pose, espresso::sweep()),
        Bench::exhibit("Strawberry cake", 0.287, 0.462, cake::make),
        Bench::exhibit("Maple waffles", 0.435, 0.538, waffle::make),
        Bench::exhibit("Citrus fizz", 0.338, 0.269, fizz::make).animated(fizz::pose, vec![]),
        Bench::exhibit("Hand grinder", 0.426, 0.469, grinder::make)
            .interactive(["Grind beans", "Reset mill"])
            .cycle(2.91)
            .animated(grinder::pose, grinder::sweep()),
        Bench::exhibit("Double scoop", -0.227, 0.229, gelato::make),
    ]
}

const CELADON: Finish = Finish(0x257274, Mat::Enamel);
const PORCELAIN: Finish = Finish(0xfcead1, Mat::Enamel);
const CHOCOLATE: Finish = Finish(0x552921, Mat::Fruit);
const CREMA: Finish = Finish(0xcc813d, Mat::Latte);
fn radial(a: f32) -> Vec3 {
    vec3(a.cos(), 0., a.sin())
}
/// A turned foot, a shallow well and a gilt rim. The plate contacts y=0
/// and the central serving surface is 0.067 * radius high.
fn plate(b: &mut Bench, r: f32, colour: Finish) {
    let shape = [
        (0., 0.026),
        (0.421, 0.026),
        (0.458, 0.),
        (0.51, 0.),
        (0.539, 0.032),
        (0.663, 0.053),
        (0.805, 0.078),
        (0.934, 0.117),
        (0.986, 0.142),
        (1., 0.159),
        (0.994, 0.176),
        (0.974, 0.183),
        (0.947, 0.174),
        (0.872, 0.143),
        (0.714, 0.089),
        (0.571, 0.068),
        (0.439, 0.067),
        (0., 0.067),
    ];
    b.turn(O, Y, &shape.map(|(x, y)| (x * r, y * r)), colour, 88);
    b.ring(Y * 0.181 * r, Y, 0.973 * r, 0.0067 * r, LIGHT);
    b.ring(Y * 0.138 * r, Y, 0.847 * r, 0.0051 * r, BRASS);
}

fn bean(b: &mut Bench) {
    // A tilted seam rolls across both halves and tapers out at each end.
    for s in [-1., 1.] {
        b.surface(
            [12, 11],
            Vec2::ONE,
            O,
            |u, t| {
                let a = TAU * u;
                let (v, width) = ((t - 0.5) * PI).sin_cos();
                let d = vec3(0.00213 * a.cos(), 0.00317 * a.sin(), 0.);
                let center = 0.00191 * s + 0.000627 * (v * 3.09).sin();
                vec3(0., 0., 0.0059 * v) + width * (d + X * center - Y * s * 0.000236)
            },
            |u, t| CHOCOLATE.tint(0.842 + 0.253 * t - 0.126 * (u * TAU).cos() * s),
        );
    }
}
