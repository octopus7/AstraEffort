//! Foot trajectories in the character's sagittal plane. Keep the planted part
//! of each step linear so it cancels forward travel. The returning foot follows
//! a cubic curve with the same velocity at liftoff and touchdown.
use super::{Rig, rot, smooth};
use crate::game::{Hero, ground, stride_rate};
use glam::{Mat4, Vec3, vec3};
use std::f32::consts::{PI, TAU};

pub(super) struct Stride<'a> {
    pub hero: &'a Hero,
    pub on_stage: bool,
    pub root: Mat4,
    pub guard: f32,
    pub action: f32,
    pub dash: f32,
    pub leap: f32,
}

fn trajectory(phase: f32, speed: f32) -> (f32, f32, f32) {
    let arc = phase.rem_euclid(TAU);
    let travel = 6.25 * speed / stride_rate(speed);
    let t = ((arc - 0.55) / (TAU - 1.1)).clamp(0., 1.);
    let (sin, cos) = (PI * t).sin_cos();
    let ahead = travel * (smooth(t) * TAU - arc);
    let lift = speed * sin.max(0.).powf(1.35) * (0.29 + 0.126 * cos);
    let toe = -sin * speed * (0.37 + 0.74 * cos);
    (ahead, lift, toe)
}

impl Stride<'_> {
    pub fn leg(&self, rig: &mut Rig<'_>, side: f32, thigh: &str, shin: &str, foot: &str) -> Vec3 {
        let hip = rig.model[thigh].pivot;
        let knee = rig.model[shin].pivot;
        let ankle = rig.model[foot].pivot;
        let h = self.hero;
        let phase = if side > 0. { h.step + PI } else { h.step };
        let (ahead, lift, toe) = trajectory(phase, h.run);
        let slide = (1. - self.action) * (1. - self.dash);
        let pitch = toe * slide;
        let reach =
            ahead * slide + side * (0.175 * self.action + 0.27 * self.dash - 0.076 * self.guard);
        let roll = side * (0.026 + 0.127 * self.guard + 0.167 * self.action);
        let target = self.root.transform_point3(vec3(ankle.x, 0., -reach));
        let floor = if self.on_stage {
            h.p.y
        } else {
            ground(target.x, target.z)
        };
        let height = floor + lift * slide + ankle.y;
        let altitude = self.root.transform_point3(hip).y - height;
        let down = (altitude + (ankle.x - hip.x) * roll.sin()) / roll.cos();
        // Solve using the exported joint centers, including the small default
        // knee bend. Clamp at full extension instead of stretching either limb.
        let segment = |v: Vec3| (v.y.hypot(v.z), (-v.z).atan2(-v.y));
        let (upper, u0) = segment(knee - hip);
        let (lower, l0) = segment(ankle - knee);
        let d2 = down * down + reach * reach;
        let bend = ((d2 - upper * upper - lower * lower) / (2. * upper * lower))
            .clamp(-0.64, 1.)
            .acos();
        let hip_rot =
            reach.atan2(down) + (lower * bend.sin()).atan2(upper + lower * bend.cos()) - u0;
        let knee_rot = u0 - l0 - bend;
        let blend = |a: f32, b: f32| a + self.leap * (b - a);
        let a = blend(hip_rot, 0.22 + side * 0.49);
        let b = blend(knee_rot, -0.93);
        let upper_leg = rig.joint(thigh, self.root, rot(a, 0., roll));
        let lower_leg = rig.joint(shin, upper_leg, rot(b, 0., 0.));
        let boot = rig.joint(
            foot,
            lower_leg,
            Mat4::from_rotation_x(-a - b)
                * Mat4::from_rotation_z(-roll)
                * Mat4::from_rotation_x(blend(pitch, -0.36 + side * 0.16)),
        );
        boot.transform_point3(vec3(ankle.x, 0., -0.045))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn planted_foot_cancels_forward_motion() {
        for speed in [0.1, 0.42, 1.] {
            let t = 0.025;
            let (ahead, lift, _) = trajectory(t * (5. + speed * 9.), speed);
            assert!(lift.abs() < 1e-6);
            assert!((ahead + t * 6.25 * speed).abs() < 1e-5);
            assert!(trajectory(PI, speed).1 > 0.);
        }
    }
}
