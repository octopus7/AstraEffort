//! Individual specimens keep the original metre coordinates. The gallery
//! projects them independently, without modifying vertices or joint pivots.
use crate::{air, buildings, hills, instances::Batch, meadow, mesh::*, riverbed, trees};

use glam::*;

pub const TABS: [&str; 20] = [
    "Selection",
    "Trees",
    "Meadow",
    "River",
    "Structures",
    "Objects",
    "Details",
    "Crops",
    "Travel",
    "Workshop",
    "Harbor",
    "Street",
    "Harvest",
    "Cafe",
    "Retro",
    "Garden",
    "Farm",
    "Grove",
    "Transit",
    "Carnival",
];
pub const PAGE: usize = 8;
pub const MODES: [&str; 7] = [
    "Shaded",
    "Wireframe",
    "Clay",
    "UV grid",
    "Albedo",
    "Light",
    "Occlusion",
];

/// Source position and reach, followed by colour and flicker amplitude.
pub type LightClip = fn(f32, f32) -> (Vec4, Vec4);
/// One self-contained, unshadowed emitter for a lit prop. Its radius and
/// position share the object's metre coordinates.
pub struct Emitter {
    pub source: Vec4,
    pub radiance: Vec4,
    pub joint: Option<usize>,
    drive: Option<LightClip>,
}
/// Append joint transforms in a fixed order for a given time and action phase.
/// Like wind-skinned trees, prop rigs use one pose for geometry and shadows.
pub type Clip = fn(f32, f32, &mut Vec<Mat4>);
pub struct Model {
    pub name: String,
    pub emitter: Option<Emitter>,
    pub mesh: Mesh,
    pub sweep: Vec<Vec3>,
    clip: Option<Clip>,
    pub batches: Vec<Batch>,
    pub yaw: f32,
    pub pitch: f32,
    pub floor: Option<f32>,
    pub interaction: Option<[&'static str; 2]>,
    pub cycle_seconds: Option<f32>,
}

impl Model {
    pub fn new(name: impl Into<String>, mesh: Mesh) -> Self {
        Self {
            name: name.into(),
            emitter: None,
            sweep: Vec::new(),
            clip: None,
            mesh,
            batches: Vec::new(),
            yaw: 0.,
            pitch: 0.27,
            floor: None,
            interaction: None,
            cycle_seconds: None,
        }
    }
    /// Snapshot the last component in its original coordinates, with the same UVs and motion.
    pub fn sample(name: &str, mesh: &Mesh, start: usize) -> Self {
        Self::new(
            name,
            Mesh {
                vertices: mesh.vertices[start..].to_vec(),
            },
        )
    }
    /// Tight dimensions in the authored rest pose. Camera padding and the
    /// motion envelope (including leaves in flight) never enter this measure.
    pub fn rest_size(&self) -> Vec3 {
        let mut lo = Vec3::splat(f32::MAX);
        let mut hi = -lo;
        let mut include = |p: Vec3| {
            lo = lo.min(p);
            hi = hi.max(p);
        };
        for v in &self.mesh.vertices {
            include(v.p.into());
        }
        for batch in &self.batches {
            for copy in &batch.copies {
                let basis = Mat3::from_quat(copy.rotation) * copy.origin_scale.w;
                for v in &batch.mesh.vertices {
                    include(copy.origin_scale.xyz() + basis * Vec3::from(v.p));
                }
            }
        }
        hi - lo
    }
    pub fn ground(mut self, y: f32) -> Self {
        self.floor = Some(y);
        self
    }
    pub fn lit(mut self, position: Vec3, radius: f32, color: Vec3, flicker: f32) -> Self {
        self.emitter = Some(Emitter {
            source: position.extend(radius),
            radiance: color.extend(flicker),
            joint: None,
            drive: None,
        });
        self
    }
    /// Override the normal fade-out action with a scripted light source.
    pub fn light_clip(mut self, drive: LightClip) -> Self {
        let (source, radiance) = drive(0., 0.);
        self.emitter = Some(Emitter {
            source,
            radiance,
            joint: None,
            drive: Some(drive),
        });
        self
    }
    pub fn illumination(&self, time: f32, action: f32) -> (Vec4, Vec4) {
        let Some(e) = &self.emitter else {
            return (Vec4::ZERO, Vec4::ZERO);
        };
        if let Some(clip) = e.drive {
            return clip(time, action);
        }
        let gain = if self.interaction.is_some() {
            1. - action
        } else {
            1.
        };
        (e.source, (e.radiance.xyz() * gain).extend(e.radiance.w))
    }
    pub fn track_light(mut self, slot: usize) -> Self {
        assert!(self.clip.is_some());
        self.emitter.as_mut().expect("Light to attach").joint = Some(slot);
        self
    }
    pub fn animated(mut self, clip: Clip, sweep: Vec<Vec3>) -> Self {
        self.clip = Some(clip);
        self.sweep = sweep;
        self
    }
    pub fn cycle(mut self, seconds: f32) -> Self {
        assert!(self.interaction.is_some() && seconds.is_finite() && seconds > 0.);
        self.cycle_seconds = Some(seconds);
        self
    }
    pub fn interactive(mut self, labels: [&'static str; 2]) -> Self {
        self.interaction = Some(labels);
        self
    }
    pub fn view(mut self, yaw: f32, pitch: f32) -> Self {
        self.yaw = yaw;
        self.pitch = pitch;
        self
    }
}

pub struct Catalog {
    pub models: Vec<Model>,
    pub groups: [Vec<usize>; TABS.len()],
    rig: trees::Forest,
    clips: Vec<(Clip, usize)>,
}

impl Catalog {
    /// Selection reuses the same IDs as the individual collections.
    pub fn location(&self, id: usize) -> (usize, usize) {
        self.groups
            .iter()
            .enumerate()
            .skip(1)
            .find_map(|(t, group)| group.iter().position(|&item| item == id).map(|i| (t, i)))
            .expect("Every model belongs to a collection")
    }
    pub fn pose(&self, time: f32, action: f32) -> Vec<Mat4> {
        let mut pose = self.rig.pose(time);
        for &(update, end) in &self.clips {
            update(time, action, &mut pose);
            debug_assert_eq!(pose.len(), end);
        }
        pose
    }
    pub fn new() -> Self {
        let mut forest = vec![];
        let mut details = Vec::new();
        let rig = trees::build(&mut forest, &mut details);
        hills::samples(&mut forest);
        let garden = meadow::flowers(&mut details);
        details.push(
            Model::new("Gold butterfly", air::butterfly(3.13))
                .ground(-0.008)
                .view(0.36, 0.88),
        );
        details.push(
            Model::new("Ivory butterfly", air::butterfly(0.99))
                .ground(-0.008)
                .view(-0.41, 0.88),
        );
        details.push(Model::new("Drifting leaves", air::drift()).ground(0.));

        let mut models = Vec::new();
        let mut groups = std::array::from_fn(|_| vec![]);
        let collections: [Vec<Model>; TABS.len() - 1] = [
            forest,
            garden,
            riverbed::samples(),
            buildings::models(),
            buildings::objects(),
            details,
            crate::crops::models(),
            crate::craft::travel::models(),
            crate::craft::workshop::models(),
            crate::craft::harbor::models(),
            crate::craft::street::models(),
            crate::craft::harvest::models(),
            crate::craft::cafe::models(),
            crate::craft::retro::models(),
            crate::craft::garden::models(),
            crate::craft::farm::models(),
            crate::craft::grove::models(),
            crate::craft::transit::models(),
            crate::craft::carnival::models(),
        ];
        for (i, group) in collections.into_iter().enumerate() {
            let start = models.len();
            models.extend(group);
            groups[i + 1] = (start..models.len()).collect();
        }
        let mut clips = Vec::new();
        let mut joints = rig.pose(0.);
        for model in &mut models {
            model.mesh.finish_range(0);
            if let Some(update) = model.clip {
                let first = joints.len();
                update(0., 0., &mut joints);
                assert!(joints.len() <= 4096, "Pose buffer capacity exceeded");
                clips.push((update, joints.len()));
                if let Some(slot) = model.emitter.as_mut().and_then(|e| e.joint.as_mut()) {
                    *slot += first;
                    assert!(
                        *slot < joints.len(),
                        "Light attachment outside {}",
                        model.name
                    );
                }
                for v in &mut model.mesh.vertices {
                    if v.motion[0] == -8. {
                        let joint = first + v.motion[1] as usize;
                        assert!(joint < joints.len(), "Joint outside {}", model.name);
                        // Optional weighted second joint, e.g. along a fish's spine.
                        let weight = v.motion[3];
                        let next = if weight > 0. {
                            first + v.motion[2] as usize
                        } else {
                            joint
                        };
                        assert!(next < joints.len() && (0. ..=1.).contains(&weight));
                        v.motion = [joint as f32, next as f32, weight, 0.];
                    }
                }
            }
            for batch in &mut model.batches {
                batch.mesh.finish_range(0);
            }
        }
        // A curated first plate. The index reuses the catalog's draw ranges.
        for name in [
            "River oak",
            "Poppy field",
            "Treasure chest",
            "Herb basket",
            "Tea terraces",
            "Pocket compass",
            "Cascade",
            "Trail pack",
        ] {
            groups[0].push(models.iter().position(|m| m.name == name).expect(name));
        }
        Self {
            models,
            groups,
            rig,
            clips,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn dimensions_ignore_wind_and_keep_nonuniform_extents() {
        use crate::instances::Placement;
        let mut flower = Mesh::default();
        flower.face(Vec3::ZERO, Vec3::X, Vec3::Y * 2., Vec3::ONE, Mat::Leaf);
        for v in &mut flower.vertices {
            v.motion = [-6., 1., 0.83, 0.];
        }
        let mut row = Model::new("Test", Mesh::default()).ground(-1.);
        let rotation = Quat::from_rotation_y(std::f32::consts::FRAC_PI_2);
        row.batches.push(Batch {
            mesh: flower,
            copies: vec![
                Placement::IDENTITY,
                Placement {
                    origin_scale: vec4(3., 0., -1., 2.),
                    rotation,
                    tint: Vec4::ONE,
                },
            ],
        });
        assert!(row.rest_size().abs_diff_eq(vec3(3., 4., 3.), 1e-5));
    }
    #[test]
    fn all_exhibits_have_valid_faces_and_pose_indices() {
        let c = Catalog::new();
        let pose = c.pose(0., 0.);
        assert!(pose.len() <= 4096 && pose.iter().all(|m| m.is_finite()));
        assert_eq!(
            c.groups.each_ref().map(Vec::len),
            [
                8, 48, 8, 8, 8, 16, 8, 24, 8, 8, 8, 8, 16, 8, 8, 8, 8, 8, 8, 8
            ]
        );
        let mut names = std::collections::HashSet::new();
        let mut triangles = 0;
        for item in &c.models {
            assert!(names.insert(&item.name));
            let extent = item.rest_size();
            assert!(extent.is_finite() && extent.min_element() >= 0. && extent.max_element() > 0.);
            assert!(!item.mesh.vertices.is_empty() || !item.batches.is_empty());
            let source = (!item.mesh.vertices.is_empty()).then_some((&item.mesh, 1));
            for (mesh, count) in source.into_iter().chain(item.batches.iter().map(|b| {
                assert!(!b.copies.is_empty());
                for place in &b.copies {
                    assert!(place.origin_scale.is_finite() && place.origin_scale.w > 0.);
                    assert!(place.rotation.is_normalized() && place.tint.is_finite());
                }
                (&b.mesh, b.copies.len())
            })) {
                let v = &mesh.vertices;
                assert!(!v.is_empty() && v.len().is_multiple_of(3));
                triangles += count * v.len() / 3;
                for face in v.as_chunks::<3>().0 {
                    let [a, b, c] = face.map(|p| Vec3::from(p.p));
                    assert!(
                        (b - a).cross(c - a).length_squared() >= 1e-19,
                        "Invalid triangle in {} at {a:?}, {b:?}, {c:?}",
                        item.name
                    );
                    for p in face {
                        assert_eq!(
                            p.pigment[3], face[0].pigment[3],
                            "Mixed materials in {} at {a:?}",
                            item.name
                        );
                        assert!(
                            p.p.into_iter()
                                .chain(p.n)
                                .chain(p.uv)
                                .chain(p.motion)
                                .chain(p.data)
                                .all(f32::is_finite),
                            "{}",
                            item.name
                        );
                        assert!(
                            (0.996..=1.004).contains(&Vec3::from(p.n).length()),
                            "{}",
                            item.name
                        );
                        if p.motion[0] >= 0. {
                            for joint in &p.motion[..2] {
                                assert!(
                                    *joint >= 0.
                                        && joint.fract() == 0.
                                        && (*joint as usize) < pose.len()
                                );
                            }
                        }
                    }
                }
            }
        }
        println!(
            "{} exhibits, {triangles} triangles, {} joint matrices",
            names.len(),
            pose.len()
        );
    }
}
