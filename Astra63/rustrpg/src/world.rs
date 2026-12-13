use crate::game::*;
use bytemuck::{Pod, Zeroable};
use glam::{Mat4, Vec3, vec3};
use std::collections::HashMap;
use std::f32::consts::TAU;
use std::io::{Cursor, Read};
mod crystal;
mod foliage;
mod fort;
mod hills;
mod rubble;
mod stage;
mod swifts;
mod visibility;
pub use visibility::DrawList;

#[repr(C)]
#[derive(Copy, Clone, Pod, Zeroable)]
pub struct Vertex {
    pub pos: [f32; 3],
    pub normal: [f32; 3],
    pub color: [u8; 4],
}
impl Vertex {
    fn new(pos: Vec3, normal: Vec3, color: [u8; 4]) -> Self {
        Self {
            pos: pos.into(),
            normal: normal.into(),
            color,
        }
    }
}
#[repr(C)]
#[derive(Copy, Clone, Pod, Zeroable)]
pub struct Transform {
    pub m: [f32; 16],
    pub info: [f32; 4],
}
impl Transform {
    pub fn new(m: Mat4, kind: f32, light: f32, flash: f32) -> Self {
        Self {
            m: m.to_cols_array(),
            info: [kind, light, flash, 0.],
        }
    }
}

pub struct Batch {
    bounds: visibility::Bounds,
    pub indices: std::ops::Range<u32>,
    pub offset: i32,
    pub instances: Vec<Transform>,
    pub fixed: usize,
    pub shadows: bool,
}
#[derive(Clone, Copy)]
pub struct Part {
    pub id: usize,
    pub pivot: Vec3,
    twigs: Option<usize>,
}
pub type Model = HashMap<String, Part>;
pub struct World {
    pub vertices: Vec<Vertex>,
    pub indices: Vec<u32>,
    pub batches: Vec<Batch>,
    pub landscape: Model,
    pub actors: Vec<Model>,
    crystal: usize,
    stage: usize,
    swifts: swifts::Flock,
    pub trees: Vec<(Vec3, f32)>,
}
impl World {
    fn mesh(&mut self, v: Vec<Vertex>, idx: Vec<u32>, shadows: bool) -> usize {
        let offset = self.vertices.len() as i32;
        let start = self.indices.len() as u32;
        let bounds = visibility::Bounds::fit(&v);
        self.vertices.extend(v);
        self.indices.extend(idx);
        let id = self.batches.len();
        self.batches.push(Batch {
            bounds,
            indices: start..self.indices.len() as u32,
            offset,
            instances: vec![],
            fixed: 0,
            shadows,
        });
        id
    }
    fn load(&mut self, bytes: &[u8]) -> Model {
        fn take<const N: usize>(r: &mut Cursor<&[u8]>) -> [u8; N] {
            let mut b = [0u8; N];
            r.read_exact(&mut b).expect("Truncated mesh");
            b
        }
        let mut reader = Cursor::new(bytes);
        let r = &mut reader;
        assert_eq!(&take::<4>(r), b"RMG1");
        let count = u32::from_le_bytes(take(r));
        let mut map = Model::new();
        for _ in 0..count {
            let name = String::from_utf8(take::<24>(r).to_vec())
                .unwrap()
                .trim_end_matches('\0')
                .to_owned();
            let pivot = vec3(
                f32::from_le_bytes(take(r)),
                f32::from_le_bytes(take(r)),
                f32::from_le_bytes(take(r)),
            );
            let n = u32::from_le_bytes(take(r)) as usize;
            let k = u32::from_le_bytes(take(r)) as usize;
            assert!(n > 0 && k.is_multiple_of(3) && n < 2_000_000 && k < 12_000_000);
            let mut vertices = vec![Vertex::zeroed(); n];
            let mut indices = vec![0u32; k];
            r.read_exact(bytemuck::cast_slice_mut(&mut vertices))
                .unwrap();
            r.read_exact(bytemuck::cast_slice_mut(&mut indices))
                .unwrap();
            assert!(
                indices.iter().all(|i| (*i as usize) < n)
                    && vertices.iter().all(|v| v
                        .pos
                        .iter()
                        .chain(v.normal.iter())
                        .all(|x| x.is_finite()))
            );
            let twigs = if matches!(name.as_str(), "tree1" | "tree2" | "tree3" | "bush") {
                let (v, i) = foliage::twigs(&vertices, &indices, name == "bush");
                Some(self.mesh(v, i, true))
            } else {
                None
            };
            let id = self.mesh(
                vertices,
                indices,
                !matches!(name.as_str(), "yellow" | "white" | "orange"),
            );
            assert!(map.insert(name, Part { id, pivot, twigs }).is_none());
        }
        assert_eq!(r.position() as usize, bytes.len());
        map
    }
    pub fn new() -> Self {
        let mut w = Self {
            vertices: vec![],
            indices: vec![],
            batches: vec![],
            landscape: Model::new(),
            actors: vec![],
            crystal: 0,
            stage: 0,
            swifts: swifts::Flock::default(),
            trees: vec![],
        };
        for bytes in [
            include_bytes!("../assets/hero.mesh").as_slice(),
            include_bytes!("../assets/goblin.mesh").as_slice(),
            include_bytes!("../assets/ogre.mesh").as_slice(),
            include_bytes!("../assets/golem.mesh").as_slice(),
            include_bytes!("../assets/elf.mesh").as_slice(),
        ] {
            let model = w.load(bytes);
            w.actors.push(model);
        }
        w.landscape = w.load(include_bytes!("../assets/environment.mesh"));
        let (vertices, indices) = crystal::model();
        w.crystal = w.mesh(vertices, indices, true);
        let (vertices, indices) = stage::model();
        w.stage = w.mesh(vertices, indices, true);
        w.swifts = swifts::Flock::new(&mut w);
        w.terrain();
        w.decorate();
        w.standards();
        w.escarpment_plants();
        w.woods();
        for b in &mut w.batches {
            b.fixed = b.instances.len();
        }
        w
    }
    fn terrain(&mut self) {
        let mut vertices = vec![];
        let mut indices = vec![];
        let n = 248;
        for z in 0..=n {
            for x in 0..=n {
                let p = at(x as f32 - 124., z as f32 - 124.);
                let normal = vec3(
                    ground(p.x - 0.3, p.z) - ground(p.x + 0.3, p.z),
                    0.6,
                    ground(p.x, p.z - 0.3) - ground(p.x, p.z + 0.3),
                )
                .normalize();
                vertices.push(Vertex::new(p, normal, [255; 4]));
                if x < n && z < n {
                    let i = z * (n + 1) + x;
                    indices.extend([i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2])
                }
            }
        }
        let id = self.mesh(vertices, indices, false);
        self.batches[id]
            .instances
            .push(Transform::new(Mat4::IDENTITY, 1., 1., 0.));
        self.grass();
    }

    // Medium, curved blades with broad, shaded roots. The blue channel is a
    // clump tint, green is the height along the blade used by the wind field.
    fn grass(&mut self) {
        let mut rng = Rng(8866);
        const GROUPS: usize = 38500;
        const BLADES: usize = 7;
        // A single meadow draw used to process all 269,500 blades when
        // viewing a narrow strip of ground. Keep each tuft in one 8 m tile.
        let mut tiles = std::array::from_fn::<_, 100, _>(|_| (Vec::new(), Vec::new()));
        for _ in 0..GROUPS {
            let c = rng.dir() * rng.value().sqrt() * 39.;
            let tile_x = ((c.x + 40.) * 0.125) as usize;
            let tile_z = ((c.z + 40.) * 0.125) as usize;
            let (vertices, idx) = &mut tiles[tile_z * 10 + tile_x];
            let meadow = (c.x * 0.73 + c.z * 0.47).sin() * (c.z * 0.92 - c.x * 0.22).cos();
            let size = rng.range(0.089, 0.184) * (1. + meadow * 0.29);
            let hue = rng.range(0., 255.) as u8;
            let seed = rng.dir();
            for _ in 0..BLADES {
                let dir = rng.dir();
                let q = c + dir * rng.range(0.018, 0.344);
                let foot = floor(q) - Vec3::Y * 0.016;
                let height = size * rng.range(0.62, 1.46);
                let side = dir.cross(Vec3::Y) * rng.range(0.0085, 0.024);
                let tangent = (dir * rng.range(0.20, 0.53) + seed * 0.23) * height;
                let shoulder = foot + Vec3::Y * (height * 0.54) + tangent * 0.25;
                let tip = foot + Vec3::Y * height + tangent;
                let normal = (Vec3::Y * 1.9 - dir).normalize();
                let value = rng.range(124., 255.) as u8;
                let i = vertices.len() as u32;
                for (p, weight) in [
                    (foot - side, 0),
                    (foot + side, 0),
                    (shoulder - side * 0.59, 115),
                    (shoulder + side * 0.59, 115),
                    (tip, 255),
                ] {
                    vertices.push(Vertex::new(p, normal, [value, weight, hue, 255]));
                }
                idx.extend([i, i + 1, i + 2, i + 2, i + 1, i + 3, i + 2, i + 3, i + 4]);
            }
        }
        for (vertices, idx) in tiles {
            if !idx.is_empty() {
                let id = self.mesh(vertices, idx, false);
                self.batches[id]
                    .instances
                    .push(Transform::new(Mat4::IDENTITY, 2., 1., 0.));
            }
        }
    }
    fn place(&mut self, key: &str, p: Vec3, yaw: f32, s: Vec3, luma: f32) {
        let id = self.landscape[key].id;
        let m = Mat4::from_translation(p) * Mat4::from_rotation_y(yaw) * Mat4::from_scale(s);
        if let Some(leaves) = self.landscape[key].twigs
            && planar(p).length() < 48.
        {
            self.batches[leaves]
                .instances
                .push(Transform::new(m, 8., luma, 0.));
        }
        let k = match key {
            "tree1" | "tree2" | "tree3" | "bush" => 3.,
            "yellow" | "white" | "orange" => 4.,
            "tower" => 7.,
            "cliff1" | "cliff2" => 9.,
            "wall" | "gate" => 10.,
            _ => 0.,
        };
        self.batches[id]
            .instances
            .push(Transform::new(m, k, luma, 0.));
        if key.starts_with("tree") && planar(p).length() < 34. {
            self.trees.push((p, 0.35 * s.x))
        }
    }
    fn decorate(&mut self) {
        let mut r = Rng(5617891);
        self.place("tower", at(-19.7, -23.4), 0.27, Vec3::splat(1.1), 1.);
        self.trees.push((at(-19.7, -23.4), 3.1));
        for i in 0..4 {
            let p = at(-24. - i as f32 * 7., -21.6 + i as f32 * 3.7);
            self.place(
                "wall",
                p - Vec3::Y * 0.25,
                0.49,
                Vec3::new(1.03, 1.05, 1.),
                0.98,
            )
        }
        self.place(
            "gate",
            at(-35., -1.) - Vec3::Y * 0.15,
            TAU * 0.25,
            Vec3::ONE,
            1.,
        );
        for z in [-13., 11., 19., 27.] {
            self.place(
                "wall",
                at(-35., z) - Vec3::Y * 0.4,
                TAU * 0.25,
                Vec3::new(1.02, 1.05, 1.),
                0.95,
            )
        }
        self.place("tower", at(-35., 30.) - Vec3::Y, 0., Vec3::ONE, 1.);
        for i in -6..=0 {
            let x = i as f32 * 12. - 1.;
            let z = -37. - r.range(0., 3.) - (i as f32 * 0.4).cos() * 2.;
            let scale = if i == 0 { 0.79 } else { r.range(1.20, 1.47) };
            self.place(
                if i % 2 == 0 { "cliff1" } else { "cliff2" },
                at(x, z) - Vec3::Y * 2.5,
                r.range(-0.28, 0.28),
                vec3(1.25, scale, 1.1),
                r.range(1.03, 1.13),
            );
        }
        for i in 0..35 {
            let a = TAU * i as f32 / 35.;
            let q = forward(a) * r.range(82., 102.);
            self.place(
                if i % 3 == 0 { "cliff1" } else { "cliff2" },
                floor(q) - Vec3::Y * 5.,
                -a + std::f32::consts::PI,
                vec3(2.5, r.range(0.48, 1.03), 2.5),
                0.7,
            );
        }
        for (x, z, k, s) in [
            (7.8, -15.1, "tree1", 1.25),
            (16.2, -22.4, "tree2", 0.83),
            (20.6, -11.7, "tree3", 0.98),
            (-13.1, 3.8, "tree2", 0.87),
            (-19., 14., "tree1", 1.18),
            (14.3, 17.7, "tree1", 1.07),
            (1.6, 25.6, "tree2", 0.99),
            (24., 2.2, "tree2", 1.),
        ] {
            self.place(k, at(x, z), r.range(0., TAU), Vec3::splat(s), 1.);
        }
        for i in 0..162 {
            let mut p = r.dir() * r.range(33., 77.);
            if (p.x < -20. && i % 3 == 0)
                || (p.z < -14. && p.x < 17.)
                || (p.x > 10. && p.z < -20. && i % 2 == 0)
            {
                continue;
            }
            // Leave room for the gate and the full width of the tree crowns.
            if (-46.0..-26.0).contains(&p.x) && (-31.0..36.0).contains(&p.z) {
                p.x -= 18.;
            }
            self.place(
                if i % 6 == 0 {
                    "tree1"
                } else if i % 5 == 0 {
                    "tree2"
                } else {
                    "tree3"
                },
                floor(p) - Vec3::Y * 0.14,
                r.range(0., TAU),
                Vec3::splat(r.range(0.73, 1.57)),
                r.range(0.74, 1.06),
            );
        }
        for i in 0..175 {
            let p = r.dir() * r.range(26.4, 48.);
            let k = if i % 4 == 0 {
                "rock1"
            } else if i % 4 == 1 {
                "rock2"
            } else {
                "bush"
            };
            self.place(
                k,
                floor(p) - Vec3::Y * 0.12,
                r.range(0., TAU),
                Vec3::splat(r.range(0.6, 1.6)),
                r.range(0.85, 1.1),
            );
        }
        // Loose banks of larger daisies and poppies at the meadow entrance.
        let mut petals = Rng(8172);
        for (x, z, kind, n) in [
            (-1.57, 11.33, "white", 5),
            (-1.97, 11.14, "orange", 2),
            (1.84, 11.36, "white", 4),
            (2.15, 10.52, "orange", 3),
            (-2.61, 10.02, "yellow", 6),
            (1.28, 11.12, "yellow", 3),
            (3.1, 8.4, "white", 7),
            (-4.3, 6.7, "orange", 5),
            (-3.2, 5.8, "white", 8),
        ] {
            for _ in 0..n {
                let base = at(x, z) + petals.dir() * petals.range(0., 0.4);
                self.place(
                    kind,
                    floor(base),
                    petals.range(0., TAU),
                    Vec3::splat(petals.range(0.85, 1.56)),
                    1.,
                );
            }
        }
        for _ in 0..295 {
            let q = r.dir() * r.value().sqrt() * 35.;
            let k = match (r.value() * 9.) as usize {
                0 => "orange",
                1..=4 => "white",
                _ => "yellow",
            };
            for _ in 0..6 {
                let p = floor(q + r.dir() * r.range(0.04, 1.32));
                if planar(p - at(0., 9.)).length() < 1.4 {
                    continue;
                }
                self.place(
                    k,
                    p,
                    r.range(0., TAU),
                    Vec3::splat(r.range(0.54, 1.03)),
                    r.range(0.98, 1.23),
                );
            }
        }
    }
    pub fn update(&mut self, g: &Game) -> crate::pose::HeroPose {
        for batch in &mut self.batches {
            batch.instances.truncate(batch.fixed)
        }
        if g.mode == Mode::Select {
            let mut stage = Transform::new(Mat4::from_translation(g.hero.p), 15., 1., 0.);
            stage.info[3] = if g.hero.role == Role::Elf { 1. } else { 0. };
            self.batches[self.stage].instances.push(stage);
        }
        let model = match g.hero.role {
            Role::Knight => &self.actors[0],
            Role::Elf => &self.actors[4],
        };
        let pose = crate::pose::hero(&mut self.batches, model, g);
        if g.hero.role == Role::Knight {
            self.batches[self.crystal]
                .instances
                .push(Transform::new(pose.crystal, 12., 1., 0.));
        }
        for e in &g.enemies {
            let id = match e.kind {
                Kind::Goblin => 1,
                Kind::Ogre => 2,
                Kind::Golem => 3,
            };
            if let Some(held) = crate::pose::monster(&mut self.batches, &self.actors[id], e, g.time)
            {
                self.place("rock2", held.base, held.yaw, Vec3::splat(held.scale), 0.93);
            }
        }
        self.rubble(g);
        self.fly(&g.climate);
        pose
    }
}
