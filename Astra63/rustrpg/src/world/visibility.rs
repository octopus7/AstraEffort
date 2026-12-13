//! Compact instance ranges for the player camera and shadow caster volume.
//! A tree behind the player can still shade the ground in front of her.
use super::{Batch, Transform, Vertex};
use glam::{Mat4, Vec3, Vec4};
use std::ops::Range;

pub(super) struct Bounds {
    center: Vec3,
    half: Vec3,
}
impl Bounds {
    pub(super) fn fit(vertices: &[Vertex]) -> Self {
        let mut min = Vec3::INFINITY;
        let mut max = Vec3::NEG_INFINITY;
        for vertex in vertices {
            let p = Vec3::from(vertex.pos);
            min = min.min(p);
            max = max.max(p);
        }
        Self {
            center: (min + max) * 0.5,
            half: (max - min) * 0.5,
        }
    }
    fn place(&self, instance: &Transform) -> Self {
        let mat = Mat4::from_cols_array(&instance.m);
        // Enclose the vertex shader's wind, shock waves and loose cloth.
        let pad = match instance.info[0] as u8 {
            11 => 1.42,
            2 | 3 | 4 | 8 => 0.88,
            _ => 0.07,
        };
        Self {
            center: mat.transform_point3(self.center),
            half: (mat.x_axis.abs() * self.half.x
                + mat.y_axis.abs() * self.half.y
                + mat.z_axis.abs() * self.half.z)
                .truncate()
                + Vec3::splat(pad),
        }
    }
}

struct Frustum([Vec4; 6]);
impl Frustum {
    fn new(clip: Mat4) -> Self {
        let [x, y, z, w] = clip.transpose().to_cols_array_2d().map(Vec4::from);
        // WebGPU clip depth lies between zero and W.
        Self([w + x, w - x, w + y, w - y, z, w - z])
    }
    fn sees(&self, bounds: Bounds) -> bool {
        let c = bounds.center.extend(1.);
        self.0
            .iter()
            .all(|plane| plane.dot(c) + plane.truncate().abs().dot(bounds.half) >= 0.)
    }
}

#[derive(Default)]
pub struct DrawList {
    pub instances: Vec<Transform>,
    pub ranges: [Vec<Range<u32>>; 2],
}
impl DrawList {
    pub fn update(&mut self, batches: &[Batch], view: Mat4, light: Mat4) {
        self.instances.clear();
        for (pass, matrix) in [view, light].into_iter().enumerate() {
            let frustum = Frustum::new(matrix);
            let ranges = &mut self.ranges[pass];
            ranges.clear();
            for b in batches {
                let start = self.instances.len() as u32;
                if pass == 0 || b.shadows {
                    self.instances.extend(
                        b.instances
                            .iter()
                            .filter(|instance| frustum.sees(b.bounds.place(instance)))
                            .copied(),
                    );
                }
                ranges.push(start..self.instances.len() as u32);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use glam::vec3;

    #[test]
    fn near_plane_and_rotated_instances() {
        let frustum = Frustum::new(Mat4::IDENTITY);
        let local = Bounds {
            center: Vec3::ZERO,
            half: vec3(1.5, 0.12, 0.1),
        };
        let visible = |x, z, angle| {
            frustum.sees(local.place(&Transform::new(
                Mat4::from_translation(vec3(x, 0., z)) * Mat4::from_rotation_y(angle),
                5.,
                1.,
                0.,
            )))
        };
        assert!(!visible(0., -0.5, 0.));
        assert!(visible(0., -0.5, std::f32::consts::FRAC_PI_2));
        assert!(visible(2., 0.5, 0.));
        assert!(!visible(2., 0.5, std::f32::consts::FRAC_PI_2));
        assert!(!visible(0., 1.5, 0.));
    }
}
