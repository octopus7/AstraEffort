//! Evaluate the same upper-body transforms for the current mesh and for the
//! recent fixed-step samples used to draw its trail. No render-frame history.
use super::{
    move_to, rot, smooth,
    spine::{Posture, Spine},
};
use crate::game::{Hero, Role, forward};
use crate::world::Model;
use glam::{Mat4, Quat, Vec3, vec3};
use std::f32::consts::PI;

pub(super) struct Gesture {
    pub root: Mat4,
    pub steps: Mat4,
    pub spine: Spine,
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
        let spin = h.spin();
        let attack = super::combat::Action::sample(h);
        let slash = attack.upper.y / 1.38;
        let m = &h.motion;
        let steady = if archer { action * 0.72 } else { 0. };
        let stride = run * (1. - leap);
        let gait = h.step.sin() * stride * (1. - steady);
        let guard = m.guard;
        let breath = (time * 2.8).sin();
        let rest = m.stance * (1. - action) * (1. - leap) * (1. - dash);
        let idle = ((time * 1.08).sin() * 1.55).tanh() * rest;
        let support = -h.step.cos() * stride * (1. - 0.56 * action);
        let swing_hip = (h.step + 0.21).sin() * stride * (1. - 0.6 * action);
        let settle = m.compression * 1.8;
        let load = (settle + 0.78 * m.rise).min(1.);
        let bob = (breath - 1.) * (0.003 + 0.003 * rest)
            + (h.step.sin().powi(2) * 0.079 - 0.077) * stride * (1. - steady * 0.43)
            - 0.016 * rest
            - 0.031 * leap
            - 0.162 * load
            - dash * 0.15
            - guard * 0.092
            - action * 0.055
            + attack.pivot.y;
        let root = move_to(h.p + Vec3::Y * bob) * Mat4::from_rotation_y(-h.pose_yaw() + spin);
        let local = |v: Vec3| {
            vec3(
                root.x_axis.truncate().dot(v),
                0.,
                root.z_axis.truncate().dot(v),
            )
        };
        let travel = local(h.vel) * (steady / 6.25);
        let lag = local(m.inertia);
        let twist = h.pose_yaw() - h.hip_yaw();
        let steps = root * Mat4::from_rotation_y(twist);
        let shift = vec3(
            0.047 * support + 0.046 * idle + 0.038 * m.bank + 0.044 * lag.x + attack.pivot.x,
            0.,
            0.065 * load + 0.022 * guard + 0.045 * lag.z + attack.pivot.z,
        );
        let speed = (run * (1. - steady) - travel.z).clamp(-1., 1.);
        let lean =
            -(if archer { 0.355 } else { 0.44 }) * speed - 0.53 * dash - 0.21 * guard - 0.35 * load
                + 0.45 * h.hurt
                + 0.31 * lag.z
                - 0.10 * leap;
        let side_bend =
            0.086 * support - 0.18 * m.bank - 0.15 * lag.x - 0.12 * travel.x - 0.08 * action
                + 0.094 * idle;
        let pelvis = vec3(
            lean * 0.19,
            0.185 * swing_hip + idle * 0.075,
            support * 0.088 + idle * 0.095,
        ) + attack.lower;
        let torso = vec3(
            lean,
            -gait * 0.225 - guard * 0.43 - twist - idle * 0.08,
            side_bend,
        ) + attack.upper
            - pelvis;
        let spine = Spine::solve(
            model,
            steps * move_to(shift),
            Posture {
                pelvis,
                lumbar: torso * 0.67 + vec3(-0.048 * load, 0., -support * 0.12 - 0.105 * idle),
                ribs: torso * 0.33
                    + vec3(
                        0.048 * load + 0.019 * rest * breath,
                        0.,
                        support * 0.12 + 0.105 * idle,
                    ),
                neck: vec3(
                    -0.43 * (lean + attack.upper.x),
                    -slash * 0.32 + 0.10 * gait,
                    -side_bend * 0.37,
                ),
                shoulders: [
                    vec3(0., -0.10 * gait, -0.065 * action + support * 0.048) + attack.clavicle[0],
                    vec3(0., 0.10 * gait, 0.065 * action + support * 0.048) + attack.clavicle[1],
                ],
            },
        );

        let raise = if h.stage == 2 { 1.84 } else { 1.04 };
        let shoulder = -0.14 - 0.71 * gait + 0.07 * breath + action * raise + attack.reach;
        let elbow = 0.34 + 0.47 * run + action * 0.12 + attack.elbow;
        let out = 0.09 + leap * 0.39 + action * if h.stage >= 3 { 1.05 } else { 0.45 };
        let upper = joint(
            "arm_r",
            spine.shoulders[1],
            rot(shoulder, slash * 0.65, out),
        );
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
            steps,
            spine,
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
