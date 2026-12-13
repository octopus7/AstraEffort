//! Two-bone arm solve against the exported joint lengths. Both wrists drive the
//! same crescent and energy strand used by the preview and the playing hero.
use super::{Hero, Mat4, Rig, Vec3, move_to, rot, vec3};
use glam::Quat;

fn arm(rig: &mut Rig<'_>, body: Mat4, names: [&str; 3], target: Vec3, pole: Vec3) -> Vec3 {
    let [upper, fore, hand] = names;
    let [a, b, c] = names.map(|s| rig.model[s].pivot);
    let start = body.transform_point3(a);
    let u = b.distance(a);
    let v = c.distance(b);
    let d = (target - start)
        .length()
        .clamp((u - v).abs() + 0.002, u + v - 0.001);
    let forward = (target - start).normalize_or(Vec3::NEG_Y);
    let bend = (pole - forward * pole.dot(forward)).normalize_or(Vec3::X);
    let x = (u * u - v * v + d * d) / (2. * d);
    let elbow = start + forward * x + bend * (u * u - x * x).max(0.).sqrt();
    let wrist = start + forward * d;
    let mut basis = body;
    basis.w_axis = glam::Vec4::W;
    let segment = |from: Vec3, to: Vec3, origin: Vec3, tip: Vec3| {
        let axis = body.transform_vector3(to - from).normalize();
        let desired = (tip - origin).normalize();
        let rot = Quat::from_rotation_arc(axis, desired);
        move_to(origin) * Mat4::from_quat(rot) * basis * move_to(-from)
    };
    let upper_m = segment(a, b, start, elbow);
    let fore_m = segment(b, c, elbow, wrist);
    rig.emit(upper, upper_m);
    rig.emit(fore, fore_m);
    rig.emit(hand, fore_m);
    fore_m.transform_point3(c + vec3(c.x.signum() * 0.011, -0.065, -0.023))
}

pub(super) fn pose(
    rig: &mut Rig<'_>,
    h: &Hero,
    root: Mat4,
    shoulders: [Mat4; 2],
    gait: f32,
    breath: f32,
) -> (Mat4, Vec3) {
    let t = if h.swing > 0. { h.progress() } else { 0. };
    let super::combat::Draw { lift, pull, follow } = super::combat::Draw::sample(t);
    let guard = h.motion.guard;
    let hand = |idle: Vec3, draw: Vec3| root.transform_point3(idle.lerp(draw, lift));
    let left = hand(
        vec3(
            -0.393 + guard * 0.17,
            0.758 + 0.022 * breath + guard * 0.26,
            -0.18 - 0.21 * gait - guard * 0.23,
        ),
        vec3(
            -0.059 - 0.034 * follow,
            1.163 - 0.055 * follow,
            -0.56 + 0.038 * follow,
        ),
    );
    let grip = arm(
        rig,
        shoulders[0],
        ["arm_l", "fore_l", "hand_l"],
        left,
        root.transform_vector3(vec3(-1., -0.38, 0.)),
    );
    let right = hand(
        vec3(
            0.301,
            0.724 + 0.024 * breath + 0.19 * guard,
            -0.10 + 0.23 * gait - 0.23 * guard,
        ),
        vec3(
            0.112 + 0.087 * follow,
            1.192 - 0.045 * follow,
            -0.256 + 0.206 * pull + 0.35 * follow,
        ),
    );
    let fingers = arm(
        rig,
        shoulders[1],
        ["arm_r", "fore_r", "hand_r"],
        right,
        root.transform_vector3(vec3(0.95, -0.43, 0.56)),
    );
    let crescent = move_to(grip)
        * Mat4::from_rotation_y(-h.pose_yaw())
        * rot(
            0.07 * (1. - lift),
            0.96 * (1. - lift),
            0.08 + 0.045 * breath + 0.14 * follow,
        );
    rig.emit("crescent", crescent);
    let center = crescent.transform_point3(Vec3::Z * 0.14);
    (crescent, center.lerp(fingers, pull))
}
