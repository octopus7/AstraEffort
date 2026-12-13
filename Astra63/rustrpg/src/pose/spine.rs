//! The mesh is in the same bind space as its exported part pivots. Bone
//! matrices below transform that space to world space, including pivot offsets.
use super::{move_to, rot};
use crate::world::Model;
use glam::{Mat4, Vec3, vec3};

#[derive(Clone, Copy)]
pub(super) struct Spine {
    pub pelvis: Mat4,
    pub waist: Mat4,
    pub chest: Mat4,
    pub neck: Mat4,
    pub shoulders: [Mat4; 2],
}

#[derive(Default)]
pub(super) struct Posture {
    pub pelvis: Vec3,
    pub lumbar: Vec3,
    pub ribs: Vec3,
    pub neck: Vec3,
    pub shoulders: [Vec3; 2],
}

fn bend(parent: Mat4, pivot: Vec3, angles: Vec3) -> Mat4 {
    parent * move_to(pivot) * rot(angles.x, angles.y, angles.z) * move_to(-pivot)
}

impl Spine {
    pub fn solve(model: &Model, base: Mat4, pose: Posture) -> Self {
        let hip = (model["thigh_l"].pivot + model["thigh_r"].pivot) * 0.5;
        let belt = model["body"].pivot;
        let collar = model["head"].pivot;
        let pelvis = bend(base, hip, pose.pelvis);
        let waist = bend(pelvis, belt.lerp(hip, 0.21), pose.lumbar);
        let chest = bend(waist, belt.lerp(collar, 0.37), pose.ribs);
        let neck = bend(chest, collar - Vec3::Y * 0.046, pose.neck);
        let shoulders = std::array::from_fn(|i| {
            let arm = model[["arm_l", "arm_r"][i]].pivot;
            let clavicle = vec3(arm.x * 0.17, arm.y + 0.021, arm.z);
            bend(chest, clavicle, pose.shoulders[i])
        });
        Self {
            pelvis,
            waist,
            chest,
            neck,
            shoulders,
        }
    }

    // Keep this order in sync with skin_pose in actors.wgsl.
    pub fn palette(self) -> [Mat4; 6] {
        [
            self.pelvis,
            self.waist,
            self.chest,
            self.neck,
            self.shoulders[0],
            self.shoulders[1],
        ]
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn bind_and_bent_chains_keep_every_pivot_connected() {
        let world = crate::world::World::new();
        for model in [&world.actors[0], &world.actors[4]] {
            let base = move_to(vec3(2., 0.1, -5.)) * rot(0., 1.3, 0.);
            for m in Spine::solve(model, base, Posture::default()).palette() {
                assert!(m.abs_diff_eq(base, 0.00001));
            }
            let s = Spine::solve(
                model,
                base,
                Posture {
                    pelvis: vec3(0.05, 0.26, -0.1),
                    lumbar: vec3(-0.3, 0.31, 0.1),
                    ribs: vec3(0.24, -0.55, 0.05),
                    neck: Vec3::X * 0.16,
                    shoulders: [Vec3::Y * 0.2, Vec3::Z * -0.21],
                },
            );
            for m in s.palette() {
                assert!((m.determinant() - 1.).abs() < 1e-5);
            }
            let neck = model["head"].pivot - Vec3::Y * 0.046;
            assert!(
                s.chest
                    .transform_point3(neck)
                    .distance(s.neck.transform_point3(neck))
                    < 0.00001
            );
            for (i, arm) in ["arm_l", "arm_r"].iter().enumerate() {
                let p = model[*arm].pivot;
                let pivot = vec3(p.x * 0.17, p.y + 0.021, p.z);
                assert!(
                    s.chest
                        .transform_point3(pivot)
                        .distance(s.shoulders[i].transform_point3(pivot))
                        < 0.00001
                );
            }
        }
    }
}
