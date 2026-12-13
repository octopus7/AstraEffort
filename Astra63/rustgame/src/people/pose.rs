//! Two-link IK at the planted feet and at both handles of the produce crate.
//! All matrices go straight from the common authoring pose to world space.
use super::{
    walk::{State, angle, wrap},
    *,
};
use Bone::*;
const X: Vec3 = Vec3::X;
const Y: Vec3 = Vec3::Y;
const Z: Vec3 = Vec3::Z;

fn joint(bind: Vec3, at: Vec3, rot: Quat, size: f32) -> Mat4 {
    Mat4::from_scale_rotation_translation(Vec3::splat(size), rot, at - rot * (bind * size))
}
fn elbow(a: Vec3, b: Vec3, hint: Vec3, l1: f32, l2: f32) -> Vec3 {
    let ab = b - a;
    let d = ab.length();
    let axis = ab / d;
    let tangent = (hint - axis * hint.dot(axis)).normalize_or_zero();
    let reach = (l1 * l1 - l2 * l2 + d * d) / (2. * d);
    a + axis * reach + tangent * (l1 * l1 - reach * reach).max(0.).sqrt()
}
fn swing(rot: Quat, bone: Vec3) -> Quat {
    let a = rot * (-Y);
    let b = bone.normalize();
    let axis = a.cross(b);
    Quat::from_xyzw(axis.x, axis.y, axis.z, 1. + a.dot(b)).normalize() * rot
}
fn blink(t: f32, role: Role) -> f32 {
    // Two unequal, offset intervals and the occasional quiet double blink.
    let u = (t + 3.32 * role as usize as f32).rem_euclid(10.56 + role as usize as f32 * 0.37);
    [1.68, 5.12, 5.48, 9.49]
        .into_iter()
        .map(|at| smooth(-0.060, 0., u - at) * smooth(0.112, 0.015, u - at))
        .fold(0., f32::max)
}

pub(super) fn solve(role: Role, w: &State, t: f32, neighbours: [Vec2; 3]) -> Palette {
    let mut pose = [Mat4::IDENTITY; COUNT];
    let scale = role.size();
    let phase = t + role as usize as f32 * 17.54;
    let wave = (phase * 1.46 + 0.31 * (1.12 * phase).sin()).sin();
    let (pelvis_q, mut hip_center) = pelvis(w, scale, wave);
    // Apply the yielding part once, after terrain and reach limits have been
    // resolved. It only shortens the legs, leaving both planted boots fixed.
    hip_center.y -= w.settle(0.) * scale;
    limbs(role, w, t, neighbours, &mut pose, pelvis_q, hip_center);
    pose
}
pub(super) fn soft_min(a: f32, b: f32, band: f32) -> f32 {
    let u = (1. - (a - b).abs() / band).max(0.);
    a.min(b) - band * u * u * u / 6.
}
// Delays are in seconds, evaluated from footfall phase so an out-of-order
// movie frame and the same frame in live play use the same pose.
impl State {
    // Contact starts at the heel, half a stance before the foot passes the hip.
    // Left and right strikes are separated by PI.
    fn contact(&self, delay: f32) -> f32 {
        self.step + PI * (self.half_stance - delay / self.step_seconds)
    }
    fn transfer(&self, delay: f32) -> f32 {
        (self.contact(delay) - PI * 0.395).cos() * self.moving.min(1.)
    }
    fn travel(&self) -> f32 {
        // Turning in place can shift weight without a full footfall.
        self.moving.min(1.) * smooth(0., 0.55, self.pace)
    }
    fn loading_phase(&self, delay: f32) -> f32 {
        let peak = (0.064 / self.step_seconds).clamp(0.12, 0.21);
        self.contact(delay) - PI * peak
    }
    fn compression(&self, delay: f32) -> f32 {
        0.028 * self.loading_phase(delay).cos().powi(2) * self.travel()
    }
    fn settle(&self, delay: f32) -> f32 {
        // A shorter pulse just after the broad lowering. The periodic curve
        // crosses both stride boundaries smoothly, even during a run.
        let phase = self.loading_phase(delay) - PI * 0.045;
        let depth = 0.029 + 0.07 * (self.half_stance - 0.5);
        depth * (-3.0 * phase.sin().powi(2)).exp() * self.travel()
    }
}
// Route planning samples this height too. Leave the final settling motion to solve().
pub(super) fn pelvis(w: &State, scale: f32, wave: f32) -> (Quat, Vec3) {
    let motion = w.moving.min(1.);
    let gait = w.step.sin() * w.pace.min(1.14);
    let weight = w.transfer(0.);
    let facing = Quat::from_rotation_y(w.yaw);
    let sway = w.transfer(0.024) * 0.034 + (1. - motion) * 0.018 * wave;
    // Both boot banks describe the cross slope. Share a little of it
    // between the hips instead of asking only the uphill knee to flex.
    let bank = -w.ground_normal.dot(facing * X);
    let pelvis_q = facing
        * Quat::from_rotation_y(gait * 0.101)
        * Quat::from_rotation_z(weight * 0.058 + 0.34 * bank * motion);
    let mut hip_center = w.p.extend_y(w.ground)
        + facing
            * vec3(
                sway,
                0.827 - w.compression(0.) - 0.019 * w.task,
                -0.008 * w.task,
            )
            * scale;

    // A two-link knee is very sensitive near full extension. Reserve a little
    // flexion and spread load transfer across both feet with a C2 soft minimum.
    let cap = |side: f32, ankle: Vec3| {
        let hip = pelvis_q * (0.103 * side * scale * X);
        let d2 = (hip_center.xz() + hip.xz()).distance_squared(ankle.xz());
        ankle.y + ((0.750 * scale).powi(2) - d2).max(0.).sqrt() - hip.y
    };

    let reach = soft_min(cap(1., w.feet[0].at), cap(-1., w.feet[1].at), 0.050 * scale);
    let preview = soft_min(hip_center.y, w.hip_limit, 0.045 * scale);
    let target = hip_center.y.lerp(preview, smooth(0., 0.55, motion));
    hip_center.y = soft_min(target, reach, (0.026 + 0.038 * motion) * scale);
    (pelvis_q, hip_center)
}
fn limbs(
    role: Role,
    w: &State,
    t: f32,
    neighbours: [Vec2; 3],
    pose: &mut Palette,
    pelvis_q: Quat,
    hip_center: Vec3,
) {
    let scale = role.size();
    let phase = t + role as usize as f32 * 17.54;
    let breath = (phase * 2.24).sin();
    let wave = (phase * 1.46 + 0.31 * (1.12 * phase).sin()).sin();
    let walking = w.pace.min(1.14);
    let motion = w.moving.min(1.);
    let swing_at = |delay: f32| (w.step - PI * delay / w.step_seconds).sin() * walking;
    let hem_shift = w.transfer(0.025);
    let shoulders = w.transfer(0.035);
    let hanging = w.transfer(0.094);
    // The spine and elbows absorb part of the drop. Sample the same load
    // curve at successively later times, without frame-to-frame state.
    let follow = |delay| w.compression(delay) + w.settle(delay);
    let shoulder_drop = follow(0.031);
    let spine_lag = 0.34 * (follow(0.) - shoulder_drop);
    let arm_lag = 0.32 * (shoulder_drop - follow(0.079));
    let facing = Quat::from_rotation_y(w.yaw);
    pose[Pelvis as usize] = joint(Y * 0.846, hip_center, pelvis_q, scale);
    for (j, (side, thigh, shin, foot, hem)) in [
        (1., ThighL, ShinL, FootL, HemL),
        (-1., ThighR, ShinR, FootR, HemR),
    ]
    .into_iter()
    .enumerate()
    {
        let pivot = vec3(side * 0.103, 0.846, 0.);
        let hip = pose[Pelvis as usize].transform_point3(pivot);
        let ankle = w.feet[j];
        let forward = facing * Z + ankle.rot * Z + facing * (X * 0.14 * side);
        let knee = elbow(hip, ankle.at, forward, 0.395 * scale, 0.361 * scale);
        let thigh_q = swing(facing, knee - hip);
        pose[thigh as usize] = joint(pivot, hip, thigh_q, scale);
        pose[shin as usize] = joint(
            pivot - 0.395 * Y,
            knee,
            swing(facing, ankle.at - knee),
            scale,
        );
        pose[foot as usize] = joint(pivot - 0.756 * Y, ankle.at, ankle.rot, scale);
        let tilt = (knee - hip).dot(facing * Z) / (0.395 * scale);
        let fold = -0.48 * tilt + 0.057 + 0.05 * side * hem_shift + 0.014 * (phase * 2.3).sin();
        pose[hem as usize] = joint(
            pivot,
            hip,
            facing * Quat::from_rotation_x(fold) * Quat::from_rotation_z(0.023 * side * motion),
            scale,
        );
    }

    let load = role == Role::Farmer;
    let busy = match role {
        Role::Herbalist => 0.123,
        Role::Carrier => 0.185,
        Role::Farmer => 0.145,
    } * w.task;
    let grade = -w.ground_normal.dot(facing * Z);
    let lean = 0.026 + walking * 0.034 + busy + 0.34 * w.settle(0.035) + 0.19 * grade * w.travel()
        - if load { 0.093 } else { 0. };
    // Counter-rotate the shoulders. Keep the two-handed carry quieter.
    let twist = 0.034 * wave + 0.13 * w.ahead - swing_at(0.028) * if load { 0.029 } else { 0.068 };
    let spine = pose[Pelvis as usize].transform_point3(Y * 1.005)
        + Y * (0.0054 * breath + scale * spine_lag);
    // Move the upper body part of the way towards the loaded boot. Measure
    // from the rotated waist so an uphill hip cannot push the chest downhill.
    let support = w.feet[1].at.lerp(w.feet[0].at, 0.5 + 0.5 * shoulders);
    let balance = hip_center.lerp(support, if load { 0.19 } else { 0.27 });
    let tilt = (spine - balance).dot(facing * X) / ((1.42 - 1.005) * scale);
    let bank = tilt.clamp(-0.09, 0.09) * w.travel();
    let chest_q = facing
        * Quat::from_rotation_y(twist)
        * Quat::from_rotation_x(lean)
        * Quat::from_rotation_z(bank - 0.032 * w.ahead);
    let chest = joint(Y * 1.005, spine, chest_q, scale);
    pose[Chest as usize] = chest;
    // A brief glance across the square and a nod to a neighbour within view.
    let mut glance = 0.;
    let mut greeting = 0.;
    for (j, other) in neighbours.iter().enumerate() {
        if role as usize == j {
            continue;
        }
        let to = *other - w.p;
        let turn = wrap(angle(to) - w.yaw);
        let see = smooth(4.45, 2., to.length()) * smooth(2.53, 0.96, turn.abs());
        glance += turn.clamp(-0.66, 0.66) * see;
        greeting += see;
    }
    let scan = 0.12 * (0.92 * phase).sin() + 0.16 * wave * (1. - walking * 0.60);
    let look = (0.51 * w.ahead + scan + glance).clamp(-0.67, 0.67);
    let nod = w.task * 0.38
        + 0.38 * w.settle(0.062)
        + greeting * 0.069 * (phase * 5.34).sin()
        + 0.029 * (phase * 1.65).sin();
    let neck = Y * 1.42;
    let head_q = facing
        * Quat::from_rotation_y(look)
        * Quat::from_rotation_x(nod - 0.02)
        * Quat::from_rotation_z(-0.033 * wave - 0.017 * w.transfer(0.060));
    let head = joint(neck, chest.transform_point3(neck), head_q, scale);
    pose[Head as usize] = head;
    let close = blink(t, role);
    pose[Blink as usize] = head
        * Mat4::from_translation(vec3(0., 1.54 - 0.003 * close, -0.001 * close))
        * Mat4::from_scale(vec3(1., 1. - 0.92 * close, 1.))
        * Mat4::from_translation(-1.54 * Y);
    let knot = vec3(-0.133, 1.328, 0.117);
    let braid = Quat::from_rotation_z(-0.037 * wave + 0.098 * hanging)
        * Quat::from_rotation_x(-0.093 * swing_at(0.086) - 0.028);
    pose[Braid as usize] = joint(knot, chest.transform_point3(knot), chest_q * braid, scale);

    let crate_at = chest.transform_point3(vec3(
        0.,
        0.939 + arm_lag + 0.005 * hanging * hanging - 0.089 * w.task,
        0.383,
    ));
    let load_q = facing
        * Quat::from_rotation_y(0.62 * twist)
        * Quat::from_rotation_x(-0.037 + 0.014 * hanging + 0.082 * w.task)
        * Quat::from_rotation_z(-0.011 * hanging);
    if load {
        pose[Load as usize] = joint(Vec3::ZERO, crate_at, load_q, scale);
    }
    for (side, upper, fore, hand) in [(1., UpperL, ForeL, HandL), (-1., UpperR, ForeR, HandR)] {
        let pivot = vec3(0.194 * side, 1.301, 0.);
        let shoulder = chest.transform_point3(pivot);
        let carrying = side > 0.;
        let swing_arm = side * swing_at(0.032);
        let (elbow, wrist, hand_q, up_q, fore_q) = if load {
            let wrist = crate_at + load_q * vec3(side * 0.278, 0.082, 0.) * scale;
            let elbow = elbow(
                shoulder,
                wrist,
                chest_q * vec3(side * 0.51, -1., -0.51),
                0.305 * scale,
                0.258 * scale,
            );
            (
                elbow,
                wrist,
                load_q,
                swing(chest_q, elbow - shoulder),
                swing(chest_q, wrist - elbow),
            )
        } else {
            let (spread, raise, bend) = match (role, carrying) {
                (Role::Herbalist, true) => (
                    0.607,
                    0.215 + 0.084 * swing_arm,
                    1.56 + 0.059 * wave + 3.5 * arm_lag,
                ),
                (Role::Carrier, true) => (
                    0.33,
                    -0.042 + 0.09 * swing_arm + 0.34 * w.task,
                    0.19 + 0.21 * w.task + 2.6 * arm_lag,
                ),
                _ => (
                    0.207 + 0.027 * wave,
                    -0.124 + 0.349 * swing_arm,
                    0.273 + 0.113 * swing_arm + 0.12 * w.task,
                ),
            };
            let up = chest_q * Quat::from_rotation_z(spread * side) * Quat::from_rotation_x(-raise);
            let forearm = if carrying && role == Role::Herbalist {
                chest_q * Quat::from_rotation_y(-0.68) * Quat::from_rotation_x(-raise - bend)
            } else {
                chest_q
                    * Quat::from_rotation_z((spread - 0.16) * side)
                    * Quat::from_rotation_x(-raise - bend)
            };
            let elbow = shoulder - up * Y * (0.305 * scale);
            let wrist = elbow - forearm * Y * (0.258 * scale);
            let palm = if carrying && role == Role::Carrier {
                facing * Quat::from_rotation_x(-0.085 * swing_arm - 0.35 * w.task)
            } else if carrying {
                forearm * Quat::from_rotation_x(0.54) * Quat::from_rotation_y(-0.73)
            } else {
                forearm * Quat::from_rotation_x(0.029)
            };
            if carrying {
                let delayed = swing_at(0.096);
                let (origin, pitch, bank) = if role == Role::Carrier {
                    (
                        wrist - palm * Y * (0.082 * scale),
                        -0.147 * delayed + 0.032 * wave + 0.12 * w.task,
                        0.033 + 0.066 * hanging,
                    )
                } else {
                    (
                        elbow.lerp(wrist, 0.39) + Y * 0.050 * scale,
                        -0.093 * delayed + 0.017 * wave,
                        -0.054 + 0.051 * hanging,
                    )
                };
                let turn = if role == Role::Carrier {
                    palm
                } else {
                    facing * Quat::from_rotation_y(-0.26 + twist)
                };
                pose[Load as usize] = joint(
                    Vec3::ZERO,
                    origin,
                    turn * Quat::from_rotation_x(pitch) * Quat::from_rotation_z(bank),
                    scale,
                );
            }
            (elbow, wrist, palm, up, forearm)
        };
        pose[upper as usize] = joint(pivot, shoulder, up_q, scale);
        pose[fore as usize] = joint(pivot - 0.305 * Y, elbow, fore_q, scale);
        pose[hand as usize] = joint(pivot - 0.563 * Y, wrist, hand_q, scale);
    }
}
