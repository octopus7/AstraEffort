//! The villagers share a bind pose, but have separate meshes, footsteps and clocks.
//! Coordinates are metres, +Z forward, +X anatomical left, +Y up.
use crate::{mesh::*, terrain};
use glam::*;
use std::f32::consts::{PI, TAU};

mod avatar;
pub use avatar::Avatar;
mod clothes;
mod footing;
mod heads;
mod pose;
mod props;
#[cfg(test)]
mod tests;
mod walk;

#[repr(usize)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Role {
    Herbalist,
    Carrier,
    Farmer,
}
pub const ROLES: [Role; 3] = [Role::Herbalist, Role::Carrier, Role::Farmer];
impl Role {
    pub fn name(self) -> &'static str {
        ["herbalist", "carrier", "farmer"][self as usize]
    }
    pub fn title(self) -> &'static str {
        match self {
            Self::Herbalist => "Herbalist",
            Self::Carrier => "Water Carrier",
            Self::Farmer => "Farmer",
        }
    }
    fn size(self) -> f32 {
        [0.961, 1.047, 0.994][self as usize]
    }
}

#[repr(usize)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Bone {
    Pelvis,
    Chest,
    Head,
    ThighL,
    ThighR,
    ShinL,
    ShinR,
    FootL,
    FootR,
    UpperL,
    UpperR,
    ForeL,
    ForeR,
    HandL,
    HandR,
    Load,
    HemL,
    HemR,
    Blink,
    Braid,
}
const COUNT: usize = Bone::Braid as usize + 1;
pub const JOINTS: usize = COUNT * 3;
type Palette = [Mat4; COUNT];

fn skin(role: Role) -> Vec3 {
    rgb([0xf1ad7e, 0xce8459, 0xc5885e][role as usize])
}
fn bind(m: &mut Mesh, first: usize, b: Bone) {
    blend(m, first, b, b, |_| 0.);
}
fn blend(m: &mut Mesh, first: usize, a: Bone, b: Bone, weight: impl Fn(Vec3) -> f32) {
    for v in &mut m.vertices[first..] {
        v.motion = [
            a as usize as f32,
            b as usize as f32,
            weight(Vec3::from(v.p)).clamp(0., 1.),
            0.,
        ];
    }
}
pub fn model(role: Role, offset: usize) -> Mesh {
    let mut m = Mesh::default();
    clothes::build(&mut m, role);
    heads::build(&mut m, role);
    props::build(&mut m, role);
    m.finish_range(0);
    for v in &mut m.vertices {
        for index in &mut v.motion[..2] {
            debug_assert!(*index >= 0. && *index < COUNT as f32);
            *index += offset as f32;
        }
    }
    m
}

pub struct Village {
    routes: [walk::Route; 3],
    ground: footing::Surface,
    map: avatar::Map,
}
impl Village {
    pub fn new(land: &Mesh) -> Self {
        let ground = footing::Surface::new(land);
        Self {
            routes: ROLES.map(|role| walk::Route::plan(role, &ground)),
            map: avatar::Map::new(land, &ground),
            ground,
        }
    }
    pub fn offset(first: usize, role: Role) -> usize {
        first + role as usize * COUNT
    }
    pub fn impacts(&self, time: f32) -> [Vec4; crate::street::IMPACTS] {
        let mut hits = [Vec4::ZERO; crate::street::IMPACTS];
        for (path, slots) in self.routes.iter().zip(hits.chunks_mut(4)) {
            path.impacts(time, slots);
        }
        hits
    }
    pub fn animate(&self, time: f32, palette: &mut Vec<Mat4>) {
        let states = self.routes.each_ref().map(|route| route.sample(time));
        for role in ROLES {
            let state = &states[role as usize];
            let neighbours = states.map(|q| q.p);
            palette.extend_from_slice(&pose::solve(role, state, time, neighbours));
        }
    }
    // Lift an orbit above a house or the well when a walker rounds a corner.
    // Preserve the player's chosen direction and zoom across those detours.
    pub fn observer(&self, mut c: crate::camera::Camera) -> crate::camera::Camera {
        let mut rise: f32 = 0.;
        let offset = c.eye() - c.target;
        for j in 1..=18 {
            let p = c.target + offset * (j as f32 / 18.);
            let open = terrain::clearance(p.x, p.z);
            let well = p.xz().distance(terrain::WELL) - 1.18;
            let roof = if well < open + 0.01 { 4.31 } else { 7.9 };
            rise = rise.max(smooth(0.72, -0.09, open.min(well)) * smooth(roof + 0.65, roof, p.y));
        }
        c.elevation += rise * (1.325 - c.elevation).max(0.);
        c
    }
    pub fn focus(&self, role: Role, t: f32) -> (Vec3, f32) {
        let frame = self.routes[role as usize].sample(t);
        (
            frame.p.extend_y(frame.ground + 0.96 * role.size()),
            frame.yaw,
        )
    }
}

trait Vertical {
    fn extend_y(self, y: f32) -> Vec3;
}
impl Vertical for Vec2 {
    fn extend_y(self, y: f32) -> Vec3 {
        vec3(self.x, y, self.y)
    }
}
