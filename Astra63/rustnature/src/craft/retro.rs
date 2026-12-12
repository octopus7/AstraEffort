//! Game-room props, consumer electronics and small machines.
use super::*;
mod arcade;
mod boombox;
mod fan;
mod gumball;
mod instant;
mod phone;
mod skate;
mod television;

pub fn models() -> Vec<Model> {
    vec![
        Bench::exhibit("Arcade cabinet", 0.57, 0.223, arcade::make)
            .interactive(["Power off", "Power on"])
            .lit(arcade::LAMP, 0.481, vec3(0.087, 0.305, 0.67), 0.),
        Bench::exhibit("Walnut TV", 0.473, 0.184, television::make)
            .interactive(["Test bars", "Tune in"])
            .light_clip(television::light),
        Bench::exhibit("Stereo deck", 0.461, 0.239, boombox::make)
            .interactive(["Eject tape", "Load tape"])
            .animated(boombox::pose, boombox::sweep()),
        Bench::exhibit("Instant camera", 0.464, 0.456, instant::make)
            .interactive(["Take photo", "Reload"])
            .animated(instant::pose, instant::sweep())
            .cycle(2.69)
            .light_clip(instant::light),
        Bench::exhibit("Roller skate", 0.973, 0.282, skate::make)
            .interactive(["Spin wheels", "Reverse"]),
        Bench::exhibit("Gumball machine", 0.439, 0.239, gumball::make)
            .interactive(["Turn knob", "Refill"])
            .animated(gumball::pose, vec![])
            .cycle(2.21),
        Bench::exhibit("Desk fan", 0.733, 0.243, fan::make)
            .interactive(["Tilt up", "Level fan"])
            .animated(fan::pose, fan::sweep()),
        Bench::exhibit("Rotary phone", 0.637, 0.561, phone::make)
            .interactive(["Dial seven", "Reset dial"])
            .animated(phone::pose, vec![])
            .cycle(2.65),
    ]
}

const PLASTIC: Finish = Finish(0x282433, Mat::Enamel);
const CHARCOAL: Finish = Finish(0x1f1d27, Mat::Metal);
const STEEL: Finish = Finish(0xb5b8bb, Mat::Metal);
const CREAM: Finish = Finish(0xffe7ad, Mat::Enamel);
const MINT: Finish = Finish(0x3fd0cb, Mat::Neon);
const PINK: Finish = Finish(0xff367a, Mat::Neon);
fn glass_screen(b: &mut Bench, p: Vec3, w: f32, h: f32, channel: f32) {
    let start = b.m.vertices.len();
    b.surface(
        [52, 40],
        Vec2::ONE,
        Z,
        |u, v| {
            let uv = (vec2(u, v) - 0.5) * 2.;
            let frame = uv.clamp(Vec2::splat(-0.78), Vec2::splat(0.78));
            let round = frame + (uv - frame).clamp_length_max(0.22);
            let z = 0.063 * w * (1. - 0.427 * round.length_squared());
            p + vec3(round.x * w * 0.5, round.y * h * 0.5, z)
        },
        |_, _| Finish(0x182439, Mat::Display),
    );
    for v in &mut b.m.vertices[start..] {
        v.data[0] = channel;
    }
}
