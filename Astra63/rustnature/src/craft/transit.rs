//! Stand-alone vehicles. +Z is the direction of travel. Axles, doors and
//! cabin fittings are constructed at full scale in the same local frame.
use super::*;
mod balloon;
mod bus;
mod cable;
mod camper;
mod engine;
mod forklift;
mod scooter;
mod taxi;

pub fn models() -> Vec<Model> {
    vec![
        engine::model(),
        forklift::model(),
        scooter::model(),
        cable::model(),
        balloon::model(),
        bus::model(),
        taxi::model(),
        camper::model(),
    ]
}

const STEEL: Finish = Finish(0xbbc6c6, Mat::Metal);
const PALE: Finish = Finish(0xffedbd, Mat::Enamel);
const CHERRY: Finish = Finish(0xc22b25, Mat::Enamel);
const LAMP: Finish = Finish(0xffe4a1, Mat::Neon);
const WINDOW: Finish = Finish(0x88b1b5, Mat::ClearGlass);
const BLACK: Finish = Finish(0x24232b, Mat::Leather);
fn pivot(p: Vec3, q: Quat) -> Mat4 {
    Mat4::from_rotation_translation(q, p - q * p)
}

fn pane(b: &mut Bench, center: Vec3, size: Vec3) {
    b.glass(0.372, |b| b.block(center, size, 0.009, WINDOW));
}

fn light(b: &mut Bench, p: Vec3, n: Vec3, r: f32, paint: Finish) {
    b.disc(p, n, r * 1.142, r * 0.486, IRON);
    b.ring(p + n * r * 0.25, n, r, r * 0.129, STEEL);
    b.pin(p + n * r * 0.222, n, r * 0.952, paint);
}

fn steering(b: &mut Bench, p: Vec3, r: f32) {
    let normal = vec3(0., 0.674, -0.739).normalize();
    b.rod(p, p - normal * 0.361, r * 0.193, IRON, 10);
    b.ring(p, normal, r, r * 0.113, BLACK);
    for j in 0..3 {
        b.rod(
            p,
            p + around(normal, j as f32 * TAU / 3.) * r,
            r * 0.091,
            STEEL,
            7,
        );
    }
    b.disc(p, normal, r * 0.282, r * 0.314, IRON);
    b.pin(p + normal * r * 0.167, normal, r * 0.159, BRASS);
}

fn tyre(b: &mut Bench, p: Vec3, normal: Vec3, r: f32, half: f32, hub: Finish) {
    let profile = [
        (0.567, -0.792),
        (0.671, -1.),
        (0.813, -1.076),
        (0.932, -0.97),
        (0.993, -0.721),
        (1., 0.721),
        (0.932, 0.97),
        (0.813, 1.076),
        (0.671, 1.),
        (0.567, 0.792),
        (0.567, -0.792),
    ];
    b.turn(
        p,
        normal,
        &profile.map(|(a, t)| (a * r, t * half)),
        BLACK,
        36,
    );
    let out = p + normal * half;
    for s in [-1., 1.] {
        b.turn(
            p + normal * (s * half * 0.376),
            normal,
            &[
                (0.992 * r, -0.068 * half),
                (1.003 * r, 0.),
                (0.992 * r, 0.068 * half),
            ],
            DARK,
            36,
        );
    }
    b.ring(
        out,
        normal,
        0.82 * r,
        0.019 * r,
        Finish(0x4d4843, Mat::Leather),
    );
    b.disc(p, normal, 0.601 * r, 1.72 * half, STEEL);
    b.disc(
        out - normal * half * 0.109,
        normal,
        0.536 * r,
        half * 0.141,
        hub,
    );
    b.ring(out, normal, 0.564 * r, 0.027 * r, STEEL);
    for j in 0..8 {
        let d = around(normal, j as f32 * TAU / 8.);
        b.disc(
            out + d * 0.421 * r - normal * half * 0.029,
            normal,
            r * 0.074,
            r * 0.035,
            IRON,
        );
        b.pin(out + 0.246 * r * d, normal, r * 0.041, STEEL);
    }
    b.pin(out, normal, 0.206 * r, STEEL);
}
