//! Evaluate the same upper-body transforms for the current mesh and for the
//! recent fixed-step samples used to draw its trail. No render-frame history.
use super::{move_to, rot, smooth};
use crate::game::{Hero, Role, forward};
use crate::world::Model;
use glam::{Mat4, Quat, Vec3, vec3};
use std::f32::consts::{PI, TAU};

pub(super) struct Gesture {
    pub root: Mat4,
    pub body: Mat4,
    pub upper: Mat4,
    pub lower: Mat4,
    pub hand: Mat4,
    pub crystal: Mat4,
    pub leap: f32,
    pub dash: f32,
    pub action: f32,
    pub slash: f32,
    pub gait: f32,
    pub breath: f32,
    pub guard: f32,
}
impl Gesture {
    pub fn sample(model: &Model, h: &Hero, time: f32) -> Self {
        let joint = |key: &str, parent: Mat4, rotation: Mat4| {
            let pivot = model[key].pivot;
            parent * move_to(pivot) * rotation * move_to(-pivot)
        };
        let run = h.run;
        let leap = (h.air * 4.).min(1.);
        let dash = (h.dodge * PI / 0.29).sin().max(0.);
        let swing = h.swing > 0.;
        let phase = if swing { h.progress() } else { 0. };
        let action = (phase * PI).sin();
        let side = if h.stage == 1 { -1. } else { 1. };
        let archer = h.role == Role::Elf;
        let spin = if swing && h.stage >= 3 && !archer {
            smooth(phase * 1.3) * TAU * if h.stage == 4 { 2. } else { 1. }
        } else {
            0.
        };
        let slash = if archer {
            -0.48 * action
        } else if swing && h.stage < 3 {
            side * (smooth(phase * 2.4 - 0.18) * 2. - 1.) * action
        } else {
            0.
        };
        let steady = if archer { action * 0.70 } else { 0. };
        let gait = h.step.sin() * run * (1. - leap) * (1. - steady);
        let guard = if h.guard || h.counter > 0. { 1. } else { 0. };
        let breath = (time * 2.8).sin();
        let bob = (breath - 1.) * 0.003
            + (h.step.sin().powi(2) * 0.077 - 0.068) * run * (1. - leap) * (1. - steady)
            - dash * 0.15
            - guard * 0.055
            - action * 0.055;
        let root = move_to(h.p + Vec3::Y * bob) * Mat4::from_rotation_y(-h.pose_yaw() + spin);
        let travel = vec3(
            root.x_axis.truncate().dot(h.vel),
            0.,
            root.z_axis.truncate().dot(h.vel),
        ) * (steady / 6.25);
        let body = joint(
            "body",
            root,
            rot(
                -0.15 * (run * (1. - steady) - travel.z) - 0.56 * dash - 0.09 * guard
                    + 0.41 * h.hurt,
                slash * 1.38 + gait * 0.13 - guard * 0.43,
                -0.055 * gait - 0.08 * action - 0.10 * travel.x,
            ),
        );

        let raise = if h.stage == 2 { 1.84 } else { 1.04 };
        let shoulder = -0.14 - 0.61 * gait + 0.07 * breath + action * raise;
        let elbow = 0.34 + 0.47 * run + action * 0.12;
        let out = 0.09 + leap * 0.39 + action * if h.stage >= 3 { 1.05 } else { 0.45 };
        let upper = joint("arm_r", body, rot(shoulder, slash * 0.65, out));
        let lower = joint("fore_r", upper, rot(elbow, 0., 0.));
        let rest = lower.transform_vector3(vec3(0.44, 0.02, -1.)).normalize();
        let mut wrist = Quat::IDENTITY;
        if swing && !archer {
            let cut = smooth((phase - 0.115) / 0.385);
            let windup = smooth(phase / 0.165) * (1. - smooth((phase - 0.59) / 0.39));
            let sweep = match h.stage {
                0 | 1 => {
                    forward(h.yaw + side * (1.42 - 2.87 * cut))
                        + Vec3::Y * side * (0.52 - 0.86 * cut)
                }
                2 => {
                    let a = -1.12 + 2.43 * cut;
                    forward(h.yaw + 0.16) * a.cos() + Vec3::Y * a.sin()
                }
                _ => forward(h.yaw - spin + 1.45) + Vec3::Y * 0.17 * (spin + 0.2).sin(),
            };
            wrist = Quat::IDENTITY.slerp(Quat::from_rotation_arc(rest, sweep.normalize()), windup);
        }
        let pivot = model["hand_r"].pivot;
        let joint = lower.transform_point3(pivot);
        let hand = move_to(joint) * Mat4::from_quat(wrist) * move_to(-joint) * lower;
        let grip = hand.transform_point3(pivot + vec3(0.012, -0.077, -0.016));
        let z = wrist * rest;
        let x = hand.y_axis.truncate().cross(z).normalize();
        let y = z.cross(x).normalize();
        let crystal = Mat4::from_cols(x.extend(0.), y.extend(0.), z.extend(0.), grip.extend(1.));
        Self {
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
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{game::Game, world::World};
    #[test]
    fn sweep_is_continuous_through_each_combo_stage() {
        let world = World::new();
        let mut h = Game::new(Vec::new()).hero;
        let mut peak = 0_f32;
        h.yaw = 1.47;
        for stage in 0..5 {
            h.stage = stage;
            for (run, air) in [(0., 0.), (0.71, 0.), (1., 0.52)] {
                h.run = run;
                h.air = air;
                let mut last = None;
                for i in 0..=120 {
                    let t = i as f32 / 120.;
                    h.swing = 1. - t;
                    h.step = 2.2 + t * 4.;
                    let m = Gesture::sample(&world.actors[0], &h, t).crystal;
                    assert!(m.is_finite() && (m.determinant() - 1.).abs() < 0.0001);
                    let p = m.transform_point3(Vec3::Z);
                    if let Some(q) = last {
                        let jump = p.distance(q);
                        assert!(jump < 0.52, "stage {stage} at {i} jump {jump:.3}");
                        peak = peak.max(jump);
                    }
                    last = Some(p);
                }
            }
        }
        eprintln!("Peak distance per 1/120 of swing {peak:.4} m");
    }
}
