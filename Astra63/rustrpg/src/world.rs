use crate::game::*;
use bytemuck::{Pod, Zeroable};
use glam::{Mat4, Vec3, vec3};
use std::collections::HashMap;
use std::f32::consts::TAU;
use std::io::{Cursor, Read};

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
}
pub type Model = HashMap<String, Part>;
pub struct World {
    pub vertices: Vec<Vertex>,
    pub indices: Vec<u32>,
    pub batches: Vec<Batch>,
    pub landscape: Model,
    pub actors: Vec<Model>,
    pub trees: Vec<(Vec3, f32)>,
}
impl World {
    fn mesh(&mut self, v: Vec<Vertex>, idx: Vec<u32>, shadows: bool) -> usize {
        let offset = self.vertices.len() as i32;
        let start = self.indices.len() as u32;
        self.vertices.extend(v);
        self.indices.extend(idx);
        let id = self.batches.len();
        self.batches.push(Batch {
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
            let id = self.mesh(
                vertices,
                indices,
                !matches!(name.as_str(), "yellow" | "white" | "orange"),
            );
            assert!(map.insert(name, Part { id, pivot }).is_none());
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
            trees: vec![],
        };
        for bytes in [
            include_bytes!("../assets/hero.mesh").as_slice(),
            include_bytes!("../assets/goblin.mesh").as_slice(),
            include_bytes!("../assets/ogre.mesh").as_slice(),
            include_bytes!("../assets/golem.mesh").as_slice(),
        ] {
            let model = w.load(bytes);
            w.actors.push(model);
        }
        w.landscape = w.load(include_bytes!("../assets/environment.mesh"));
        w.terrain();
        w.decorate();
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
        // Curved ribbons with broader roots, clumped in seeded patches.
        let mut rng = Rng(8866);
        let mut v = Vec::new();
        let mut idx = Vec::new();
        for _ in 0..33800 {
            let c = rng.dir() * rng.value().sqrt() * 39.;
            let size = rng.range(0.065, 0.184);
            for _ in 0..5 {
                let q = c + rng.dir() * rng.range(0., 0.38);
                let p = floor(q) - Vec3::Y * 0.013;
                let r = rng.dir() * rng.range(0.012, 0.032);
                let bend = rng.dir() * rng.range(0.003, 0.056);
                let h = size * rng.range(0.65, 1.23);
                let i = v.len() as u32;
                let color = rng.range(160., 255.) as u8;
                let top = p + Vec3::Y * h + bend;
                v.push(Vertex::new(p - r, Vec3::Y, [color, 0, 0, 255]));
                v.push(Vertex::new(p + r, Vec3::Y, [color, 0, 0, 255]));
                v.push(Vertex::new(top, Vec3::Y, [color, 255, 0, 255]));
                idx.extend([i, i + 1, i + 2])
            }
        }
        let id = self.mesh(v, idx, false);
        self.batches[id]
            .instances
            .push(Transform::new(Mat4::IDENTITY, 2., 1., 0.));
    }
    fn place(&mut self, key: &str, p: Vec3, yaw: f32, s: Vec3, luma: f32) {
        let id = self.landscape[key].id;
        let m = Mat4::from_translation(p) * Mat4::from_rotation_y(yaw) * Mat4::from_scale(s);
        let k = match key {
            "tree1" | "tree2" | "tree3" | "bush" => 3.,
            "yellow" | "white" | "orange" => 4.,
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
    pub fn update(&mut self, g: &Game) -> (Vec3, Vec3) {
        for batch in &mut self.batches {
            batch.instances.truncate(batch.fixed)
        }
        let hand = crate::pose::hero(&mut self.batches, &self.actors[0], g);
        for e in &g.enemies {
            let id = match e.kind {
                Kind::Goblin => 1,
                Kind::Ogre => 2,
                Kind::Golem => 3,
            };
            crate::pose::monster(&mut self.batches, &self.actors[id], e, g.time);
            if e.wind > 0. && e.throw && e.alive() {
                let h = (1. - e.wind / e.kind.windup()).min(0.62) / 0.62;
                self.place(
                    "rock2",
                    e.p + Vec3::Y * (2.4 + h * 2.4) + forward(e.yaw) * (1.1 - h * 0.9),
                    1.,
                    Vec3::splat(1.56),
                    0.9,
                )
            }
        }
        for rock in &g.rocks {
            self.place("rock2", rock.pos(), rock.age * 5., Vec3::splat(1.56), 0.93)
        }
        for fx in &g.fx {
            if fx.kind == FxKind::Dust {
                let t = fx.time / fx.life;
                for i in 0..12 {
                    let a = TAU * i as f32 / 12.;
                    let pos = fx.p
                        + forward(a) * t * 4.6
                        + Vec3::Y * (t * (1. - t) * (7. + (i % 3) as f32 * 2.));
                    self.place(
                        "rock1",
                        pos,
                        a + t * 9.,
                        Vec3::splat((0.3 + 0.2 * (i % 4) as f32) * (1. - t * t)),
                        0.87,
                    )
                }
            }
        }
        hand
    }
}
