//! The guardian and its carried boulder share one animation, right up to
//! the release point that the simulation uses for the ballistic arc.
use super::{Rig, smooth};
use crate::game::{Enemy, forward};
use glam::{Mat4, Quat, Vec3, vec3};

pub struct Carry {
    pub base: Vec3,
    pub scale: f32,
    pub yaw: f32,
    pub lean: f32,
    grip: f32,
}
impl Carry {
    pub fn for_enemy(e: &Enemy) -> Option<Self> {
        if !e.throw || !e.alive() || (e.wind <= 0. && e.recover <= 0.) {
            return None;
        }
        let t = 1. - e.wind / e.kind.windup();
        let lift = smooth((t - 0.05) / 0.73);
        let overhead = smooth((t - 0.44) / 0.38);
        let release = smooth((t - 0.84) / 0.16);
        let reach = 1.88 + 0.32 * (lift * std::f32::consts::PI).sin() - overhead * 2.02;
        let base = e.p + Vec3::Y * (0.12 + 4.44 * lift) + forward(e.yaw) * reach;
        let grip = smooth(t / 0.22)
            * if e.wind > 0. {
                1.
            } else {
                smooth(e.recover / 0.42)
            };
        let lean = -0.41 * smooth(t / 0.19) * (1. - lift) + 0.17 * overhead - 0.31 * release;
        Some(Self {
            base: base.lerp(e.release(), release),
            scale: 1.56 * (0.06 + 0.94 * smooth(t / 0.23)),
            yaw: -e.yaw,
            lean: lean * grip - 0.31 * grip * (1. - grip),
            grip,
        })
    }

    /// Solve the elbow along the outward pole, then rotate both joints in
    /// parent space. The authored wrist and finger geometry move as one fist.
    pub(super) fn arm(
        &self,
        rig: &mut Rig<'_>,
        body: Mat4,
        side: f32,
        names: [&str; 3],
        rest: [Mat4; 2],
    ) {
        let [arm, fore, palm] = names;
        let shoulder = rig.model[arm].pivot;
        let elbow = rig.model[fore].pivot;
        let hand = rig.model[palm].pivot + vec3(0., -0.462, -0.06);
        let facing = Mat4::from_rotation_y(self.yaw);
        let outside = facing.transform_vector3(Vec3::X * side);
        let goal = self.base
            + facing.transform_vector3(vec3(side * 0.93 - 0.046, 0.29, 0.12)) * self.scale;
        let a = body.transform_point3(shoulder);
        let dir = (goal - a).normalize_or(Vec3::Y);
        let l1 = shoulder.distance(elbow);
        let l2 = elbow.distance(hand);
        let d = a
            .distance(goal)
            .clamp((l1 - l2).abs() + 0.001, l1 + l2 - 0.001);
        let along = (l1 * l1 - l2 * l2 + d * d) / (2. * d);
        let radial = (l1 * l1 - along * along).max(0.).sqrt();
        let pole = outside - Vec3::Y * 0.46 + facing.z_axis.truncate() * 0.23;
        let b = a + dir * along + (pole - dir * dir.dot(pole)).normalize_or(outside) * radial;
        let aim = |parent: Mat4, bind: Vec3, v: Vec3, initial: Mat4| {
            let local = parent
                .inverse()
                .transform_vector3(v)
                .normalize_or(Vec3::NEG_Y);
            let delta = Quat::from_rotation_arc(bind.normalize(), local);
            Mat4::from_quat(Quat::from_mat4(&initial).slerp(delta, self.grip))
        };
        let upper = rig.joint(arm, body, aim(body, elbow - shoulder, b - a, rest[0]));
        let lower = rig.joint(
            fore,
            upper,
            aim(upper, hand - elbow, a + dir * d - b, rest[1]),
        );
        rig.joint(palm, lower, Mat4::IDENTITY);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::game::Kind;
    #[test]
    fn held_rock_reaches_launch_point_continuously() {
        let mut e = Enemy::new(Kind::Golem, vec3(2., 0., 3.), 0, 3);
        e.yaw = 0.73;
        e.throw = true;
        let mut prev = None;
        for i in 0..=160 {
            e.wind = e.kind.windup() * (1. - i as f32 / 160.);
            if i == 160 {
                e.recover = 0.45;
            }
            let held = Carry::for_enemy(&e).unwrap();
            if let Some(p) = prev {
                assert!(held.base.distance(p) < 0.085);
            }
            prev = Some(held.base);
        }
        assert!(prev.unwrap().distance(e.release()) < 1e-5);
    }
}
