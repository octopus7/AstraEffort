//! Working agricultural machines, greenhouse and accessories.
use super::*;
mod bale;
mod churn;
mod glasshouse;
mod hive;
mod tractor;
mod watering;
mod waterwheel;
mod windmill;

pub fn models() -> Vec<Model> {
    vec![
        Bench::exhibit("Tower mill", 0.559, 0.238, windmill::make)
            .interactive(["Reef sails", "Set sails"])
            .animated(windmill::pose, windmill::sweep()),
        Bench::exhibit("Watering can", 0.612, 0.283, watering::make)
            .interactive(["Pour water", "Set down"])
            .animated(watering::pose, watering::sweep()),
        Bench::exhibit("Beehive", 0.557, 0.312, hive::make)
            .interactive(["Lift comb", "Lower comb"])
            .animated(hive::pose, hive::sweep()),
        Bench::exhibit("Straw bale", 0.741, 0.339, bale::make),
        Bench::exhibit("Mill wheel", 0.73, 0.387, waterwheel::make)
            .animated(waterwheel::pose, vec![]),
        Bench::exhibit("Orchard tractor", 0.984, 0.272, tractor::make)
            .interactive(["Turn wheels", "Straighten"])
            .animated(tractor::pose, vec![]),
        Bench::exhibit("Milk churn", 0.341, 0.273, churn::make)
            .interactive(["Lift lid", "Replace lid"])
            .animated(churn::pose, churn::sweep()),
        Bench::exhibit("Greenhouse", 0.739, 0.327, glasshouse::make)
            .interactive(["Open vents", "Close vents"]),
    ]
}

const LINEN: Finish = Finish(0xffe6b7, Mat::Canvas);
const BLUE: Finish = Finish(0x326175, Mat::Wood);
const STEEL: Finish = Finish(0xbec5c4, Mat::Metal);
const PAINT: Finish = Finish(0xcc3d2f, Mat::Enamel);
fn pivot(p: Vec3, q: Quat) -> Mat4 {
    Mat4::from_rotation_translation(q, p - q * p)
}
