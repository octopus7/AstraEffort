use super::{Block, Event, Game, Input, water};
use crate::world::{HALF, HEIGHT, World};
use glam::{IVec3, Vec3};

// Each physics slice moves at most 0.3 blocks, even at terminal velocity.
const HZ: f32 = 120.0;
const RADIUS: f32 = 0.30;
const BODY: f32 = 1.80;
const LOWER: Vec3 = Vec3::new(-RADIUS, 0.0, -RADIUS);
const UPPER: Vec3 = Vec3::new(RADIUS, BODY, RADIUS);
const LIMIT: f32 = HALF as f32 - RADIUS;
const CEILING: f32 = HEIGHT as f32 + 32.0;
const SKIN: Vec3 = Vec3::splat(0.0001);

#[derive(Default)]
pub(super) struct Motion {
    pub velocity: Vec3,
    pub grounded: bool,
    pub crouch: f32,
    coyote: f32,
    buffered_jump: f32,
    stride: f32,
    splash_delay: f32,
}

fn occupied(feet: Vec3) -> (IVec3, IVec3) {
    (
        (feet + LOWER + SKIN).floor().as_ivec3(),
        (feet + UPPER - SKIN).floor().as_ivec3(),
    )
}

pub(super) fn overlaps(feet: Vec3, pos: IVec3) -> bool {
    let (lo, hi) = occupied(feet);
    pos.cmpge(lo).all() && pos.cmple(hi).all()
}

fn collides(world: &World, feet: Vec3) -> bool {
    let (lo, hi) = occupied(feet);
    for y in lo.y..=hi.y {
        for z in lo.z..=hi.z {
            for x in lo.x..=hi.x {
                if world.get(IVec3::new(x, y, z)).is_solid() {
                    return true;
                }
            }
        }
    }
    false
}

pub(super) fn valid_feet(world: &World, feet: Vec3) -> bool {
    feet.is_finite()
        && feet.x.abs() <= LIMIT
        && feet.z.abs() <= LIMIT
        && (0.0..=CEILING).contains(&feet.y)
        && !collides(world, feet)
}

pub(super) fn supported(world: &World, feet: Vec3) -> bool {
    feet.y <= 0.002 || collides(world, feet - Vec3::Y * 0.002)
}

/// Resolve one axis onto the contacted face. Sliding on the other axes remains
/// possible, and a standing player rests at an exact integer height.
fn slide(world: &World, feet: &mut Vec3, axis: usize, delta: f32, sneak: bool) -> bool {
    if delta == 0.0 {
        return false;
    }
    let before = feet[axis];
    let target = before + delta;
    feet[axis] = if axis == 1 {
        target.clamp(0.0, CEILING)
    } else {
        target.clamp(-LIMIT, LIMIT)
    };
    let (lo, hi) = occupied(*feet);
    for y in lo.y..=hi.y {
        for z in lo.z..=hi.z {
            for x in lo.x..=hi.x {
                let cell = IVec3::new(x, y, z);
                if world.get(cell).is_solid() {
                    let face = cell[axis] as f32;
                    if delta > 0.0 {
                        feet[axis] = feet[axis].min(face - UPPER[axis]);
                    } else {
                        feet[axis] = feet[axis].max(face + 1.0 - LOWER[axis]);
                    }
                }
            }
        }
    }
    if sneak && !supported(world, *feet) {
        feet[axis] = before;
    }
    feet[axis] != target
}

fn approach(now: f32, target: f32, change: f32) -> f32 {
    now + (target - now).clamp(-change, change)
}

impl Game {
    pub fn respawn(&mut self) {
        let (mut feet, yaw, pitch) = self.world.spawn();
        while collides(&self.world, feet) && feet.y < HEIGHT as f32 {
            feet.y += 1.0;
        }
        self.feet = feet;
        self.yaw = yaw;
        self.pitch = pitch;
        self.flying = false;
        self.motion = Motion {
            grounded: supported(&self.world, feet),
            ..Motion::default()
        };
        self.previous = Input::default();
        self.action_delay = 0.0;
    }

    pub fn toggle_flight(&mut self) {
        self.flying = !self.flying;
        self.motion.velocity.y = 0.0;
        if !self.flying {
            self.motion.velocity = self.motion.velocity.clamp_length_max(7.6);
        }
        self.motion.coyote = 0.0;
        self.motion.buffered_jump = 0.0;
        self.motion.grounded = !self.flying && supported(&self.world, self.feet);
    }

    pub(super) fn move_player(&mut self, dt: f32, input: &Input) {
        if input.jump && !self.previous.jump {
            self.motion.buffered_jump = 0.14;
        }
        let (sin, cos) = self.yaw.sin_cos();
        let direction = (Vec3::new(sin, 0.0, -cos) * axis(input.forward, input.back)
            + Vec3::new(cos, 0.0, sin) * axis(input.right, input.left))
        .normalize_or_zero();
        let steps = (dt * HZ).ceil() as usize;
        for _ in 0..steps {
            self.move_slice(dt / steps as f32, input, direction);
        }
    }

    fn move_slice(&mut self, dt: f32, input: &Input, dir: Vec3) {
        let m = &mut self.motion;
        let start = self.feet;
        let depth = water::depth(&self.world, start);
        let swim = !self.flying && depth > 0.50;
        let sneak = input.descend && !self.flying && !swim && m.grounded;
        let vertical = axis(input.jump, input.descend);
        let moving = dir != Vec3::ZERO;
        m.crouch = approach(m.crouch, if sneak { 1.0 } else { 0.0 }, dt * 8.0);
        m.splash_delay = (m.splash_delay - dt).max(0.0);
        m.buffered_jump = (m.buffered_jump - dt).max(0.0);
        m.coyote = if m.grounded {
            0.095
        } else {
            (m.coyote - dt).max(0.0)
        };

        let (speed, acceleration) = if self.flying {
            (if input.sprint { 19.0 } else { 9.0 }, 66.0)
        } else if swim {
            (if input.sprint { 5.6 } else { 3.5 }, 18.0)
        } else if sneak {
            (1.85, 54.0)
        } else {
            let accel = if m.grounded {
                if moving { 44.0 } else { 56.0 }
            } else if moving {
                14.0
            } else {
                5.5
            };
            (if input.sprint { 7.6 } else { 4.9 }, accel)
        };

        let mut target = speed * dir;
        if swim {
            target += water::current(&self.world, start + Vec3::Y * 0.2) * 1.45;
        }
        if self.flying {
            target.y = speed * vertical;
            target = target.clamp_length_max(speed);
        }
        let change = (target - m.velocity)
            .with_y(0.0)
            .clamp_length_max(acceleration * dt);
        m.velocity += change;

        if self.flying {
            m.velocity.y = approach(m.velocity.y, target.y, 60.0 * dt);
        } else if swim {
            // Give a swimmer pushing against a quay enough lift to clear the lip.
            let probe = start + dir * 0.12;
            let vy = if vertical == 0.0 {
                -0.95
            } else {
                4.25 * vertical
            };
            m.velocity.y = approach(m.velocity.y, vy + target.y, 44.0 * dt);
            if vertical > 0.0 && moving && depth < 1.4 && collides(&self.world, probe) {
                // A bank may meet the tide or stand one block above it. Require
                // headroom at the destination so this never scales a sheer wall.
                let lip = probe.with_y((start.y + depth - 0.0001).ceil());
                if !collides(&self.world, lip) {
                    m.velocity.y = m.velocity.y.max(7.1);
                } else if !collides(&self.world, lip + Vec3::Y) {
                    m.velocity.y = m.velocity.y.max(9.7);
                }
            }
            m.buffered_jump = 0.0;
        } else {
            // Buffered presses forgive a slightly early takeoff. Holding the key
            // repeats only after touching ground, never during the upward arc.
            if m.coyote > 0.0 && (m.buffered_jump > 0.0 || (input.jump && m.grounded)) {
                m.velocity.y = 8.05;
                m.coyote = 0.0;
                m.buffered_jump = 0.0;
                m.grounded = false;
                self.events.push(Event::Jump { pos: start });
            }
            m.velocity.y = (m.velocity.y - 24.0 * dt).max(-35.0);
        }

        let was_grounded = m.grounded;
        let impact = -m.velocity.y;
        for i in [0, 2, 1] {
            if slide(
                &self.world,
                &mut self.feet,
                i,
                m.velocity[i] * dt,
                i != 1 && sneak && m.grounded,
            ) {
                m.velocity[i] = 0.0;
            }
        }
        m.grounded = !self.flying && m.velocity.y <= 0.0 && supported(&self.world, self.feet);
        let floor = (self.feet - Vec3::Y * 0.01).floor().as_ivec3();
        let mut surface = self.world.get(floor);
        if !surface.is_solid() && m.grounded {
            // Standing on a rim can leave the avatar's center over empty air.
            let (lo, hi) = occupied(self.feet);
            for x in lo.x..=hi.x {
                for z in lo.z..=hi.z {
                    let block = self.world.get(IVec3::new(x, floor.y, z));
                    if block.is_solid() {
                        surface = block;
                    }
                }
            }
        }
        if !was_grounded && m.grounded && impact > 4.5 && !swim {
            self.events.push(Event::Land {
                pos: self.feet,
                block: surface,
                speed: impact,
            });
        }
        let traveled = (self.feet - start).with_y(0.0).length();
        if m.grounded && !swim && moving {
            m.stride += traveled;
            let interval = if input.sprint && !sneak { 2.1 } else { 1.75 };
            if m.stride >= interval {
                m.stride -= interval;
                self.events.push(Event::Step {
                    pos: self.feet,
                    block: if depth > 0.06 { Block::Water } else { surface },
                });
            }
        } else {
            m.stride = 0.0;
        }
        let new_depth = water::depth(&self.world, self.feet);
        if m.splash_delay == 0.0 && (depth > 0.08) != (new_depth > 0.08) {
            let speed = impact.abs().max(traveled / dt);
            if speed > 1.0 {
                m.splash_delay = 0.3;
                self.events.push(Event::Splash {
                    pos: self.feet + Vec3::Y * new_depth.min(1.8),
                    speed,
                });
            }
        }
    }
}

fn axis(positive: bool, negative: bool) -> f32 {
    positive as u8 as f32 - negative as u8 as f32
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::game::flat_game;

    fn run(game: &mut Game, frames: u32, input: Input) {
        for _ in 0..frames {
            game.update(1.0 / 60.0, &input);
            assert!(
                valid_feet(&game.world, game.feet),
                "collision at {:?}",
                game.feet
            );
        }
    }

    #[test]
    fn walking_uses_heading_and_diagonals_obey_the_speed_cap() {
        let mut game = flat_game();
        run(
            &mut game,
            60,
            Input {
                forward: true,
                ..Input::default()
            },
        );
        assert!((game.feet.x - 0.5).abs() < 0.001 && game.feet.z < -4.0);
        assert!(game.grounded());
        assert!(game.events.iter().any(|e| matches!(
            e,
            Event::Step {
                block: Block::Stone,
                ..
            }
        )));
        let walk = game.velocity().length();
        run(
            &mut game,
            60,
            Input {
                forward: true,
                right: true,
                ..Input::default()
            },
        );
        assert!((walk - game.velocity().length()).abs() < 0.001);
        game.yaw = std::f32::consts::FRAC_PI_2;
        run(
            &mut game,
            30,
            Input {
                forward: true,
                sprint: true,
                ..Input::default()
            },
        );
        assert!(game.velocity().x > walk * 1.4);
    }

    #[test]
    fn jump_clears_one_voxel_and_a_low_ceiling_stops_the_head() {
        let mut game = flat_game();
        let jump = Input {
            jump: true,
            ..Input::default()
        };
        run(&mut game, 1, jump);
        run(&mut game, 19, Input::default());
        assert!((5.2..5.5).contains(&game.feet.y));
        run(&mut game, 30, Input::default());
        assert_eq!(game.feet.y, 4.0);
        assert!(game.grounded());
        assert!(game.events.iter().any(|e| matches!(e, Event::Land { .. })));
        game.world.set(IVec3::new(0, 6, 0), Block::Planks);
        run(&mut game, 1, jump);
        run(&mut game, 2, Input::default());
        assert!(game.feet.y <= 4.2);
        assert!(game.velocity().y <= 0.0);
    }

    #[test]
    fn flying_and_falling_cannot_tunnel_through_thin_surfaces() {
        let mut game = flat_game();
        for y in 4..8 {
            game.world.set(IVec3::new(0, y, -2), Block::Stone);
        }
        game.toggle_flight();
        let sprint = Input {
            sprint: true,
            forward: true,
            ..Input::default()
        };
        for _ in 0..5 {
            game.update(0.2, &sprint);
        }
        assert!((game.feet.z + 0.7).abs() < 0.001);
        run(
            &mut game,
            150,
            Input {
                jump: true,
                sprint: true,
                ..Input::default()
            },
        );
        assert!(game.feet.y > 40.0);
        game.toggle_flight();
        for _ in 0..16 {
            game.update(0.2, &Input::default());
        }
        assert_eq!(game.feet.y, 4.0);
        assert!(game.grounded());
    }

    #[test]
    fn sneaking_guards_ledge_but_walking_can_leave_it() {
        let mut game = flat_game();
        game.feet.y = 6.0;
        game.world.set(IVec3::new(0, 5, 0), Block::Stone);
        run(
            &mut game,
            90,
            Input {
                forward: true,
                descend: true,
                ..Input::default()
            },
        );
        assert_eq!(game.feet.y, 6.0);
        assert!(game.feet.z < 0.0 && game.feet.z >= -RADIUS);
        run(
            &mut game,
            35,
            Input {
                forward: true,
                ..Input::default()
            },
        );
        assert_eq!(game.feet.y, 4.0);
    }

    #[test]
    fn swimming_uses_waterline_and_entry_emits_one_splash() {
        let mut game = flat_game();
        for y in 4..8 {
            game.world.set(IVec3::new(0, y, 0), Block::Water);
        }
        game.feet.y = 10.0;
        run(&mut game, 75, Input::default());
        assert!(game.underwater());
        assert_eq!(
            game.events
                .iter()
                .filter(|e| matches!(e, Event::Splash { .. }))
                .count(),
            1
        );
        run(
            &mut game,
            65,
            Input {
                jump: true,
                ..Input::default()
            },
        );
        assert!(!game.underwater());
        assert!(game.feet.y > 7.0);
        run(
            &mut game,
            45,
            Input {
                descend: true,
                ..Input::default()
            },
        );
        assert!(game.underwater());
        assert_eq!(game.fluid_stats(), (0, 0));
    }

    #[test]
    fn a_swimmer_can_exit_a_one_block_deep_pool() {
        let mut game = flat_game();
        for z in -2..=1 {
            game.world.set(IVec3::new(0, 4, z), Block::Water);
        }
        game.world.set(IVec3::new(0, 4, -3), Block::Planks);
        run(
            &mut game,
            45,
            Input {
                forward: true,
                ..Input::default()
            },
        );
        run(
            &mut game,
            24,
            Input {
                jump: true,
                forward: true,
                ..Input::default()
            },
        );
        assert!(game.feet.z < -2.0 && game.feet.y >= 5.0, "{:?}", game.feet);
    }

    #[test]
    fn swimming_can_clear_a_low_jetty_but_not_a_tall_wall() {
        for (height, can_exit) in [(2, true), (3, false)] {
            let mut game = flat_game();
            for z in -2..=1 {
                game.world.set(IVec3::new(0, 4, z), Block::Water);
            }
            for y in 4..4 + height {
                game.world.set(IVec3::new(0, y, -3), Block::Planks);
            }
            let mut input = Input {
                forward: true,
                ..Input::default()
            };
            run(&mut game, 45, input);
            input.jump = true;
            run(&mut game, 36, input);
            assert_eq!(game.feet.z < -2.0, can_exit, "{:?}", game.feet);
        }
    }
}
