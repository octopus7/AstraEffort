//! Street furniture, vehicles and small conveniences.
use super::*;
mod bike;
mod booth;
mod hydrant;
mod lamppost;
mod mailbox;
mod park;
mod signal;
mod vending;

pub fn models() -> Vec<Model> {
    vec![
        Bench::exhibit("Soda machine", 0.496, 0.174, vending::make)
            .interactive(["Dispense", "Restock"])
            .animated(vending::pose, vec![vec3(-0.115, 0.47, 0.532)]),
        Bench::exhibit("Market bicycle", 0.449, 0.218, bike::make)
            .interactive(["Pedal", "Backpedal"])
            .animated(bike::pose, vec![]),
        Bench::exhibit("Traffic light", 0.351, 0.135, signal::make)
            .interactive(["Go", "Stop"])
            .light_clip(signal::lamp),
        Bench::exhibit("Park bench", 0.497, 0.33, park::make)
            .interactive(["Unfold paper", "Fold paper"]),
        Bench::exhibit("Telephone box", 0.284, 0.126, booth::make)
            .interactive(["Open door", "Close door"])
            .light_clip(booth::lamp),
        Bench::exhibit("Street lamp", 0.296, 0.152, lamppost::make)
            .interactive(["Switch off", "Switch on"])
            .animated(lamppost::pose, vec![])
            .lit(lamppost::LAMP, 0.38, vec3(1.478, 0.531, 0.096), 0.)
            .track_light(0),
        Bench::exhibit("Fire hydrant", 0.652, 0.227, hydrant::make),
        Bench::exhibit("Mailbox", 0.776, 0.276, mailbox::make)
            .interactive(["Collect mail", "Return mail"])
            .animated(mailbox::pose, vec![]),
    ]
}

const MILK: Finish = Finish(0xffedc9, Mat::Enamel);
const SEAFOAM: Finish = Finish(0x328f83, Mat::Enamel);
const MINT: Finish = Finish(0x96d8b3, Mat::Enamel);
const PORT: Finish = Finish(0x235164, Mat::Enamel);
const BLACK: Finish = Finish(0x203039, Mat::Metal);
const NI: Finish = Finish(0xc7c9be, Mat::Metal);
const VERMILION: Finish = Finish(0xcf3325, Mat::Enamel);
const PEEL: Finish = Finish(0xf59929, Mat::Enamel);
const CAST: Finish = Finish(0x34514b, Mat::Metal);
