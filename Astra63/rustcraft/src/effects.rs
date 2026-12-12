//! Short-lived feedback driven by actual player commands and contact events.
//! Ripples travel at fixed world-space speed, independent of camera or FPS.
use crate::{
    block::Block,
    game::{Event, Game},
    mesh::Vertex,
};
use glam::{Vec3, Vec4};

const MAX_BITS: usize = 224;
const TTL: f32 = 1.65;
const IMMERSION: f64 = 0.35;
const DRY_TIME: f64 = 1.9;

#[derive(Default)]
struct Lens {
    eye: Option<Vec3>,
    submerged: f64,
    covered: bool,
    remaining: f64,
}

struct Fragment {
    p: Vec3,
    v: Vec3,
    remaining: f32,
    size: f32,
    color: u32,
    drop: bool,
}

#[derive(Default)]
pub struct Effects {
    fragments: Vec<Fragment>,
    waves: Vec<Vec4>,
    lens: Lens,
    travel: f32,
    seed: u32,
}

impl Effects {
    /// Normalized time left to dry. The first frame above water reads 1.
    pub fn lens_water(&self) -> f32 {
        (self.lens.remaining / DRY_TIME) as f32
    }

    pub(crate) fn clear_lens(&mut self) {
        self.lens = Lens::default();
    }

    pub(crate) fn update_lens(&mut self, eye: Vec3, underwater: bool, covered: bool, dt: f32) {
        let lens = &mut self.lens;
        // Also catch direct teleports from scripted cameras. Normal movement
        // tops out at 35 m/s downwards and uses at most 0.2 s per game tick.
        let limit = 0.5 + 36. * dt.min(0.2);
        if lens
            .eye
            .is_some_and(|prev| prev.distance_squared(eye) > limit * limit)
        {
            *lens = Lens::default();
        }
        lens.eye = Some(eye);
        let dt = f64::from(dt.max(0.));
        if underwater {
            lens.submerged = (lens.submerged + dt).min(IMMERSION);
            lens.covered |= covered;
            lens.remaining = 0.;
        } else {
            lens.remaining = if lens.covered && lens.submerged + 1e-6 >= IMMERSION {
                DRY_TIME
            } else {
                (lens.remaining - dt).max(0.)
            };
            lens.submerged = 0.;
            lens.covered = false;
        }
    }

    fn roll(&mut self) -> f32 {
        self.seed = self.seed.wrapping_mul(1664525).wrapping_add(1013904223);
        (self.seed >> 8) as f32 / 16777216.
    }

    fn ring(&mut self, p: Vec3) {
        if self.waves.len() >= 8 {
            self.waves.remove(0);
        }
        self.waves.push(p.extend(0.));
    }

    fn burst(&mut self, p: Vec3, block: Block, power: f32, count: usize) {
        let drop = block.is_water() || block == Block::Kelp;
        if drop {
            self.ring(p);
        }
        let tile = crate::art::tile(block, 2);
        for _ in 0..count {
            if self.fragments.len() >= MAX_BITS {
                break;
            }
            let index = 4 * (self.roll() * (tile.len() / 4) as f32) as usize;
            if !drop && tile[index + 3] == 0 {
                continue;
            }
            let color = if drop {
                if self.roll() < 0.34 {
                    0xd3fcff
                } else {
                    0x7fd6eb
                }
            } else {
                u32::from_be_bytes([0, tile[index], tile[index + 1], tile[index + 2]])
            };
            let angle = self.roll() * std::f32::consts::TAU;
            let outward = Vec3::new(angle.cos(), 0., angle.sin());
            let spread = 0.11 + self.roll() * 0.32;
            let velocity = outward * (0.6 + self.roll() * 1.8) + Vec3::Y * (1. + self.roll() * 3.7);
            let bit = Fragment {
                p: p + outward * spread,
                v: velocity * power,
                remaining: 0.36 + self.roll() * 0.25,
                size: (0.019 + self.roll() * 0.047) * if drop { 0.63 } else { 1. },
                color,
                drop,
            };
            self.fragments.push(bit);
        }
    }

    pub fn update(&mut self, game: &Game, dt: f32) {
        for w in &mut self.waves {
            w.w += dt;
        }
        self.waves.retain(|w| w.w < TTL);
        for f in &mut self.fragments {
            f.remaining -= dt;
            f.v.y -= dt * 17.;
            let next = f.p + f.v * dt;
            let hit = game.world.get(next.floor().as_ivec3());
            if hit.is_solid() {
                if f.drop {
                    f.remaining = 0.;
                } else {
                    f.v = Vec3::new(f.v.x * 0.46, f.v.y.abs() * 0.31, f.v.z * 0.46);
                }
            } else {
                f.p = next;
                if hit.is_water() && f.v.y < 0. && f.p.y.fract() < hit.water_height() {
                    f.remaining = 0.;
                }
            }
        }
        self.fragments.retain(|f| f.remaining > 0.);
        for &event in &game.events {
            match event {
                Event::Break { pos, block } => {
                    self.burst(pos.as_vec3() + Vec3::splat(0.5), block, 1., 15)
                }
                Event::Place { pos, block } if block.is_water() => {
                    self.burst(pos.as_vec3() + Vec3::new(0.5, 0.9, 0.5), block, 0.61, 9);
                }
                Event::Step { pos, block } if block.is_water() => self.ring(pos),
                Event::Splash { pos, speed } => {
                    self.burst(pos, Block::Water, (speed * 0.13).clamp(0.6, 1.43), 25)
                }
                _ => {}
            }
        }
        self.travel += game.velocity().with_y(0.).length() * dt;
        if self.travel > 0.97 && !game.flying {
            self.travel = 0.;
            let foot = game.feet.floor().as_ivec3();
            for y in 0..=2 {
                let p = foot + glam::IVec3::Y * y;
                let b = game.world.get(p);
                if b.is_water() && !game.world.get(p + glam::IVec3::Y).is_water() {
                    let line = p.y as f32 + b.water_height();
                    if (line - game.feet.y).abs() < 1.8 {
                        self.ring(game.feet.with_y(line));
                    }
                    break;
                }
            }
        }
    }

    pub fn waves(&self) -> [[f32; 4]; 8] {
        let mut out = [[0., 0., 0., -1.]; 8];
        for (dest, w) in out.iter_mut().zip(&self.waves) {
            *dest = w.to_array();
        }
        out
    }

    pub fn geometry(&self, out: &mut Vec<Vertex>) {
        for f in &self.fragments {
            let r = f.size * (f.remaining * 6.).min(1.);
            let x = Vec3::X * r;
            let y = Vec3::Y * r * if f.drop { 1.31 } else { 1. };
            let z = Vec3::Z * r;
            for (face, (n, u, v)) in [
                (x, -z, y),
                (-x, z, y),
                (y, x, -z),
                (-y, x, z),
                (z, x, y),
                (-z, -x, y),
            ]
            .into_iter()
            .enumerate()
            {
                let center = f.p + n;
                let attr = (1 << 26) | (1 << 29) | ((f.drop as u32) << 30) | ((face as u32) << 8);
                for (i, offset) in [-u + v, -u - v, u - v, u + v].into_iter().enumerate() {
                    out.push(Vertex {
                        pos: (center + offset).to_array(),
                        attr: attr | ((i as u32) << 11),
                        extra: f.color,
                    });
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn lens_requires_a_continuous_dive_and_drains_in_real_time() {
        for hz in [24, 60, 120, 144, 240] {
            let mut fx = Effects::default();
            let dt = 1. / hz as f32;
            let n = (IMMERSION * hz as f64).ceil() as usize;
            for _ in 0..3 {
                for _ in 1..n {
                    fx.update_lens(Vec3::ZERO, true, true, dt);
                }
                fx.update_lens(Vec3::ZERO, false, false, dt);
                assert_eq!(fx.lens_water(), 0.);
            }
            for i in 0..n {
                fx.update_lens(Vec3::ZERO, true, i == 0, dt);
                assert_eq!(fx.lens_water(), 0.);
            }
            for i in 0..=hz * 2 {
                fx.update_lens(Vec3::ZERO, false, false, dt);
                let expected = (1. - i as f64 / (hz as f64 * DRY_TIME)).max(0.);
                assert!((fx.lens_water() - expected as f32).abs() < 1e-6);
            }
            assert_eq!(fx.lens_water(), 0.);
        }
    }

    #[test]
    fn bursts_have_bounded_lifetime_and_geometry() {
        let g = Game::new(618);
        let mut fx = Effects::default();
        for _ in 0..50 {
            fx.burst(g.eye(), Block::Water, 1., 25);
        }
        let mut quads = vec![];
        fx.geometry(&mut quads);
        assert_eq!(quads.len(), MAX_BITS * 24);
        assert_eq!(fx.waves.len(), 8);
        for _ in 0..180 {
            fx.update(&g, 1. / 60.);
        }
        assert!(fx.fragments.is_empty() && fx.waves.is_empty());
    }
}
