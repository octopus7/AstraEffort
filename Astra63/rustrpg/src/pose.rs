mod archery;
mod gesture;
mod guardian;
use gesture::Gesture;
mod stride;
use crate::game::*;
use crate::world::{Batch, Model, Transform};
use glam::{Mat4, Vec3, vec3};
fn rot(x: f32, y: f32, z: f32) -> Mat4 {
    Mat4::from_rotation_y(y) * Mat4::from_rotation_z(z) * Mat4::from_rotation_x(x)
}
fn move_to(p: Vec3) -> Mat4 {
    Mat4::from_translation(p)
}
struct Rig<'a> {
    model: &'a Model,
    batches: &'a mut [Batch],
    flash: f32,
    material: f32,
    height: f32,
    state: f32,
}
impl Rig<'_> {
    fn joint(&mut self, name: &str, parent: Mat4, r: Mat4) -> Mat4 {
        let part = self.model[name];
        let m = parent * move_to(part.pivot) * r * move_to(-part.pivot);
        self.emit(name, m);
        m
    }
    fn emit(&mut self, name: &str, m: Mat4) {
        let part = self.model[name];
        let mut instance = Transform::new(m, self.material, self.height, self.flash);
        instance.info[3] = self.state;
        self.batches[part.id].instances.push(instance);
    }
}
fn smooth(t: f32) -> f32 {
    let t = t.clamp(0., 1.);
    t * t * (3. - 2. * t)
}
// A quick close and a slower release. The two short intervals near the end
// of the cycle form a double blink. Time stops while a menu is open.
fn blink(time: f32) -> f32 {
    let t = time.rem_euclid(13.6);
    [2.40, 5.62, 9.96, 10.26]
        .into_iter()
        .map(|start| {
            let dt = t - start;
            smooth(dt / 0.08) * (1. - smooth((dt - 0.102) / 0.118))
        })
        .sum()
}
pub struct HeroPose {
    pub crystal: Mat4,
    pub chord: Option<Vec3>,
    pub path: Vec<(Mat4, f32)>,
    pub feet: [Vec3; 2],
}

pub fn hero(batches: &mut [Batch], model: &Model, g: &Game) -> HeroPose {
    let h = &g.hero;
    let mut rig = Rig {
        model,
        batches,
        flash: h.hurt * 2.4,
        material: 5.,
        height: 1.5,
        state: blink(g.time).max(smooth(h.hurt * 5.8)),
    };
    let Gesture {
        root,
        body,
        upper,
        lower,
        hand,
        crystal,
        leap,
        dash,
        action,
        slash,
        gait,
        breath,
        guard,
    } = Gesture::sample(model, h, g.time);
    let run = h.run;
    rig.emit("body", body);
    let look = if g.mode == Mode::Select && g.showcase.action.is_none() {
        // Look towards the player while turning, but never twist to face
        // the camera when the back of the outfit is being inspected.
        let d = g.hero.yaw - std::f32::consts::PI;
        0.28 * d.sin() * smooth((d.cos() + 0.16) * 2.4)
    } else {
        0.
    };
    let head = rig.joint(
        "head",
        body,
        rot(
            0.09 * run - 0.035 * breath,
            -slash * 0.8 - 0.07 * gait + guard * 0.3 + look,
            0.03 * breath,
        ),
    );
    rig.joint(
        "hair",
        head,
        rot(
            -0.15 - 0.44 * run - 0.29 * leap - 0.11 * action + 0.06 * (g.time * 5.).sin(),
            -slash * 0.3,
            0.10 * gait + 0.04 * (g.time * 2.2).sin(),
        ),
    );
    let hips = root * Mat4::from_rotation_y(h.pose_yaw() - h.hip_yaw());
    let flare = 1. + (run * 0.70).max(0.82 * leap) + 0.15 * action;
    rig.joint(
        "skirt",
        hips,
        rot(0.04 * breath - 0.06 * run, 0.12 * slash, 0.)
            * Mat4::from_scale(vec3(1. + 0.09 * action, 1., flare)),
    );
    let legs = stride::Stride {
        hero: h,
        on_stage: g.mode == Mode::Select,
        root: hips,
        guard,
        action,
        dash,
        leap,
    };
    let mut feet = [Vec3::ZERO; 2];
    for (s, thigh, shin, foot, tail) in [
        (-1., "thigh_l", "shin_l", "foot_l", "tail_l"),
        (1., "thigh_r", "shin_r", "foot_r", "tail_r"),
    ] {
        let stride = gait * s;
        rig.joint(
            tail,
            hips,
            rot(
                -0.17 - 0.67 * run - 0.38 * leap + 0.1 * (g.time * 4. + s).sin() - 0.35 * action,
                0.15 * stride,
                s * (0.10 + 0.12 * action + 0.09 * run) + 0.07 * breath,
            ),
        );
        feet[usize::from(s > 0.)] = legs.leg(&mut rig, s, thigh, shin, foot);
    }
    if h.role == Role::Elf {
        let (crescent, chord) = archery::pose(&mut rig, h, root, body, gait, breath);
        return HeroPose {
            crystal: crescent,
            feet,
            path: Vec::new(),
            chord: Some(chord),
        };
    }
    let shoulder = -0.14 + 0.61 * gait + 0.07 * breath + guard * 1.13 - action * 0.38;
    let elbow = 0.60 + 0.73 * run + 0.57 * guard;
    let out = 0.23 + leap * 0.39 + 0.35 * action;
    let left = rig.joint("arm_l", body, rot(shoulder, -guard * 0.36, -out));
    let fore = rig.joint("fore_l", left, rot(elbow, 0., 0.));
    rig.joint("hand_l", fore, Mat4::IDENTITY);
    rig.joint("shield", fore, rot(0., 1.22 - guard * 2., 0.));
    rig.emit("arm_r", upper);
    rig.emit("fore_r", lower);
    rig.emit("hand_r", hand);
    let path = g
        .swing_path
        .iter()
        .map(|(time, h)| {
            let sample = Gesture::sample(model, h, *time);
            let age = g.time - time;
            let fade = (1. - age / 0.145).clamp(0., 1.);
            let intensity =
                smooth(h.progress() / 0.23) * (1. - smooth((h.progress() - 0.61) / 0.28));
            (sample.crystal, fade * intensity)
        })
        .collect();
    HeroPose {
        crystal,
        chord: None,
        feet,
        path,
    }
}
pub fn monster(
    batches: &mut [Batch],
    model: &Model,
    e: &Enemy,
    time: f32,
) -> Option<guardian::Carry> {
    let carry = guardian::Carry::for_enemy(e);
    let mut rig = Rig {
        model,
        batches,
        flash: e.flash * 4.8,
        material: 6.,
        height: e.kind.height(),
        state: if !e.alive() {
            -smooth((e.dead - 0.108) / 0.39)
        } else if e.wind > 0. {
            1. - e.wind / e.kind.windup()
        } else {
            0.
        },
    };
    let dead = smooth(e.dead * 2.27);
    let air = (e.p.y - ground(e.p.x, e.p.z)).clamp(0., 1.);
    let gait = e.step.sin() * e.run;
    let breath = (time * 3.3 + e.id as f32).sin();
    let wind = if e.wind > 0. {
        smooth((1. - e.wind / e.kind.windup()) * 1.8)
    } else {
        0.
    };
    let follow = if e.recover > 0. {
        smooth(e.recover / 0.45)
    } else {
        0.
    };
    let attack = if e.throw {
        follow * 1.3
    } else {
        wind * 1.95 + follow * 0.87
    };
    let fall =
        move_to(Vec3::Y * dead * e.kind.height() * 0.27) * rot(dead * 1.42 + air * 0.37, 0., 0.);
    let root = move_to(e.p + Vec3::Y * e.kind.height() * 0.021 * gait.abs())
        * Mat4::from_rotation_y(-e.yaw)
        * fall
        * Mat4::from_scale(Vec3::splat(1. - dead * 0.16));
    let body = rig.joint(
        "body",
        root,
        rot(
            0.025 * breath - 0.10 * e.run
                + carry
                    .as_ref()
                    .map_or(0.3 * wind - 0.59 * follow, |c| c.lean)
                + 0.36 * e.stun,
            0.16 * gait,
            0.065 * gait,
        ),
    );
    rig.joint(
        "head",
        body,
        rot(
            -0.06 * breath + e.stun * 0.31 - 0.10 * wind,
            -0.12 * gait,
            0.04 * breath,
        ),
    );
    for (s, arm, fore, palm, thigh, shin, foot) in [
        (
            -1., "arm_l", "fore_l", "hand_l", "thigh_l", "shin_l", "foot_l",
        ),
        (
            1., "arm_r", "fore_r", "hand_r", "thigh_r", "shin_r", "foot_r",
        ),
    ] {
        let stride = gait * s;
        let lift = rot(
            -stride * 0.62 + attack + 0.14 * e.stun,
            0.,
            s * (0.01 + 0.24 * air),
        );
        let bend = rot(0.16 + 0.16 * e.run + 0.26 * wind, 0., 0.);
        if let Some(held) = &carry {
            held.arm(&mut rig, body, s, [arm, fore, palm], [lift, bend]);
        } else {
            let upper = rig.joint(arm, body, lift);
            let lower = rig.joint(fore, upper, bend);
            rig.joint(palm, lower, rot(-0.14 * wind, 0., 0.));
        }
        let leg = rig.joint(
            thigh,
            root,
            rot(stride * 0.66 + e.run * 0.13 + air * 0.45, 0., 0.),
        );
        let knee = rig.joint(
            shin,
            leg,
            rot(
                -0.58 * (-e.step.cos() * s).max(0.) * e.run - 0.57 * air,
                0.,
                0.,
            ),
        );
        rig.joint(foot, knee, rot(-stride * 0.17, 0., 0.));
    }
    carry.filter(|_| e.wind > 0.)
}
