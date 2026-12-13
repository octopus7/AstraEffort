//! The selection scene owns its camera and actor. It reuses the combat
//! animation timeline without spawning an encounter or advancing the run.
use super::*;

const FRONT: f32 = PI + 0.18;
const PLATFORM_HEIGHT: f32 = 0.165;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Demo {
    Attack,
    Guard,
    Skill,
}

impl Demo {
    pub const ALL: [Self; 3] = [Self::Attack, Self::Guard, Self::Skill];
}

pub struct Showcase {
    pub action: Option<Demo>,
    pub zoom: f32,
    pub reveal: f32,
    target_zoom: f32,
    sweep: f32,
    rotation: f32,
    guard_left: f32,
    guard_flashed: bool,
    remainder: f32,
}

impl Default for Showcase {
    fn default() -> Self {
        Self {
            action: None,
            zoom: 0.,
            reveal: 0.,
            target_zoom: 0.,
            sweep: 0.,
            rotation: FRONT,
            guard_left: 0.,
            guard_flashed: false,
            remainder: 0.,
        }
    }
}

impl Showcase {
    pub fn zoom_by(&mut self, delta: f32) {
        if self.action.is_none() {
            self.target_zoom = (self.target_zoom + delta).clamp(0., 1.);
        }
    }

    pub fn rotate(&mut self, angle: f32) {
        self.rotation = (self.rotation + angle).rem_euclid(TAU);
    }

    pub fn reset_view(&mut self) {
        self.rotation = FRONT;
        self.target_zoom = 0.;
    }

    pub(super) fn lens(&self, aspect: f32) -> (Vec3, f32, f32) {
        // Anchor the zoom at eye height. Widen during a sword sweep to keep
        // its arc clear of the action buttons, especially in narrow windows.
        let narrow = ((1.73 - aspect) / 0.485).clamp(0., 1.);
        let scale = (1.245 / aspect).max(1.);
        let distance =
            5.56 - (4.09 - 0.55 * narrow) * self.zoom + (1.28 + 1.22 * narrow) * self.sweep;
        let focus = vec3(0.51 * narrow * self.sweep, 0.64 + 0.686 * self.zoom, 0.);
        (focus, distance * scale, 27.)
    }
}

impl Game {
    pub fn showcase(role: Role, portrait: bool) -> Self {
        let mut preview = Self::new(Vec::new());
        preview.mode = if portrait {
            Mode::Portrait
        } else {
            Mode::Select
        };
        preview.enemies.clear();
        preview.hero.role = role;
        preview.hero.yaw = FRONT;
        if !portrait {
            preview.hero.p.y += PLATFORM_HEIGHT;
        }
        preview.climate = crate::climate::Climate::preset(crate::climate::Weather::Clear, 10.2);
        preview.climate.set_minute(612);
        preview.time = 0.7;
        preview
    }

    pub fn select_role(&mut self, role: Role) {
        if self.mode != Mode::Select || self.hero.role == role {
            return;
        }
        let p = self.hero.p;
        self.hero = Hero::new();
        self.hero.p = p;
        self.hero.role = role;
        self.hero.yaw = FRONT - 0.42;
        self.showcase = Showcase {
            reveal: 0.62,
            ..Showcase::default()
        };
        self.arrows.clear();
        self.fx.clear();
        self.swing_path.clear();
        self.cues.clear();
        self.cues.push(Cue::Gem);
    }

    fn demo_swing(&mut self, special: bool) {
        let yaw = self.hero.yaw;
        self.yaw = yaw;
        self.begin_attack(special, forward(yaw));
        // Let the player see the key poses, including all four combo beats.
        let hero = &mut self.hero;
        hero.swing_time *= if special { 1.8 } else { 1.47 };
        hero.swing = hero.swing_time;
        hero.ult_cd = 0.;
        hero.invuln = 0.;
    }

    pub fn demonstrate(&mut self, action: Demo) {
        if self.mode != Mode::Select {
            return;
        }
        self.arrows.clear();
        self.swing_path.clear();
        self.fx.clear();
        self.cues.clear();
        self.hero.guard = false;
        self.hero.swing = 0.;
        self.hero.chain = 0.;
        self.showcase.action = Some(action);
        self.showcase.target_zoom = 0.;
        self.showcase.rotation = match (self.hero.role, action) {
            (_, Demo::Guard) => PI + 1.03,
            (Role::Elf, _) => PI + 1.18,
            (Role::Knight, _) => FRONT,
        };
        if self.showcase.zoom > 0.04 {
            // Wait for the dolly to clear the face before the first motion.
            return;
        }
        self.begin_demo(action);
    }

    fn begin_demo(&mut self, action: Demo) {
        if action == Demo::Guard {
            self.hero.guard = true;
            self.showcase.guard_left = 1.36;
            self.showcase.guard_flashed = false;
        } else {
            self.demo_swing(action == Demo::Skill);
        }
    }

    pub(super) fn animate_showcase(&mut self, dt: f32) {
        self.showcase.remainder += dt;
        while self.showcase.remainder >= crate::STEP {
            self.showcase.remainder -= crate::STEP;
            self.preview_step(crate::STEP);
        }
    }

    fn preview_step(&mut self, dt: f32) {
        self.time += dt;
        self.climate.tick(dt);
        let s = &mut self.showcase;
        timer(dt, &mut s.reveal);
        let sweep =
            self.hero.role == Role::Knight && matches!(s.action, Some(Demo::Attack | Demo::Skill));
        let speed = if sweep { 13. } else { 6. };
        s.sweep += (u8::from(sweep) as f32 - s.sweep) * (1. - (-speed * dt).exp());
        self.hero.yaw = turn(self.hero.yaw, s.rotation, 1. - (-15. * dt).exp());
        s.zoom += (s.target_zoom - s.zoom) * (1. - (-10. * dt).exp());
        self.hero.animate(dt, &self.climate);
        self.update_effects(dt);
        if !self.arrows.is_empty() {
            self.advance_spirits(dt);
        }
        let Some(action) = self.showcase.action else {
            return;
        };
        if !self.hero.guard && self.hero.swing == 0. {
            if self.showcase.zoom > 0.04 {
                return;
            }
            self.begin_demo(action);
        }
        if action == Demo::Guard {
            timer(dt, &mut self.showcase.guard_left);
            if self.showcase.guard_left < 0.82 && !self.showcase.guard_flashed {
                self.showcase.guard_flashed = true;
                let p = self.hero.p + Vec3::Y * 0.94 + forward(self.hero.yaw) * 0.55;
                let teal = vec3(0.13, 1., 0.82);
                self.cues.push(Cue::Parry);
                self.effect(FxKind::Block, p, 0.76, self.hero.yaw, teal, 0.45);
                self.sparks(p, teal, 12);
            }
            if self.showcase.guard_left > 0. {
                return;
            }
            self.hero.guard = false;
        } else {
            timer(dt, &mut self.hero.swing);
            self.release_attack();
            self.track_swing();
            if self.hero.swing > 0. {
                return;
            }
            if self.hero.role == Role::Knight && action == Demo::Attack && self.hero.stage < 3 {
                self.demo_swing(false);
                return;
            }
        }
        self.showcase.action = None;
        self.showcase.rotation = FRONT;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn every_demo_returns_to_idle_without_touching_combat() {
        for role in [Role::Knight, Role::Elf] {
            for action in Demo::ALL {
                let mut preview = Game::showcase(role, false);
                let p = preview.hero.p;
                preview.demonstrate(action);
                let mut lit = false;
                for _ in 0..144 {
                    preview.tick(Input::default(), 1. / 30.);
                    lit |= !preview.fx.is_empty() || !preview.arrows.is_empty();
                    assert_eq!(preview.hero.p, p);
                }
                assert!(lit, "{role:?} {action:?}");
                assert!(preview.showcase.action.is_none() && !preview.hero.guard);
                assert!(preview.hero.swing == 0. && preview.hero.ult_cd == 0.);
                assert!(
                    preview.arrows.is_empty()
                        && preview.fx.is_empty()
                        && preview.swing_path.is_empty()
                );
                assert_eq!(
                    (preview.started, preview.elapsed, preview.kills),
                    (false, 0., 0)
                );
            }
        }
    }

    #[test]
    fn demo_waits_for_the_camera_to_clear_the_closeup() {
        let mut scene = Game::showcase(Role::Elf, false);
        scene.showcase.zoom_by(1.);
        scene.tick(Input::default(), 1.);
        scene.demonstrate(Demo::Skill);
        scene.tick(Input::default(), 0.15);
        assert!(scene.hero.swing == 0. && scene.showcase.zoom > 0.04);
        scene.showcase.zoom_by(1.);
        scene.tick(Input::default(), 0.4);
        assert!(scene.hero.swing > 0. && scene.showcase.zoom < 0.04);
        scene.tick(Input::default(), 0.52);
        assert_eq!(scene.arrows.len(), 7);
        scene.tick(Input::default(), 1.);
        assert!(scene.showcase.action.is_none() && scene.arrows.is_empty());
    }

    #[test]
    fn role_change_clears_an_active_preview_and_zoom_is_bounded() {
        let mut scene = Game::showcase(Role::Elf, false);
        scene.demonstrate(Demo::Skill);
        for _ in 0..90 {
            scene.tick(Input::default(), crate::STEP);
        }
        assert_eq!(scene.arrows.len(), 7);
        scene.select_role(Role::Knight);
        assert!(scene.arrows.is_empty() && scene.showcase.action.is_none());
        for step in [2., -3.] {
            scene.showcase.zoom_by(step);
            scene.tick(Input::default(), 1.);
            assert!((scene.showcase.zoom - u8::from(step > 0.) as f32).abs() < 0.001);
            for aspect in [0.8, 1.33, 1.78, 2.35] {
                let (vp, _) = scene.camera(aspect);
                let head = vp.project_point3(scene.hero.p + Vec3::Y * 1.54);
                assert!(head.is_finite() && head.y < 0.81, "{aspect} {head:?}");
            }
        }
    }
}
