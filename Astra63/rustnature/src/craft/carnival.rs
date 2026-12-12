//! Fairground mechanisms. All platforms and signage are local to the
//! corresponding machine. Scale in metres, origin under each exhibit.
use super::*;
mod bumper;
mod claw;
mod popcorn;
mod prize;
mod swing;
mod tent;
mod ticket;
mod wheel;

pub fn models() -> Vec<Model> {
    vec![
        wheel::model(),
        popcorn::model(),
        claw::model(),
        tent::model(),
        swing::model(),
        prize::model(),
        ticket::model(),
        bumper::model(),
    ]
}

const INK: Finish = Finish(0x173457, Mat::Enamel);
const ROSE: Finish = Finish(0xd93748, Mat::Enamel);
const TURQUOISE: Finish = Finish(0x159999, Mat::Enamel);
const YELLOW: Finish = Finish(0xffb321, Mat::Enamel);
const BLUE: Finish = Finish(0x256295, Mat::Enamel);
const CREAM: Finish = Finish(0xffedbd, Mat::Enamel);
const LIME: Finish = Finish(0x86b94d, Mat::Enamel);
const SUN: Finish = Finish(0xffd76b, Mat::Neon);
const BERRY: Finish = Finish(0xf25599, Mat::Neon);
const ICE: Finish = Finish(0x50e7ef, Mat::Neon);
const STEEL: Finish = Finish(0xc3cbd6, Mat::Metal);
const PALETTE: [Finish; 5] = [ROSE, YELLOW, TURQUOISE, BLUE, LIME];

const GOLD_LAMP: Finish = Finish(SUN.0, Mat::Marquee);
const PINK_LAMP: Finish = Finish(BERRY.0, Mat::Marquee);
const BLUE_LAMP: Finish = Finish(ICE.0, Mat::Marquee);

fn dir(a: f32) -> Vec3 {
    vec3(a.cos(), 0., a.sin())
}
fn circle(a: f32) -> Vec3 {
    vec3(a.cos(), a.sin(), 0.)
}
fn pivot(p: Vec3, q: Quat) -> Mat4 {
    Mat4::from_rotation_translation(q, p - q * p)
}

fn bulb(b: &mut Bench, p: Vec3, r: f32, c: Finish) {
    b.ball(p, Vec3::splat(r), c, 7);
}
fn pane(b: &mut Bench, p: Vec3, size: Vec3) {
    b.glass(0.159, |b| {
        b.block(p, size, 0.008, Finish(0x9bdeee, Mat::ClearGlass))
    });
}
