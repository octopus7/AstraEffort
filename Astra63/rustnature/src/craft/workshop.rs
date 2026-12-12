//! Alchemical instruments and animated curiosities for a game workshop.
use super::*;
mod balance;
mod crystal;
mod gramophone;
mod hourglass;
mod kettle;
mod orrery;
mod potion;
mod scope;

pub fn models() -> Vec<Model> {
    vec![
        Bench::exhibit("Tide elixir", 0.469, 0.254, potion::make)
            .interactive(["Drain flask", "Refill flask"])
            .lit(potion::C, potion::R, vec3(0.08, 0.77, 0.54), 0.31),
        Bench::exhibit("Prism cluster", 0.287, 0.26, crystal::make)
            .interactive(["Dim core", "Charge core"])
            .lit(Y * 0.169, 0.18, vec3(0.38, 0.193, 0.846), 0.71),
        Bench::exhibit("Hourglass", 0.49, 0.281, hourglass::make)
            .animated(hourglass::pose, hourglass::sweep()),
        Bench::exhibit("Telescope", -1.044, 0.193, scope::make)
            .interactive(["Tilt up", "Tilt down"]),
        Bench::exhibit("Bubbling cauldron", 0.507, 0.472, kettle::make)
            .interactive(["Cool brew", "Heat brew"])
            .animated(kettle::pose, vec![])
            .lit(kettle::LIQUID, 0.23, vec3(0.052, 1.47, 0.734), 0.652),
        Bench::exhibit("Merchant scales", 0.397, 0.308, balance::make)
            .interactive(["Shift poise", "Slide back"])
            .animated(balance::pose, balance::sweep()),
        Bench::exhibit("Gramophone", 0.334, 0.26, gramophone::make)
            .interactive(["Lift stylus", "Lower stylus"])
            .animated(gramophone::pose, vec![]),
        Bench::exhibit("Clockwork orrery", 0.247, 0.44, orrery::make)
            .interactive(["Dim sun", "Light sun"])
            .animated(orrery::pose, orrery::sweep())
            .lit(orrery::SUN, 0.209, vec3(1.36, 0.56, 0.117), 0.11),
    ]
}
