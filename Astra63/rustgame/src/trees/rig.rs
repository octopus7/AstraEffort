use glam::*;
use std::f32::consts::TAU;

/// A full turn and a half captures both the initial response and the recoil.
/// Samples are taken at fixed *physical* lags, independent of playback FPS.
const TAPS: usize = 11;

struct Response {
    dt: f32,
    gains: [f32; TAPS],
}

impl Response {
    fn new(frequency: f32, damping: f32) -> Self {
        // Integrate the impulse response of x'' + 2zw x' + w²x = w²F
        // exactly over each bin by differencing the analytic step response.
        // Use its full remaining integral for the very last bin (unit DC gain).
        let wd = (1.0 - damping * damping).sqrt();
        let step = |phase: f32| {
            let (s, c) = (phase * wd).sin_cos();
            1.0 - (-damping * phase).exp() * (c + s * damping / wd)
        };
        let phase = 1.5 * TAU / TAPS as f32;
        let gains = std::array::from_fn(|i| {
            let t = phase * i as f32;
            let end = if i == TAPS - 1 { 1.0 } else { step(t + phase) };
            end - step(t)
        });
        Self {
            dt: phase / (frequency * TAU),
            gains,
        }
    }
}

pub(super) enum Wood {
    Trunk,
    Limb,
    Bough,
    Shoot,
}

struct Bone {
    parent: usize,
    pivot: Vec3,
    tip: Vec3,
    lever: Vec3,
    phase: f32,
    response: Response,
}

#[derive(Default)]
pub struct Forest {
    // Shader slot zero is fixed soil and root wood. All other slots are
    // one-based and topologically ordered from trunk to fine shoots.
    bones: Vec<Bone>,
}

impl Forest {
    pub(super) fn link(
        &mut self,
        parent: usize,
        pivot: Vec3,
        tip: Vec3,
        radius: f32,
        wood: Wood,
    ) -> usize {
        let arm = tip - pivot;
        let length = arm.length();
        debug_assert!(length > 1e-4 && parent <= self.bones.len());
        let (hz, damping, flexibility, ref_radius) = match wood {
            Wood::Trunk => (0.72, 0.62, 0.0014, 0.31),
            Wood::Limb => (1.12, 0.52, 0.0039, 0.155),
            Wood::Bough => (1.70, 0.48, 0.0072, 0.074),
            Wood::Shoot => (2.50, 0.42, 0.016, 0.025),
        };
        let slender = (ref_radius / radius).sqrt().clamp(0.75, 1.33);
        let leverage = (length * 1.4).sqrt().clamp(0.64, 1.25) * slender;
        let phase = pivot.dot(vec3(5.07, 3.24, -4.17)) + tip.dot(vec3(1.7, 0.4, 0.31));
        let response = Response::new(hz * (1.0 + phase.sin() * 0.13) / leverage, damping);
        // The center of pressure sits slightly above the axis of the wood.
        let lever = (arm / length + Vec3::Y * 0.22) * (flexibility * leverage);
        self.bones.push(Bone {
            parent,
            pivot,
            tip,
            lever,
            phase,
            response,
        });
        assert!(self.bones.len() < 4096);
        self.bones.len()
    }

    pub fn pose(&self, seconds: f32) -> Vec<Mat4> {
        let mut pose = Vec::with_capacity(self.bones.len() + 1);
        pose.push(Mat4::IDENTITY);
        for b in &self.bones {
            let parent = pose[b.parent];
            let mut load = Vec3::ZERO;
            let sample = b.pivot.lerp(b.tip, 0.83);
            let mut t = seconds - b.response.dt * 0.5;
            for gain in b.response.gains {
                let gust = crate::wind(sample, t);
                let speed = gust.length();
                // Small crosswind eddies, carried by the same incident flow.
                let side = Vec3::Y.cross(gust);
                let eddy = (b.phase + t * 5.3 + 1.35 * speed).sin();
                load += (gust + side * (0.18 * eddy)) * (gain * (0.56 + 0.27 * speed));
                t -= b.response.dt;
            }
            let local_load = Mat3::from_mat4(parent).transpose() * load;
            let bend = Quat::from_scaled_axis(b.lever.cross(local_load));
            // Pivot and endpoint are both in bind space. The child inherits
            // the complete FK chain and rotates about its own branch collar.
            let local = Mat4::from_rotation_translation(bend, b.pivot - bend * b.pivot);
            pose.push(parent * local);
        }
        pose
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::mesh::{Mat, Mesh};

    #[test]
    fn damped_recoil() {
        for damping in [0.42, 0.48, 0.52, 0.62] {
            let g = Response::new(1.7, damping).gains;
            assert!((g.iter().sum::<f32>() - 1.0).abs() < 1e-6);
            assert!(g[0] > 0.0 && g[1] > g[0]);
            assert!(g.iter().any(|&k| k < -0.01));
        }
    }

    #[test]
    fn brookside_chimney_sightline() {
        let mut mesh = Mesh::default();
        let rig = crate::trees::build(&mut mesh);
        // Project the western edge of the oak onto the cottage stack's
        // center plane. Leave space for the half-width of the cap and flutter.
        let eye = crate::camera::preset(8).eye();
        let stack = crate::terrain::FLUE;
        let triangles = mesh
            .vertices
            .as_chunks::<3>()
            .0
            .iter()
            .filter(|tri| {
                tri.iter()
                    .any(|v| (4.5..8.7).contains(&v.p[0]) && v.p[1] > 2.7 && v.p[2].abs() < 3.0)
            })
            .collect::<Vec<_>>();
        assert!(!triangles.is_empty());
        for frame in (0..crate::camera::FRAMES).step_by(20) {
            let mats = rig.pose(frame as f32 / 60.);
            for tri in &triangles {
                let mut low = Vec2::splat(f32::INFINITY);
                let mut high = Vec2::splat(f32::NEG_INFINITY);
                for v in *tri {
                    let [a, b, w, _] = v.motion;
                    let q = Vec3::from_array(v.p);
                    let p = mats[a as usize]
                        .transform_point3(q)
                        .lerp(mats[b as usize].transform_point3(q), w);
                    let r = eye + (p - eye) * ((stack.z - eye.z) / (p.z - eye.z));
                    low = low.min(r.xy());
                    high = high.max(r.xy());
                }
                assert!(
                    low.x > stack.x + 0.47
                        || high.x < stack.x - 0.47
                        || low.y > stack.y + 0.12
                        || high.y < 3.5,
                    "branch {:?} enters chimney frame {frame} at {low:?}..{high:?}",
                    rig.bones[tri[0].motion[0] as usize - 1].tip
                );
            }
        }
    }

    #[test]
    fn attachment_and_bone_lengths() {
        let mut mesh = Mesh::default();
        let rig = crate::trees::build(&mut mesh);
        let mut max_gap = 0.0_f32;
        let mut max_stretch = 0.0_f32;
        let mut max_motion = 0.0_f32;
        let mut max_step = 0.0_f32;
        let mut last = rig.pose(0.0);
        assert_eq!(rig.bones.len() + 1, last.len());
        assert!(last.len() < 4097 && last.len() > 1);
        let trees = rig.bones.iter().filter(|b| b.parent == 0).count();
        for (slot, bone) in rig.bones.iter().enumerate() {
            assert!(bone.parent <= slot);
            if bone.parent > 0 {
                assert_eq!(bone.pivot, rig.bones[bone.parent - 1].tip);
            }
        }
        for v in &mesh.vertices {
            let [a, b, w, flutter] = v.motion;
            for joint in [a, b] {
                assert!(joint >= 0.0 && joint.fract() == 0.0 && (joint as usize) < last.len());
            }
            assert!((0.0..=1.0).contains(&w));
            if a != b {
                assert!(b > 0.0);
                assert_eq!(rig.bones[b as usize - 1].parent, a as usize);
            }
            assert!((0.0..=0.019).contains(&flutter));
            if v.pigment[3] != Mat::Leaf as u8 || v.uv[1] <= 0.0 {
                assert_eq!(flutter, 0.0);
            }
            if v.pigment[3] == Mat::Leaf as u8 {
                assert!(v.uv.into_iter().all(|x| (0.0..=1.0).contains(&x)));
            }
            assert!(v.uv.into_iter().chain(v.p).all(f32::is_finite));
            assert!((Vec3::from_array(v.n).length() - 1.0).abs() < 1e-4);
        }
        let frames = crate::camera::FRAMES;
        let mut samples = vec![];
        for frame in 0..frames {
            let pose = rig.pose(frame as f32 / 60.0);
            assert_eq!(pose[0], Mat4::IDENTITY);
            for (i, bone) in rig.bones.iter().enumerate() {
                let m = pose[i + 1];
                assert!(m.is_finite() && (m.determinant() - 1.0).abs() < 1e-4);
                let p = m.transform_point3(bone.pivot);
                let tip = m.transform_point3(bone.tip);
                max_gap = max_gap.max(p.distance(pose[bone.parent].transform_point3(bone.pivot)));
                max_stretch =
                    max_stretch.max((p.distance(tip) - bone.pivot.distance(bone.tip)).abs());
                max_motion = max_motion.max(tip.distance(bone.tip));
                max_step = max_step.max(tip.distance(last[i + 1].transform_point3(bone.tip)));
            }
            if frame % 60 == 0 {
                samples.push(pose.clone());
            }
            last = pose;
        }
        // Arbitrary seeking or different intermediate display rates give
        // exactly the same physics at the same point on the timeline.
        for (i, sample) in samples.iter().enumerate().rev() {
            let frame = i * 30;
            assert_eq!(&rig.pose(frame as f32 / 30.0), sample);
        }
        eprintln!(
            "{trees} trees, {} triangles, {} animated bones, {frames} frames, maximum collar gap {max_gap:.8} m, length error {max_stretch:.8} m, displacement {max_motion:.4} m, frame step {max_step:.4} m",
            mesh.vertices.len() / 3,
            rig.bones.len()
        );
        assert!(max_gap < 2e-5 && max_stretch < 2e-5);
        assert!(max_motion > 0.015 && max_motion < 0.46 && max_step < 0.025);
    }
}
