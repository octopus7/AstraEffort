//! Fixed-step visual state, separate from game movement and hit detection.
//! It is cloned with Hero so a sampled trail follows the same pose as the mesh.
use super::*;

#[derive(Clone, Default)]
pub struct Motion {
    pub inertia: Vec3,
    pub bank: f32,
    pub compression: f32,
    pub rise: f32,
    pub stance: f32,
    pub guard: f32,
    pub hair: Chain,
    pub tails: [Chain; 2],
    pub hem: Chain,
    last_velocity: Vec3,
    slow_velocity: Vec3,
    yaw: Option<f32>,
    landing: f32,
    lift: f32,
}

#[derive(Clone, Default)]
pub struct Spring {
    pub angle: Vec3,
    speed: Vec3,
}

impl Spring {
    fn advance(&mut self, target: Vec3, frequency: f32, damping: f32, dt: f32) {
        let force = (target - self.angle) * (frequency * frequency)
            - self.speed * (2. * damping * frequency);
        self.speed = (self.speed + force * dt).clamp_length_max(9.);
        self.angle = (self.angle + self.speed * dt).clamp_length_max(0.64);
    }
}

#[derive(Clone, Default)]
pub struct Chain {
    pub base: Spring,
    pub tip: Spring,
}

impl Chain {
    fn advance(&mut self, pull: Vec3, gust: Vec3, frequency: f32, dt: f32) {
        self.base.advance(pull, frequency, 0.69, dt);
        // Angles of the second joint are relative to the parent. Its delayed
        // response lets the free end continue moving when the root stops.
        let tip = self.base.angle * 0.53 - self.base.speed * 0.031 + gust;
        self.tip.advance(tip, frequency * 0.77, 0.54, dt);
    }
}

impl Hero {
    pub(super) fn animate(&mut self, dt: f32, climate: &crate::climate::Climate) {
        let heading = self.pose_yaw();
        let facing = heading - self.spin();
        let m = &mut self.motion;
        let blend = |speed: f32| 1. - (-speed * dt).exp();
        let omega = m.yaw.replace(facing).map_or(0., |old| {
            ((facing - old + PI).rem_euclid(TAU) - PI) / dt.max(0.0001)
        });
        let vel = planar(self.vel);
        m.slow_velocity += (vel - m.slow_velocity) * blend(6.5);
        let lag = ((m.slow_velocity - vel) / 4.).clamp_length_max(1.);
        m.inertia += (lag - m.inertia) * blend(17.);
        let turn = (omega / 9.).clamp(-1., 1.);
        let lean = if self.stage >= 3 && self.swing > 0. {
            0.
        } else {
            turn
        };
        m.bank += (lean * self.run - m.bank) * blend(11.);
        let support = if self.guard || self.counter > 0. {
            1.
        } else {
            0.
        };
        m.guard += (support - m.guard) * blend(23.);
        let resting = (1. - self.run * 3.).max(0.) * (1. - support);
        m.stance += (resting - m.stance) * blend(5.);
        if self.air <= 0.001 && m.last_velocity.y < -2. {
            m.landing = (-m.last_velocity.y / 7.).min(1.);
        }
        if self.vel.y > 5. && m.last_velocity.y <= 0. {
            m.lift = 1.;
        }
        // Compress at takeoff and absorb the landing over separate envelopes.
        m.compression += (m.landing - m.compression) * blend(23.);
        m.landing *= (-11. * dt).exp();
        m.rise = m.lift;
        m.lift *= (-24. * dt).exp();
        // Project meadow wind and relative airflow onto the character's
        // current axes. A turn, a hard stop and landing have distinct impulses.
        let wind = climate.wind;
        let force = (0.68
            + 0.25 * (wind * 2.6 + self.p.x * 0.36).sin()
            + 0.12 * (wind * 4.2 - self.p.z * 0.44).cos())
            * (1. + climate.sky.x * 0.38 + climate.sky.y * 0.76);
        let breeze = vec3(0.96, 0., 0.28) * force;
        let front = forward(facing);
        let right = front.cross(Vec3::Y);
        let air = (breeze * 0.92 - vel * 0.69 - m.slow_velocity * 0.31) / 6.25;
        let side = air.dot(right).clamp(-1., 1.);
        let back = (-air.dot(front)).clamp(-0.24, 1.3);
        let lift = (-self.vel.y / 8.).clamp(-0.75, 1.) + 0.58 * m.compression;
        let pulse = self.step.sin() * self.run;
        let gust = vec3(
            -0.038 * (wind * 3.4).sin(),
            0.04 * (wind * 2.1).cos(),
            0.073 * (wind * 2.4).sin(),
        ) * force;
        let hair = vec3(
            -0.25 * back - 0.14 * lift - 0.038 * pulse,
            0.21 * turn,
            0.26 * side + 0.12 * turn,
        );
        m.hair.advance(
            hair,
            gust * 0.78,
            if self.role == Role::Elf { 16. } else { 20. },
            dt,
        );
        let cloth = vec3(-0.145 * back - 0.08 * lift, 0.21 * turn, 0.098 * side);
        m.hem.advance(cloth, gust * 0.63, 21., dt);
        for (i, panel) in m.tails.iter_mut().enumerate() {
            let s = 2. * i as f32 - 1.;
            let drag = vec3(
                -0.38 * back - 0.16 * lift - 0.072 * pulse * s - 0.09 * turn.abs(),
                0.32 * turn + 0.12 * side,
                0.29 * side + 0.12 * turn + s * 0.104 * turn.abs(),
            );
            let fold = vec3(0.058 * (wind * 4.1 + 1.7 * s).cos(), 0.04 * s * pulse, 0.);
            panel.advance(drag, gust + fold, 12.5 + s * 0.7, dt);
        }
        m.last_velocity = self.vel;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{
        STEP,
        climate::{Climate, Weather},
    };

    #[test]
    fn garment_settles_after_a_turn_and_reacts_to_gusts() {
        let mut clear = Climate::preset(Weather::Clear, 11.);
        let mut rain = Climate::preset(Weather::Rain, 11.);
        let mut calm = Hero::new();
        let mut windy = Hero::new();
        let mut delta = 0_f32;
        for tick in 0..480 {
            let running = tick < 120;
            clear.tick(STEP);
            rain.tick(STEP);
            for (h, weather) in [(&mut calm, &clear), (&mut windy, &rain)] {
                h.yaw = if tick > 80 { PI * 0.5 } else { 0. };
                h.vel = if running {
                    forward(h.yaw) * 6.25
                } else {
                    Vec3::ZERO
                };
                h.animate(STEP, weather);
                for chain in [
                    &h.motion.hair,
                    &h.motion.tails[0],
                    &h.motion.tails[1],
                    &h.motion.hem,
                ] {
                    assert!(chain.base.angle.length() < 0.65 && chain.tip.angle.length() < 0.65);
                }
            }
            if tick == 125 {
                assert!(calm.motion.tails[0].base.angle.length() > 0.16);
            }
            if tick > 320 {
                delta = delta.max(
                    calm.motion
                        .hair
                        .tip
                        .angle
                        .distance(windy.motion.hair.tip.angle),
                );
            }
        }
        assert!(calm.motion.tails[0].base.angle.length() < 0.10);
        assert!(delta > 0.02);
    }

    #[test]
    fn pausing_and_resampling_do_not_integrate_motion() {
        let mut g = Game::new(vec![]);
        let mut world = crate::world::World::new();
        for _ in 0..65 {
            g.tick(
                Input {
                    movement: Vec3::X,
                    ..Input::default()
                },
                STEP,
            );
        }
        let pose = world.update(&g);
        g.mode = Mode::Pause;
        for _ in 0..120 {
            g.tick(Input::default(), STEP);
        }
        let held = world.update(&g);
        assert_eq!(pose.skin, held.skin);
        assert_eq!(pose.ends, held.ends);
        g.restart();
        assert_eq!(g.hero.motion.hair.tip.angle, Vec3::ZERO);
        assert_eq!(g.hero.motion.tails[0].base.angle, Vec3::ZERO);
    }
}
