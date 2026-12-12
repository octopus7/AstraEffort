//! Repeated meshes keep one vertex range and a compact transform per copy.
//! The first instance (index zero) is the untransformed base of each exhibit.
use crate::mesh::Mesh;
use glam::*;

#[repr(C)]
#[derive(Clone, Copy, Debug, bytemuck::Pod, bytemuck::Zeroable)]
pub struct Placement {
    pub origin_scale: Vec4,
    pub rotation: Quat,
    pub tint: Vec4,
}

impl Placement {
    pub const IDENTITY: Self = Self {
        origin_scale: Vec4::W,
        rotation: Quat::IDENTITY,
        tint: Vec4::ONE,
    };

    pub fn transform(&self, p: Vec3) -> Vec3 {
        self.origin_scale.xyz() + (self.rotation * p) * self.origin_scale.w
    }
}

pub struct Batch {
    pub mesh: Mesh,
    pub copies: Vec<Placement>,
}

// Camera number and placement number travel in WGPU's first_instance.
// A draw never crosses a camera boundary. No per-copy bind group is needed.
pub const SLOT_STRIDE: u32 = 1 << 24;

/// Project a conservative bounds box per plant rather than duplicating all
/// the geometry on the CPU. Rendering still uses every blade and stem.
impl Batch {
    pub fn add_bounds(&self, points: &mut Vec<Vec3>) {
        let mut lo = Vec3::splat(f32::MAX);
        let mut hi = -lo;
        let mut flex = 0.0_f32;
        for v in &self.mesh.vertices {
            let p = Vec3::from(v.p);
            lo = lo.min(p);
            hi = hi.max(p);
            if v.motion[0] == -6. {
                flex = flex.max(v.motion[2]);
            }
        }
        // Corresponds to the maximum arc displacement at full gust.
        let swing = hi.y * flex * 1.16;
        let pad = vec3(swing, 0.1 * swing, 0.57 * swing);
        for p in &self.copies {
            for x in [lo.x, hi.x] {
                for y in [lo.y, hi.y] {
                    for z in [lo.z, hi.z] {
                        let q = p.transform(vec3(x, y, z));
                        let reach = pad * p.origin_scale.w;
                        points.push(q + reach);
                        points.push(q - reach);
                    }
                }
            }
        }
    }
}
