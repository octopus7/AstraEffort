use crate::game::*;
use crate::world::{Batch, Model, Transform};
use glam::{Mat4, Vec3, vec3};
use std::f32::consts::{PI, TAU};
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
}
impl Rig<'_> {
    fn joint(&mut self, name: &str, parent: Mat4, r: Mat4) -> Mat4 {
        let part = self.model[name];
        let m = parent * move_to(part.pivot) * r * move_to(-part.pivot);
        self.batches[part.id]
            .instances
            .push(Transform::new(m, 5., 1., self.flash));
        m
    }
}
fn smooth(t: f32) -> f32 {
    let t = t.clamp(0., 1.);
    t * t * (3. - 2. * t)
}
pub fn hero(batches: &mut [Batch], model: &Model, g: &Game) -> (Vec3, Vec3) {
    let h = &g.hero;
    let mut rig = Rig {
        model,
        batches,
        flash: h.hurt * 2.4,
    };
    let run = h.run;
    let leap = (h.air * 4.).min(1.);
    let dash = (h.dodge * PI / 0.29).sin().max(0.);
    let swing = h.swing > 0.;
    let phase = if swing { h.progress() } else { 0. };
    let action = (phase * PI).sin();
    let side = if h.stage == 1 { -1. } else { 1. };
    let spin = if swing && h.stage >= 3 {
        smooth(phase * 1.3) * TAU * if h.stage == 4 { 2. } else { 1. }
    } else {
        0.
    };
    let slash = if swing && h.stage < 3 {
        side * (smooth(phase * 2.4 - 0.18) * 2. - 1.) * action
    } else {
        0.
    };
    let gait = h.step.sin() * run * (1. - leap);
    let guard = if h.guard || h.counter > 0. { 1. } else { 0. };
    let breath = (g.time * 2.8).sin();
    let bob = 0.008 * breath + (h.step.sin().abs() * 0.052 - 0.026) * run
        - dash * 0.15
        - guard * 0.055
        - action * 0.055;
    let root = move_to(h.p + Vec3::Y * bob) * Mat4::from_rotation_y(-h.yaw + spin);
    let body = rig.joint(
        "body",
        root,
        rot(
            -0.15 * run - 0.56 * dash - 0.09 * guard + 0.41 * h.hurt,
            slash * 1.38 + gait * 0.13 - guard * 0.43,
            -0.055 * gait - 0.08 * action,
        ),
    );
    let head = rig.joint(
        "head",
        body,
        rot(
            0.09 * run - 0.035 * breath,
            -slash * 0.8 - 0.07 * gait + guard * 0.3,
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
    let flare = 1. + (run * 0.70).max(0.82 * leap) + 0.15 * action;
    rig.joint(
        "skirt",
        root,
        rot(0.04 * breath - 0.06 * run, 0.12 * slash, 0.)
            * Mat4::from_scale(vec3(1. + 0.09 * action, 1., flare)),
    );
    let mut hand = Mat4::IDENTITY;
    for (s, arm, fore, palm, thigh, shin, foot, tail) in [
        (
            -1., "arm_l", "fore_l", "hand_l", "thigh_l", "shin_l", "foot_l", "tail_l",
        ),
        (
            1., "arm_r", "fore_r", "hand_r", "thigh_r", "shin_r", "foot_r", "tail_r",
        ),
    ] {
        let stride = gait * s;
        rig.joint(
            tail,
            root,
            rot(
                -0.17 - 0.67 * run - 0.38 * leap + 0.1 * (g.time * 4. + s).sin() - 0.35 * action,
                0.15 * stride,
                s * (0.10 + 0.12 * action + 0.09 * run) + 0.07 * breath,
            ),
        );
        let stride_angle = (0.65 * stride
            + 0.11 * run
            + leap * (0.22 + s * 0.49)
            + 0.24 * dash
            + guard * 0.22
            + 0.14 * s * action)
            .clamp(-0.56, 0.60 + 0.1 * leap);
        let leg = rig.joint(
            thigh,
            root,
            rot(stride_angle, 0., s * (0.045 + 0.16 * guard + 0.22 * action)),
        );
        let knee = rig.joint(
            shin,
            leg,
            rot(
                -0.06
                    - 0.46 * guard
                    - 0.44 * dash
                    - 0.9 * leap
                    - (0.13 + 0.9 * (-h.step.cos() * s).max(0.)) * run,
                0.,
                0.,
            ),
        );
        rig.joint(
            foot,
            knee,
            rot(0.04 + 0.1 * run - 0.18 * stride + 0.2 * guard, 0., 0.),
        );
        let mut shoulder = -0.14 - 0.67 * stride + 0.07 * breath;
        let mut elbow = 0.34 + 0.69 * run;
        let twist;
        let mut out = 0.09 + leap * 0.39;
        if s > 0. {
            shoulder += action * if h.stage == 2 { 1.92 } else { 1.16 };
            twist = slash * 0.91;
            out += action * if h.stage >= 3 { 1.05 } else { 0.45 };
            elbow += action * 0.12;
        } else {
            shoulder += guard * 1.13 - action * 0.38;
            twist = guard * (-0.36);
            elbow += 0.26 + 0.57 * guard;
            out += 0.14 + 0.35 * action;
        }
        let upper = rig.joint(arm, body, rot(shoulder, twist, s * out));
        let lower = rig.joint(fore, upper, rot(elbow, 0., 0.));
        let wrist = rig.joint(palm, lower, Mat4::IDENTITY);
        if s < 0. {
            rig.joint("shield", lower, rot(0., 1.22 - guard * 2.0, 0.));
        } else {
            hand = wrist
        }
    }
    let grip = hand.transform_point3(model["hand_r"].pivot + vec3(0.012, -0.077, -0.016));
    let axis = hand.transform_vector3(vec3(0.44, 0.02, -1.)).normalize();
    (grip, grip + axis * 0.94)
}
pub fn monster(batches: &mut [Batch], model: &Model, e: &Enemy, time: f32) {
    let mut rig = Rig {
        model,
        batches,
        flash: e.flash * 4.8,
    };
    let dead = (e.dead * 2.2).min(1.);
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
        wind * 2.93 + follow * 1.3
    } else {
        wind * 1.95 + follow * 0.87
    };
    let fall =
        move_to(Vec3::Y * dead * e.kind.height() * 0.27) * rot(dead * 1.78 + air * 0.37, 0., 0.);
    let root = move_to(e.p + Vec3::Y * e.kind.height() * 0.021 * gait.abs())
        * Mat4::from_rotation_y(-e.yaw)
        * fall
        * Mat4::from_scale(Vec3::splat((1. - (e.dead - 0.4).max(0.) * 5.5).max(0.001)));
    let body = rig.joint(
        "body",
        root,
        rot(
            0.025 * breath - 0.10 * e.run + 0.3 * wind - 0.59 * follow + 0.36 * e.stun,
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
        let upper = rig.joint(
            arm,
            body,
            rot(
                -stride * 0.62 + attack + 0.14 * e.stun,
                0.,
                s * (0.01 + 0.24 * air),
            ),
        );
        let lower = rig.joint(fore, upper, rot(0.16 + 0.16 * e.run + 0.26 * wind, 0., 0.));
        rig.joint(palm, lower, rot(-0.14 * wind, 0., 0.));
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
}
