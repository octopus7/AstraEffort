//! Foot trajectories follow ground travel independently of aim. Keep the planted part
//! of each step linear so it cancels forward travel. The returning foot follows
//! a cubic curve with the same velocity at liftoff and touchdown.
use super::{Rig, rot, smooth};
use crate::game::{Hero, Role, ground};
use glam::{Mat4, Vec3, vec3};
use std::f32::consts::{PI, TAU};

pub(super) struct Stride<'a> {
    pub hero: &'a Hero,
    pub on_stage: bool,
    pub root: Mat4,
    pub pelvis: Mat4,
    pub guard: f32,
    pub action: f32,
    pub dash: f32,
    pub leap: f32,
}

fn trajectory(phase: f32, speed: f32, rate: f32) -> (f32, f32, f32) {
    let arc = phase.rem_euclid(TAU);
    let travel = 6.25 * speed / rate;
    let t = ((arc - 0.55) / (TAU - 1.1)).clamp(0., 1.);
    let (sin, cos) = (PI * t).sin_cos();
    let ahead = travel * (smooth(t) * TAU - arc);
    let lift = speed * sin.max(0.).powf(1.35) * (0.213 + 0.132 * cos);
    let toe = -sin * speed * (0.37 + 0.74 * cos);
    (ahead, lift, toe)
}

impl Stride<'_> {
    pub fn leg(
        &self,
        rig: &mut Rig<'_>,
        side: f32,
        thigh: &str,
        shin: &str,
        foot: &str,
    ) -> (Vec3, Vec3) {
        let hip = rig.model[thigh].pivot;
        let knee = rig.model[shin].pivot;
        let ankle = rig.model[foot].pivot;
        let h = self.hero;
        let phase = if side > 0. { h.step + PI } else { h.step };
        let gait = h.gait();
        let (ahead, lift, toe) = trajectory(phase, h.run, gait.rate);
        let stance = if h.role == Role::Elf {
            self.action * (1. - smooth((h.run - 0.06) / 0.32))
        } else {
            self.action
        };
        // Let the returning foot land with the torso instead of swinging
        // a full running stride through the compression of a landing.
        let impact = (1.58 * h.motion.compression + 0.50 * h.motion.rise).min(0.94);
        let slide = (1. - stance) * (1. - self.dash) * (1. - impact);
        let pitch = toe * slide * gait.forward;
        let reach = ahead * slide * gait.forward
            + side * (0.175 * stance + 0.27 * self.dash - 0.076 * self.guard);
        // Keep the supported part of the step linear. Ease the returning
        // foot short of the other leg and limit overextension outwards.
        let across = ahead * slide * gait.sideways * side;
        let limit = if across < 0. {
            0.065 + gait.spread
        } else {
            0.245 - gait.spread
        };
        let excess = (across.abs() - limit * 0.85).max(0.);
        let eased = across.abs() - excess + excess / (1. + excess / (0.15 * limit));
        let strafe = side * (gait.spread + across.signum() * eased);
        // The foot target belongs to the ground frame. Move the start of
        // the IK chain with the pelvis without dragging the boot along.
        let width = side * (0.019 + 0.090 * self.guard + 0.105 * stance);
        let goal = vec3(ankle.x + strafe + width, 0., -reach);
        let target = self.root.transform_point3(goal);
        let floor = if self.on_stage {
            h.p.y
        } else {
            ground(target.x, target.z)
        };
        let height = floor + lift * slide * (1. - gait.sideways.abs() * 0.24) + ankle.y;
        let socket = self.pelvis.transform_point3(hip);
        let origin = self.root.inverse().transform_point3(socket);
        let reach = origin.z - goal.z;
        let altitude = socket.y - height;
        let offset = ankle.x - hip.x;
        let across = goal.x - origin.x;
        let length = altitude.hypot(across).max(0.001);
        let roll = across.atan2(altitude) - (offset / length).clamp(-1., 1.).asin();
        let down = (length * length - offset * offset).max(0.).sqrt();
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
        let tuck = (1. - h.vel.y.abs() / 8.).clamp(0., 1.);
        let a = blend(hip_rot, 0.32 + side * (0.46 + 0.32 * tuck));
        let b = blend(knee_rot, -0.84 - 0.49 * tuck);
        let socket_frame = self.root * Mat4::from_translation(origin - hip);
        let upper_leg = rig.joint(thigh, socket_frame, rot(a, 0., roll));
        let lower_leg = rig.joint(shin, upper_leg, rot(b, 0., 0.));
        let boot = rig.joint(
            foot,
            lower_leg,
            Mat4::from_rotation_x(-a - b)
                * Mat4::from_rotation_z(-roll)
                * Mat4::from_rotation_x(blend(pitch, -0.36 + side * 0.16)),
        );
        (
            boot.transform_point3(vec3(ankle.x, 0., -0.045)),
            upper_leg.transform_point3(knee),
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn planted_foot_cancels_forward_motion() {
        for speed in [0.1, 0.42, 1.] {
            let t = 0.025;
            let rate = 5. + speed * 9.;
            let (ahead, lift, _) = trajectory(t * rate, speed, rate);
            assert!(lift.abs() < 1e-6);
            assert!((ahead + t * 6.25 * speed).abs() < 1e-5);
            assert!(trajectory(PI, speed, rate).1 > 0.);
        }
    }
}
