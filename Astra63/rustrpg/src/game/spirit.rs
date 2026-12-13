//! The elf's spirits travel in world space. A live target can move during
//! flight. A defeated target fades out without crediting a second kill.
use super::*;

const RANGE: f32 = 24.;

pub struct SpiritArrow {
    origin: Vec3,
    destination: Vec3,
    bend: Vec3,
    target: Option<u32>,
    duration: f32,
    power: f32,
    pub stage: usize,
    pub phase: f32,
}

impl SpiritArrow {
    pub fn position(&self, t: f32) -> Vec3 {
        self.origin.lerp(self.destination, t) + self.bend * (4. * t * (1. - t))
    }

    pub fn tint(&self) -> Vec3 {
        match self.stage {
            4 => vec3(0.42, 0.84, 1.),
            5 => vec3(1., 0.84, 0.33),
            _ => vec3(0.21, 1., 0.66),
        }
    }
}

fn arrow_count(stage: usize) -> usize {
    match stage {
        4 => 7,
        5 => 3,
        _ => 1,
    }
}

fn center(e: &Enemy) -> Vec3 {
    e.p + Vec3::Y * (e.kind.height() * 0.59)
}

fn priority(e: &Enemy, origin: Vec3, facing: Vec3, wide: bool) -> Option<f32> {
    let delta = planar(e.p - origin);
    let distance = delta.length();
    let alignment = facing.dot(delta.normalize_or(facing));
    if !e.alive()
        || distance > RANGE
        || (distance > 3. && alignment < if wide { -0.16 } else { 0.35 })
    {
        return None;
    }
    Some(distance + 7. * (1. - alignment))
}

impl Game {
    pub fn spirit_target(&self) -> Option<&Enemy> {
        // The indicator, pose and release share one target during a draw.
        // Losing the target allows a fresh choice, as does the next draw.
        if self.hero.swing > 0.
            && !self.hero.dealt
            && let Some(id) = self.draw_target
            && let Some(e) = self.enemies.iter().find(|e| {
                e.id == id
                    && e.alive()
                    && planar(e.p - self.hero.p).length_squared() <= RANGE * RANGE
            })
        {
            return Some(e);
        }
        let facing = forward(self.yaw);
        self.enemies
            .iter()
            .filter_map(|e| priority(e, self.hero.p, facing, false).map(|s| (s, e)))
            .min_by(|a, b| a.0.total_cmp(&b.0))
            .map(|(_, e)| e)
    }

    pub(super) fn capture_target(&mut self) -> Option<Vec3> {
        let target = self.spirit_target().map(|e| (e.id, e.p));
        self.draw_target = target.map(|(id, _)| id);
        target.map(|(_, pos)| planar(pos - self.hero.p).normalize_or(forward(self.yaw)))
    }

    pub fn spirit_choices(&self, stage: usize) -> Vec<(u32, Vec3)> {
        let facing = forward(self.hero.yaw);
        let mut targets: Vec<_> = self
            .enemies
            .iter()
            .filter_map(|e| {
                let score = priority(e, self.hero.p, facing, stage >= 4)?;
                let pinned = stage != 5 && self.draw_target == Some(e.id);
                Some((if pinned { -1. } else { score }, e.id, center(e)))
            })
            .collect();
        targets.sort_by(|a, b| a.0.total_cmp(&b.0));
        targets
            .into_iter()
            .take(arrow_count(stage))
            .map(|(_, id, p)| (id, p))
            .collect()
    }

    pub(super) fn fire_spirits(&mut self, stage: usize) {
        let p = self.hero.p;
        let facing = forward(self.hero.yaw);
        let right = facing.cross(Vec3::Y);
        let origin = p + Vec3::Y * 1.105 + facing * 0.54 - right * 0.047;
        if self.mode == Mode::Select {
            let count = arrow_count(stage);
            for i in 0..count {
                let fan = (i as f32 - (count - 1) as f32 * 0.5) / 3.;
                let dest = origin
                    + facing * (1.34 - 0.32 * fan.abs())
                    + Vec3::Y * (fan * 0.92 - 0.12)
                    + right * fan * 0.43;
                self.arrows.push(SpiritArrow {
                    origin,
                    destination: dest,
                    bend: Vec3::Y * (0.09 + 0.14 * fan) + right * fan * 0.22,
                    target: None,
                    duration: 0.4 + 0.022 * i as f32,
                    power: 0.,
                    stage,
                    phase: 0.,
                });
            }
            self.cues.push(Cue::Spirit);
            return;
        }
        let targets = self.spirit_choices(stage);
        let count = arrow_count(stage);
        let n = targets.len().max(1);
        for i in 0..count {
            let target = targets.get(i % n).copied();
            let side = i as f32 - (count - 1) as f32 * 0.5;
            let destination = target.map_or_else(
                || origin + facing * RANGE + right * side * 2.,
                |(_, destination)| destination,
            );
            let distance = origin.distance(destination);
            let bend = if count == 1 {
                Vec3::Y * distance * 0.028
            } else {
                (right * side * 0.79 + Vec3::Y * (1.27 + side.abs() * 0.41))
                    * (distance / 6.).clamp(0.4, 1.25)
            };
            // Share a volley across distinct targets. Against a lone boss
            // the seven lights concentrate, with a capped total damage.
            let shares = (count - 1 - i % n) / n + 1;
            let power = [65., 72., 79., 100., 151., 112.][stage] / (shares as f32).powf(0.78);
            self.arrows.push(SpiritArrow {
                target: target.map(|(id, _)| id),
                origin,
                destination,
                bend,
                duration: (distance / 30.).max(0.078)
                    + if count > 1 {
                        0.11 + 0.026 * i as f32
                    } else {
                        0.
                    },
                phase: 0.,
                stage,
                power,
            });
        }
        self.cues.push(Cue::Spirit);
    }

    pub(super) fn advance_spirits(&mut self, dt: f32) {
        let mut i = 0;
        let mut impact = false;
        while i < self.arrows.len() {
            let arrow = &mut self.arrows[i];
            let target = arrow
                .target
                .and_then(|id| self.enemies.iter().position(|e| e.id == id && e.alive()));
            if let Some(index) = target {
                arrow.destination = center(&self.enemies[index]);
            }
            arrow.phase += dt / arrow.duration;
            if arrow.phase < 1. {
                i += 1;
                continue;
            }
            let arrow = self.arrows.swap_remove(i);
            if let Some(index) = target {
                let direction =
                    planar(arrow.destination - arrow.origin).normalize_or(forward(self.hero.yaw));
                self.inflict(index, arrow.stage, direction, arrow.power, arrow.tint());
                impact = true;
            }
        }
        if impact {
            self.shake = self.shake.max(0.016);
            self.cues.push(Cue::Hit);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::STEP;

    fn elf() -> Game {
        let mut g = Game::new(Vec::new());
        g.hero.role = Role::Elf;
        g
    }

    #[test]
    fn the_indicated_enemy_stays_selected_during_a_draw() {
        let mut g = elf();
        g.enemies.truncate(2);
        g.enemies[0].p = at(0., 0.);
        g.enemies[1].p = at(2., -2.);
        g.begin_attack(false, Vec3::ZERO);
        assert_eq!(g.draw_target, Some(0));
        // The two enemies change order and the camera pans mid-animation.
        g.enemies[0].p = at(-3., -1.);
        g.enemies[1].p = at(0., 4.);
        g.yaw = 0.8;
        for _ in 0..30 {
            g.move_hero(Input::default(), STEP);
        }
        assert_eq!(g.arrows[0].target, Some(0));
        assert!(g.draw_target.is_none());
        assert_eq!(g.spirit_target().unwrap().id, 1);
    }

    #[test]
    fn a_defeated_enemy_is_replaced_before_release() {
        let mut g = elf();
        g.begin_attack(true, Vec3::ZERO);
        let first = g.draw_target.unwrap();
        g.enemies[first as usize].hp = 0.;
        g.move_hero(Input::default(), STEP);
        let active = g.spirit_target().unwrap().id;
        assert_ne!(active, first);
        assert_eq!(g.spirit_choices(4)[0].0, active);
        g.fire_spirits(4);
        assert_eq!(g.arrows[0].target, Some(active));
        assert!(g.arrows.iter().all(|a| a.target != Some(first)));
    }

    #[test]
    fn volley_replaces_a_target_out_of_range_and_matches_the_markers() {
        let mut g = elf();
        g.enemies.truncate(3);
        g.enemies[0].p = at(0., 5.);
        g.enemies[1].p = at(3., -1.);
        g.enemies[2].p = at(-2., 1.);
        g.begin_attack(true, Vec3::ZERO);
        assert_eq!(g.draw_target, Some(0));
        g.enemies[0].p = at(0., -21.);
        g.move_hero(Input::default(), STEP);
        let markers = g.spirit_choices(4);
        assert_eq!(markers.len(), 2);
        assert_eq!(g.draw_target, Some(markers[0].0));
        for _ in 0..47 {
            g.move_hero(Input::default(), STEP);
        }
        assert_eq!(g.arrows.len(), 7);
        for (i, arrow) in g.arrows.iter().enumerate() {
            assert_eq!(arrow.target, Some(markers[i % 2].0));
            assert_ne!(arrow.target, Some(0));
        }
    }

    #[test]
    fn shots_travel_and_do_not_advance_in_menus() {
        let mut game = elf();
        let enemy = game.spirit_target().unwrap().id;
        let hp = game.enemies[enemy as usize].hp;
        game.tick(
            Input {
                attack: true,
                ..Default::default()
            },
            STEP,
        );
        for _ in 0..28 {
            game.tick(Input::default(), STEP);
        }
        assert_eq!(game.arrows.len(), 1);
        let phase = game.arrows[0].phase;
        assert_eq!(game.enemies[enemy as usize].hp, hp);
        game.mode = Mode::Pause;
        for _ in 0..70 {
            game.tick(Input::default(), STEP);
        }
        assert_eq!(game.arrows[0].phase, phase);
        game.mode = Mode::Play;
        for _ in 0..38 {
            game.tick(Input::default(), STEP);
        }
        assert!(game.arrows.is_empty());
        assert_eq!(game.hits, 1);
        assert!(game.enemies[enemy as usize].hp < hp);
        assert_eq!(game.hero.p.z, 9.);
    }

    #[test]
    fn camera_and_hero_choice_stay_separate_from_battle() {
        let mut preview = Game::showcase(Role::Elf, false);
        for _ in 0..400 {
            preview.tick(
                Input {
                    attack: true,
                    special: true,
                    ..Input::default()
                },
                STEP,
            );
        }
        assert!(preview.enemies.is_empty() && !preview.started && preview.arrows.is_empty());
        assert!(preview.time > 3. && preview.elapsed == 0.);
        let mut g = elf();
        g.enemies.truncate(1);
        g.enemies[0].p = at(0., -2.);
        for aspect in [0.8, 16. / 9., 2.33] {
            for zoom in [3.1, 5.15, 8.] {
                g.distance = zoom;
                let (view, _) = g.camera(aspect);
                let head = view.project_point3(g.hero.p + Vec3::Y * 1.32);
                let target = view.project_point3(center(&g.enemies[0]));
                assert!(head.is_finite() && target.is_finite());
                assert!(
                    (head.x - target.x) * aspect > 0.12,
                    "aspect {aspect}, zoom {zoom}, target {target:?}, head {head:?}"
                );
            }
        }
    }

    #[test]
    fn an_unbound_arrow_expires_without_dealing_damage() {
        let mut game = elf();
        game.enemies.truncate(1);
        game.enemies[0].p = at(0., -24.);
        assert!(game.spirit_target().is_none());
        game.fire_spirits(0);
        for _ in 0..120 {
            game.advance_spirits(STEP);
        }
        assert_eq!(game.hits, 0);
        assert!(game.arrows.is_empty());
    }

    #[test]
    fn volley_splits_and_reset_preserves_the_hero() {
        let mut game = elf();
        game.fire_spirits(4);
        assert_eq!(game.arrows.len(), 7);
        let ids: std::collections::HashSet<_> =
            game.arrows.iter().filter_map(|a| a.target).collect();
        assert_eq!(ids.len(), 7);
        for _ in 0..120 {
            game.advance_spirits(STEP);
        }
        assert_eq!(game.hits, 7);
        game.fire_spirits(0);
        game.restart();
        assert_eq!(game.hero.role, Role::Elf);
        assert!(game.arrows.is_empty() && !game.started);
    }

    #[test]
    fn multiple_spirits_cannot_collect_the_same_kill() {
        let mut g = elf();
        g.enemies.truncate(1);
        g.enemies[0].hp = 1.;
        g.fire_spirits(4);
        for _ in 0..120 {
            g.advance_spirits(STEP);
        }
        assert_eq!(g.kills, 1);
        assert_eq!(g.earned, 1);
        assert_eq!(g.gems.len(), 1);
        assert!(g.arrows.is_empty());
    }

    #[test]
    fn elf_can_finish_all_three_waves() {
        let mut game = Game::new(crate::world::World::new().trees);
        game.hero.role = Role::Elf;
        let mut shots = 0;
        for _ in 0..120 * 150 {
            if game.mode == Mode::Reward {
                game.reward(0);
            }
            if game.mode != Mode::Play {
                break;
            }
            let input = crate::replay::follow(&mut game);
            game.tick(input, STEP);
            shots += game
                .cues
                .drain(..)
                .filter(|c| matches!(c, Cue::Spirit))
                .count();
        }
        eprintln!(
            "Elf {:?}, {:.2}s, {} releases, {} kills, {} HP",
            game.mode, game.elapsed, shots, game.kills, game.hero.hp
        );
        assert!(shots > 0);
        assert_eq!(game.mode, Mode::Victory);
        assert_eq!(game.hero.level, 3);
        assert_eq!(game.kills, 28);
        assert_eq!(game.coins, game.earned);
    }
}
