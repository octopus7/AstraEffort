//! Sparse world-space particles. Absolute time drives each cycle, and every
//! emitter is checked against live blocks rather than a saved list of sites.

use crate::{
    block::Block::{self, *},
    game::water_corner,
    mesh::Vertex,
    world::{HALF, HEIGHT, World},
};
use glam::{IVec3, Vec3};
use std::f32::consts::TAU;

#[cfg(test)]
mod tests;

const PARTICLE: u32 = (1 << 26) | (1 << 29);
const GLOW: u32 = 1 << 27;
const GLINT: u32 = 1 << 28;
const DROP: u32 = 1 << 30;
const SIDES: [IVec3; 4] = [IVec3::X, IVec3::NEG_X, IVec3::Z, IVec3::NEG_Z];

/// Active waterfall contacts for the water pass. Each entry contains the
/// exposed surface position and strength, strongest first, then zeroes.
pub fn geometry(
    world: &World,
    eye: Vec3,
    seconds: f32,
    clock: f32,
    vertices: &mut Vec<Vertex>,
) -> [[f32; 4]; 8] {
    let cell = eye.floor().as_ivec3();
    let mut scene = Airspace {
        world,
        eye,
        time: seconds,
        limit: vertices.len() + 1024,
        out: vertices,
    };
    let dusk = smooth(((clock - 0.5).abs() - 0.22) * 16.);
    let diving = scene.submerged(eye);
    let impacts = scene.cascades(cell, diving);
    if diving {
        scene.silt(cell, dusk);
    } else if dusk > 0.0 {
        scene.fireflies(cell, dusk);
    }
    impacts
}

#[derive(Clone, Copy, Default)]
struct Impact {
    edge: Vec3,
    side: IVec3,
    key: IVec3,
    energy: f32,
    strength: f32,
}

impl Impact {
    fn insert(self, pools: &mut [Self; 8]) {
        // Sheets can meet on two sides of one pool cell. Keep only the
        // stronger contact there, so their foam and spray don't stack.
        let mut i = pools
            .iter()
            .position(|p| p.strength == 0. || p.edge.distance_squared(self.edge) < 0.49)
            .unwrap_or(pools.len() - 1);
        if pools[i].strength >= self.strength {
            return;
        }
        while i > 0 && pools[i - 1].strength < self.strength {
            pools[i] = pools[i - 1];
            i -= 1;
        }
        pools[i] = self;
    }
}

struct Airspace<'a> {
    world: &'a World,
    eye: Vec3,
    time: f32,
    limit: usize,
    out: &'a mut Vec<Vertex>,
}

fn smooth(x: f32) -> f32 {
    let t = x.clamp(0., 1.);
    t * t * (3. - 2. * t)
}

fn random(p: IVec3, stream: u32) -> f32 {
    let mut n = (p.x as u32).wrapping_mul(73856093)
        ^ (p.y as u32).wrapping_mul(19349663)
        ^ (p.z as u32).wrapping_mul(83492791)
        ^ stream.wrapping_mul(0x9e3779b9);
    n = (n ^ (n >> 16)).wrapping_mul(0x7feb352d);
    n = (n ^ (n >> 15)).wrapping_mul(0x846ca68b);
    ((n ^ (n >> 16)) >> 8) as f32 / 16777216.
}

fn wet(b: Block) -> bool {
    b.is_water() || b == Kelp
}

impl Airspace<'_> {
    // Interpolate the same 00–11 diagonal as the liquid mesh. An exposed
    // stream beside a falling column can rise well above its nominal level.
    fn surface(&self, cell: IVec3, p: Vec3) -> f32 {
        let f = p - cell.as_vec3();
        let side = if f.x > f.z { IVec3::X } else { IVec3::Z };
        let h = |d| water_corner(self.world, cell + d).0;
        let level = h(IVec3::ZERO) * (1. - f.x.max(f.z))
            + h(side) * (f.x - f.z).abs()
            + h(IVec3::X + IVec3::Z) * f.x.min(f.z);
        cell.y as f32 + level
    }

    fn submerged(&self, p: Vec3) -> bool {
        let cell = p.floor().as_ivec3();
        wet(self.world.get(cell))
            && (wet(self.world.get(cell + IVec3::Y)) || p.y < self.surface(cell, p))
    }

    fn speck(&mut self, p: Vec3, r: f32, aspect: f32, color: u32, kind: u32) {
        let delta = self.eye - p;
        let d = delta.length();
        // Keep opaque specks small even when they drift close to the eye.
        let angular_limit = if kind == GLINT { 0.0026 } else { 0.0041 };
        let radius = (r * smooth((d - 0.45) * 1.5)).min(d * angular_limit);
        if radius < 0.001 || self.out.len() + 4 > self.limit {
            return;
        }
        let n = delta / d;
        let right = Vec3::Y.cross(n).normalize_or(Vec3::X) * radius;
        let up = n.cross(right) * aspect;
        let a = n.abs();
        let face = if a.y > a.x && a.y > a.z {
            2 + (n.y < 0.) as u32
        } else if a.z > a.x {
            4 + (n.z < 0.) as u32
        } else {
            (n.x < 0.) as u32
        };
        let bits = PARTICLE | kind | face << 8;
        let corners = [
            p - right + up,
            p - right - up,
            p + right - up,
            p + right + up,
        ];
        if corners
            .iter()
            .any(|v| self.world.get(v.floor().as_ivec3()).is_solid())
        {
            return;
        }
        for (corner, point) in corners.into_iter().enumerate() {
            self.out.push(Vertex {
                pos: point.to_array(),
                attr: bits | (corner as u32) << 11,
                extra: color,
            });
        }
    }

    fn contact(&self, p: IVec3, side: IVec3, energy: f32) -> Option<(Impact, bool)> {
        let q = p + side;
        let landing = self.world.get(q);
        if landing.is_solid() || landing == Falling || self.world.get(q + IVec3::Y) != Air {
            return None;
        }
        // A stream meets the sheet beside its lowest voxel. The sea meets
        // it a cell lower. Sample a quarter block into the exposed surface.
        let surface = if wet(landing) { q } else { q - IVec3::Y };
        let pool = self.world.get(surface);
        let water = wet(pool) && pool != Falling;
        let mut edge = p.as_vec3() + Vec3::new(0.5, 0., 0.5) + side.as_vec3() * 0.75;
        if water {
            edge.y = self.surface(surface, edge);
        }
        let strength = energy * smooth((26. - self.eye.distance(edge)) / 8.);
        let hit = Impact {
            edge,
            side,
            key: p * 7 + side,
            energy,
            strength,
        };
        (strength > 0.01).then_some((hit, water))
    }

    fn cascades(&mut self, cell: IVec3, diving: bool) -> [[f32; 4]; 8] {
        // Visit alternating layers of contiguous X rows. A drop of two or
        // more blocks has exactly one sample in its lowest two cells.
        let x0 = (cell.x - 27).max(-HALF);
        let x1 = (cell.x + 27).min(HALF - 1);
        let z0 = (cell.z - 27).max(-HALF);
        let z1 = (cell.z + 27).min(HALF - 1);
        let side = 2 * HALF;
        let mut pools = [Impact::default(); 8];
        let mut dry = 0;
        if x1 < x0 {
            return [[0.; 4]; 8];
        }
        for y in ((cell.y - 27).max(1)..=(cell.y + 27).min(HEIGHT - 1)).step_by(2) {
            for z in z0..=z1 {
                let index = (x0 + HALF + side * (z + HALF + side * y)) as usize;
                let row = &self.world.blocks()[index..index + (x1 - x0 + 1) as usize];
                // Most rows contain no falls. A branchless reduction lets
                // the compiler test many cells in a single SIMD instruction.
                if !row.iter().fold(false, |found, &b| found | (b == Falling)) {
                    continue;
                }
                for (i, b) in row.iter().enumerate() {
                    if *b != Falling {
                        continue;
                    }
                    let mut p = IVec3::new(x0 + i as i32, y, z);
                    if self.world.get(p - IVec3::Y) == Falling {
                        p.y -= 1;
                    }
                    let below = self.world.get(p - IVec3::Y);
                    if below == Falling || (!below.is_solid() && !wet(below)) {
                        continue;
                    }
                    let mut head = p;
                    while self.world.get(head + IVec3::Y) == Falling {
                        head.y += 1;
                    }
                    if head == p {
                        continue;
                    }
                    let fed = |d| {
                        let b = self.world.get(head + d);
                        wet(b) && b != Falling
                    };
                    if !fed(IVec3::Y) && !SIDES.into_iter().any(fed) {
                        continue;
                    }
                    let energy = ((head.y - p.y + 1) as f32 / 9.).sqrt().min(1.);
                    for d in SIDES {
                        let Some((hit, water)) = self.contact(p, d, energy) else {
                            continue;
                        };
                        if water {
                            hit.insert(&mut pools);
                        } else if !diving && below.is_solid() && dry < 8 {
                            // A bare ledge throws a few drops but cannot
                            // radiate waves on a lower, unrelated pool.
                            self.spray(hit, false);
                            dry += 1;
                        }
                    }
                }
            }
        }
        pools.map(|impact| {
            if impact.strength > 0. {
                if diving {
                    self.bubbles(impact);
                } else {
                    self.spray(impact, true);
                }
            }
            impact.edge.extend(impact.strength).to_array()
        })
    }

    fn spray(&mut self, hit: Impact, pool: bool) {
        let Impact {
            edge,
            side,
            key,
            energy,
            strength,
        } = hit;
        let normal = side.as_vec3();
        let along = normal.cross(Vec3::Y);
        // Fall height controls the arc. Camera distance only fades its size.
        let reach = (0.32 + 0.68 * energy) * if pool { 1. } else { 0.54 };
        // At most eight wet and eight dry edges, 128 quads in all. Give
        // the occasional high droplet a linger above a lower, faster burst.
        for i in 0..if pool { 12u32 } else { 4 } {
            let life = (0.37 + 0.48 * random(key, i + 8)) * reach;
            let phase = self.time / life + random(key, i + 25);
            let a = phase.fract();
            let seed = (phase.floor() as u32).wrapping_mul(117).wrapping_add(i * 5) & 0x7fff_ffff;
            let r = random(key, seed + 1);
            let sideways = random(key, seed + 2) - 0.5;
            // Short parabolic splashes and lighter droplets lingering above
            // the impact. Keep the spray on the exposed side of the sheet.
            let lift = if i < 9 {
                4.9 * life * life * a * (1. - a)
            } else {
                reach * (0.1 + 1.18 * a) * (0.6 + r)
            };
            let point = edge
                + normal * (-0.15 + reach * a * (0.38 + 1.08 * r))
                + along * (sideways * (0.83 + a))
                + Vec3::Y * (0.035 + lift);
            if self.submerged(point) {
                continue;
            }
            let size = (0.018 + 0.04 * random(key, seed + 3))
                * strength
                * smooth(6. * a)
                * smooth(4. * (1. - a));
            self.speck(point, size, if i < 9 { 1.18 } else { 0.78 }, 0xc9f5ff, DROP);
        }
    }

    fn bubbles(&mut self, hit: Impact) {
        let normal = hit.side.as_vec3();
        let along = normal.cross(Vec3::Y);
        let visibility = hit.strength * smooth((11. - self.eye.distance(hit.edge)) / 3.);
        if visibility <= 0. {
            return;
        }
        for i in 0..7 {
            let r = random(hit.key, 54 + i);
            let a = (self.time * (0.8 + 0.69 * r) + random(hit.key, 61 + i)).fract();
            let p = hit.edge
                + normal * (0.1 + a * r)
                + along * (random(hit.key, 68 + i) - 0.5 + 0.1 * ((a + r) * TAU).sin())
                - Vec3::Y * (0.13 + (0.75 + r) * (1. - a));
            if self.submerged(p) {
                let size =
                    (0.014 + 0.017 * r) * visibility * smooth(a * 5.) * smooth((1. - a) * 6.);
                self.speck(p, size, 1.09, 0xbbebf0, GLINT);
            }
        }
    }

    fn silt(&mut self, cell: IVec3, dusk: f32) {
        // Jittered tiles are fixed to the world, so turning or swimming does
        // not drag a cloud of particles along with the camera.
        let origin = cell.div_euclid(IVec3::splat(3));
        for z in -4..=4 {
            for x in -4..=4 {
                for y in -3..=3 {
                    let key = origin + IVec3::new(x, y, z);
                    let pos = key.as_vec3() * 3.
                        + Vec3::new(random(key, 2), random(key, 3), random(key, 4)) * 3.;
                    let phase = self.time * (0.23 + random(key, 5) * 0.21) + TAU * random(key, 6);
                    let drift =
                        Vec3::new(phase.sin(), (phase * 0.7).cos(), (phase * 1.2).cos()) * 0.42;
                    let p = pos + drift;
                    let d = self.eye.distance(p);
                    if d > 11. || !self.submerged(p) {
                        continue;
                    }
                    let size = (0.006 + 0.012 * random(key, 7))
                        * smooth((11. - d) * 0.4)
                        * (1. - 0.67 * dusk);
                    self.speck(p, size, 0.82, 0x83c6c7, GLINT);
                    if random(key, 8) < 0.14 {
                        let age = (0.165 * self.time + random(key, 9)).fract();
                        if age < 0.46 {
                            for h in [0., 0.2] {
                                let b = p + Vec3::new(
                                    h * 0.39,
                                    4.8 * age - h,
                                    0.14 * (phase * 4. + h).sin(),
                                );
                                if self.submerged(b) && self.submerged(b + 0.1 * Vec3::Y) {
                                    let pulse = smooth(age * 16.) * smooth((0.46 - age) * 17.);
                                    self.speck(
                                        b,
                                        size * (2.1 - h * 3.) * pulse,
                                        1.12,
                                        0xc1eef2,
                                        GLINT,
                                    );
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    fn fireflies(&mut self, cell: IVec3, dusk: f32) {
        let tile = cell.div_euclid(IVec3::splat(3));
        for dz in -9..=9 {
            for dx in -9..=9 {
                let key = IVec3::new(tile.x + dx, 0, tile.z + dz);
                let phase = TAU * random(key, 21);
                let pulse =
                    smooth(((phase + self.time * (1.25 + random(key, 22))).sin() - 0.16) * 1.45);
                if pulse < 0.02 {
                    continue;
                }
                let x = key.x * 3 + (random(key, 23) * 3.) as i32;
                let z = key.z * 3 + (random(key, 24) * 3.) as i32;
                for y in ((cell.y - 13).max(1)..=(cell.y + 10).min(HEIGHT - 3)).rev() {
                    if !matches!(self.world.get(IVec3::new(x, y, z)), Grass | Moss) {
                        continue;
                    }
                    let cover = self.world.get(IVec3::new(x, y + 1, z));
                    if cover.is_solid() || wet(cover) {
                        continue;
                    }
                    let a = phase + self.time * 0.72;
                    let p = Vec3::new(
                        x as f32 + 0.5 + a.cos() * 0.92,
                        y as f32 + 2.05 + (a * 1.45).sin() * 0.63,
                        z as f32 + 0.5 + (a * 0.81).sin() * 0.75,
                    );
                    if self.world.get(p.floor().as_ivec3()) == Air {
                        let size = (0.021 + random(key, 25) * 0.019)
                            * pulse
                            * dusk
                            * smooth((27. - p.distance(self.eye)) / 9.);
                        self.speck(p, size, 1.0, 0xffe76a, GLOW);
                    }
                    break;
                }
            }
        }
    }
}
