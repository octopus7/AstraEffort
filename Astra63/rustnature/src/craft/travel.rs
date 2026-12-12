//! Useful objects carried on or encountered during a journey.
use super::*;
mod bag;
mod cart;
mod chest;
mod compass;
mod journal;
mod lamp;
mod post;
mod tent;

pub fn models() -> Vec<Model> {
    vec![
        Bench::exhibit("Treasure chest", 0.54, 0.38, chest::make)
            .interactive(["Open lid", "Close lid"]),
        Bench::exhibit("Handcart", -0.86, 0.44, cart::make)
            .interactive(["Drop gate", "Raise gate"]),
        Bench::exhibit("Trail pack", 0.46, 0.246, bag::make),
        Bench::exhibit("Ridge tent", 0.58, 0.28, tent::make),
        Bench::exhibit("Trail marker", 0.128, 0.147, post::make),
        Bench::exhibit("Pocket compass", 0.386, 0.702, compass::make)
            .interactive(["Close case", "Open case"]),
        Bench::exhibit("Storm lantern", 0.402, 0.194, lamp::make)
            .interactive(["Extinguish", "Light lamp"])
            .lit(lamp::CENTER, 0.077, vec3(1.95, 0.79, 0.173), 1.),
        Bench::exhibit("Map journal", -0.31, 0.916, journal::make)
            .interactive(["Close book", "Open book"]),
    ]
}
