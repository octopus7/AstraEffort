mod motion;
mod showcase;
pub use showcase::{Demo, Showcase};
mod spirit;
use crate::sound::Cue;
use glam::{Mat4, Vec3, vec3};
pub use spirit::SpiritArrow;
use std::f32::consts::{PI, TAU};

pub const LIMIT: f32 = 30.0;
pub const OPENING_PITCH: f32 = 0.030;
pub const COMBO_WINDOW: f32 = 2.0;
pub const MELEE_FRONT: f32 = 0.16;
pub const LANDING_RADIUS: f32 = 3.3;
pub const FLIGHT_RATE: f32 = 0.86;
pub const WAVES: u32 = 3;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mode {
    Select,
    Portrait,
    Play,
    Sky,
    Pause,
    Reward,
    Victory,
    Defeat,
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Role {
    #[default]
    Knight,
    Elf,
}
impl Role {
    pub fn other(self) -> Self {
        match self {
            Self::Knight => Self::Elf,
            Self::Elf => Self::Knight,
        }
    }
}

#[derive(Default, Clone, Copy)]
pub struct Input {
    pub movement: Vec3,
    pub attack: bool,
    pub guard: bool,
    pub dash: bool,
    pub special: bool,
    pub jump: bool,
}
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Kind {
    Goblin,
    Ogre,
    Golem,
}
impl Kind {
    pub fn height(self) -> f32 {
        match self {
            Self::Goblin => 1.,
            Self::Ogre => 2.5,
            Self::Golem => 4.,
        }
    }
    pub fn radius(self) -> f32 {
        match self {
            Self::Goblin => 0.36,
            Self::Ogre => 0.74,
            Self::Golem => 1.24,
        }
    }
    pub fn windup(self) -> f32 {
        match self {
            Self::Goblin => 0.72,
            Self::Ogre => 1.04,
            Self::Golem => 1.34,
        }
    }
    pub fn reach(self) -> f32 {
        match self {
            Self::Goblin => 1.58,
            Self::Ogre => 2.45,
            Self::Golem => 3.45,
        }
    }
    pub fn danger_radius(self) -> f32 {
        self.reach() + 0.36
    }
}
pub struct Gait {
    pub forward: f32,
    pub sideways: f32,
    pub spread: f32,
    pub rate: f32,
}
pub fn forward(yaw: f32) -> Vec3 {
    vec3(yaw.sin(), 0., -yaw.cos())
}
pub fn angle(v: Vec3) -> f32 {
    v.x.atan2(-v.z)
}
pub fn planar(v: Vec3) -> Vec3 {
    vec3(v.x, 0., v.z)
}
pub fn turn(a: f32, b: f32, t: f32) -> f32 {
    a + ((b - a + PI).rem_euclid(TAU) - PI) * t.min(1.)
}
pub fn mult(hits: u32) -> f32 {
    1. + hits.min(25) as f32 * 0.02
}
fn timer(dt: f32, v: &mut f32) {
    *v = (*v - dt).max(0.);
}
pub fn ground(x: f32, z: f32) -> f32 {
    let r = (x * x + z * z).sqrt();
    let wave = (x * 0.14).sin() * (z * 0.17).cos() + 0.46 * (z * 0.24 + x * 0.07).sin();
    wave * 0.14
        + ((r - 30.) * 0.045).clamp(0., 1.) * (2.8 + 2.6 * wave + 1.2 * (x * 0.18 + z * 0.12).sin())
}
pub fn floor(p: Vec3) -> Vec3 {
    vec3(p.x, ground(p.x, p.z), p.z)
}
pub fn at(x: f32, z: f32) -> Vec3 {
    floor(vec3(x, 0., z))
}
pub struct Rng(pub u32);
impl Rng {
    pub fn value(&mut self) -> f32 {
        self.0 = self.0.wrapping_mul(1664525).wrapping_add(1013904223);
        (self.0 >> 8) as f32 / 16777216.
    }
    pub fn range(&mut self, a: f32, b: f32) -> f32 {
        a + (b - a) * self.value()
    }
    pub fn dir(&mut self) -> Vec3 {
        forward(self.value() * TAU)
    }
}

#[derive(Clone)]
pub struct Enemy {
    pub kind: Kind,
    pub p: Vec3,
    pub yaw: f32,
    pub hp: f32,
    pub hp_max: f32,
    pub step: f32,
    pub run: f32,
    pub stun: f32,
    pub flash: f32,
    pub cool: f32,
    pub wind: f32,
    pub recover: f32,
    pub aim: Vec3,
    pub throw: bool,
    pub knock: Vec3,
    pub dead: f32,
    pub id: u32,
}
impl Enemy {
    pub fn release(&self) -> Vec3 {
        self.p + Vec3::Y * 4.2 + forward(self.yaw)
    }
    pub fn alive(&self) -> bool {
        self.hp > 0.
    }
    pub fn new(kind: Kind, p: Vec3, id: u32, wave: u32) -> Self {
        let hp = match kind {
            Kind::Goblin => 100. + 20. * wave as f32,
            Kind::Ogre => 370. + 55. * wave as f32,
            Kind::Golem => 1850.,
        };
        Self {
            kind,
            p,
            yaw: PI,
            hp,
            hp_max: hp,
            step: id as f32 * 2.4,
            run: 0.,
            stun: 0.,
            flash: 0.,
            cool: 0.7 + (id % 6) as f32 * 0.23,
            wind: 0.,
            recover: 0.,
            aim: p,
            throw: false,
            knock: Vec3::ZERO,
            dead: 0.,
            id,
        }
    }
}
#[derive(Clone)]
pub struct Hero {
    pub role: Role,
    pub motion: motion::Motion,
    pub p: Vec3,
    pub vel: Vec3,
    pub yaw: f32,
    pub run: f32,
    pub step: f32,
    draw_turn: f32,
    hip_turn: f32,
    pub max_hp: f32,
    pub hp: f32,
    pub swing: f32,
    pub swing_time: f32,
    pub stage: usize,
    pub dealt: bool,
    pub chain: f32,
    pub dodge: f32,
    pub dash_cd: f32,
    pub ult_cd: f32,
    pub invuln: f32,
    pub hurt: f32,
    pub guard: bool,
    pub parry: f32,
    pub counter: f32,
    pub attack_scale: f32,
    pub haste: f32,
    pub level: u32,
    pub dash_dir: Vec3,
    pub air: f32,
}
impl Hero {
    fn new() -> Self {
        Self {
            role: Role::Knight,
            motion: motion::Motion::default(),
            p: at(0., 9.),
            vel: Vec3::ZERO,
            yaw: 0.,
            run: 0.,
            step: 0.,
            draw_turn: 0.,
            hip_turn: 0.,
            hp: 280.,
            max_hp: 280.,
            swing: 0.,
            swing_time: 1.,
            stage: 0,
            dealt: false,
            chain: 0.,
            dodge: 0.,
            dash_cd: 0.,
            ult_cd: 0.,
            invuln: 0.,
            hurt: 0.,
            guard: false,
            parry: 0.,
            counter: 0.,
            attack_scale: 1.,
            haste: 1.,
            level: 1,
            dash_dir: Vec3::ZERO,
            air: 0.,
        }
    }
    pub fn spin(&self) -> f32 {
        if self.role == Role::Knight && self.swing > 0. && self.stage >= 3 {
            let t = (self.progress() * 1.3).clamp(0., 1.);
            t * t * (3. - 2. * t) * TAU * if self.stage == 4 { 2. } else { 1. }
        } else {
            0.
        }
    }

    pub fn pose_yaw(&self) -> f32 {
        self.yaw + self.draw_turn
    }

    pub fn hip_yaw(&self) -> f32 {
        self.pose_yaw() + self.hip_turn
    }

    // Share stride timing and stance width between foot IK and footprints.
    pub fn gait(&self) -> Gait {
        let rate = 5. + 9. * self.run;
        if self.role == Role::Knight {
            return Gait {
                forward: 1.,
                sideways: 0.,
                spread: 0.,
                rate,
            };
        }
        let front = forward(self.hip_yaw());
        // Keep the feet continuous while decelerating through a reversal.
        let travel = (planar(self.vel) / (6.25 * self.run).max(0.3)).clamp_length_max(1.);
        let sideways = travel.dot(front.cross(Vec3::Y));
        let along = travel.dot(front);
        Gait {
            forward: along,
            sideways,
            spread: 0.054 * sideways.abs(),
            rate: rate * (1. + 0.38 * sideways.abs() + 0.16 * (-along).max(0.)),
        }
    }

    fn turn_into_shot(&mut self, previous: f32, dt: f32) {
        // Logical aim remains exact for targeting. Turn the visible torso
        // through the shortest arc and settle before the release pose.
        self.draw_turn = if self.swing > 0. && !self.dealt {
            let remaining = self.swing_time * (0.42 - self.progress());
            let delta = (previous - self.yaw + PI).rem_euclid(TAU) - PI;
            delta * (1. - 1.55 * dt / remaining.max(dt)).max(0.)
        } else {
            0.
        };
        let sideways = self.vel.dot(forward(self.pose_yaw()).cross(Vec3::Y));
        let twist = if self.swing > 0. && self.dodge == 0. {
            (sideways / 4.).clamp(-1., 1.) * 0.72
        } else {
            0.
        };
        self.hip_turn += (twist - self.hip_turn) * (1. - (-16. * dt).exp());
    }

    pub fn progress(&self) -> f32 {
        1. - self.swing / self.swing_time
    }
    pub fn draw_progress(&self) -> f32 {
        (self.progress() / Self::ELF_RELEASE).clamp(0., 1.)
    }
    const ELF_RELEASE: f32 = 0.51;

    pub fn power_cd(&self) -> f32 {
        5.5 / self.haste
    }
}
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FxKind {
    Slash,
    Lift,
    Spin,
    Block,
    Hit,
    Dust,
    Flash,
    Shard,
    Heal,
    Blast,
}
pub struct Effect {
    pub kind: FxKind,
    pub p: Vec3,
    pub v: Vec3,
    pub time: f32,
    pub life: f32,
    pub size: f32,
    pub yaw: f32,
    pub tint: Vec3,
}
pub struct Popup {
    pub id: u32,
    pub p: Vec3,
    pub damage: Option<i32>,
    pub time: f32,
    pub color: u32,
    pub big: bool,
}
pub struct Boulder {
    pub yaw: f32,
    pub from: Vec3,
    pub to: Vec3,
    pub age: f32,
}
impl Boulder {
    pub fn pos(&self) -> Vec3 {
        self.from.lerp(self.to, self.age) + Vec3::Y * (5.8 * (1. - self.age) * self.age * 4.)
    }
}
pub struct Gem {
    pub p: Vec3,
    pub vel: Vec3,
    pub age: f32,
}
/// Visual contact only. These use the same fixed-step phase as the leg solver
/// so pausing or changing presentation frame rate cannot duplicate a print.
pub struct Footfall {
    pub p: Vec3,
    pub yaw: f32,
    pub born: f32,
    pub force: f32,
    pub wet: f32,
    pub snow: f32,
}
pub struct Game {
    pub hero: Hero,
    pub showcase: Showcase,
    pub climate: crate::climate::Climate,
    pub enemies: Vec<Enemy>,
    pub fx: Vec<Effect>,
    pub popups: Vec<Popup>,
    next_popup: u32,
    pub rocks: Vec<Boulder>,
    pub arrows: Vec<SpiritArrow>,
    draw_target: Option<u32>,
    pub gems: Vec<Gem>,
    pub steps: Vec<Footfall>,
    pub swing_path: Vec<(f32, Hero)>,
    pub yaw: f32,
    pub pitch: f32,
    pub distance: f32,
    pub time: f32,
    pub elapsed: f32,
    pub wave: u32,
    pub hits: u32,
    pub best: u32,
    pub combo: f32,
    pub kills: u32,
    pub coins: u32,
    pub earned: u32,
    pub mode: Mode,
    pub started: bool,
    pub banner: f32,
    pub shake: f32,
    pub stop: f32,
    pub clear_time: f32,
    pub obstacles: Vec<(Vec3, f32)>,
    pub cues: Vec<Cue>,
    rng: Rng,
    queued: f32,
    prev_guard: bool,
    guard_cd: f32,
    skill_buffer: f32,
    stored: Input,
}
fn constrain(p: &mut Vec3, r: f32, obstacles: &[(Vec3, f32)]) {
    let mut q = planar(*p).clamp_length_max(LIMIT - r);
    for &(o, radius) in obstacles {
        let d = planar(q - o);
        if d.length_squared() < (radius + r).powi(2) {
            q += d.normalize_or(Vec3::X) * (radius + r - d.length());
        }
    }
    p.x = q.x;
    p.z = q.z;
}
impl Game {
    pub fn new(obstacles: Vec<(Vec3, f32)>) -> Self {
        let mut g = Self {
            hero: Hero::new(),
            showcase: Showcase::default(),
            climate: crate::climate::Climate::default(),
            enemies: vec![],
            fx: vec![],
            popups: vec![],
            next_popup: 0,
            rocks: vec![],
            arrows: Vec::with_capacity(8),
            draw_target: None,
            gems: vec![],
            steps: Vec::with_capacity(32),
            swing_path: Vec::with_capacity(20),
            yaw: 0.,
            pitch: OPENING_PITCH,
            distance: 5.15,
            time: 0.,
            elapsed: 0.,
            wave: 1,
            hits: 0,
            best: 0,
            combo: 0.,
            kills: 0,
            coins: 0,
            earned: 0,
            mode: Mode::Play,
            started: false,
            banner: 0.,
            shake: 0.,
            stop: 0.,
            clear_time: 0.,
            obstacles,
            cues: vec![],
            rng: Rng(117113),
            queued: 0.,
            prev_guard: false,
            guard_cd: 0.,
            skill_buffer: 0.,
            stored: Input::default(),
        };
        g.spawn();
        g
    }
    pub fn restart(&mut self) {
        let role = self.hero.role;
        *self = Self::new(std::mem::take(&mut self.obstacles));
        self.hero.role = role;
    }
    fn spawn(&mut self) {
        self.enemies.clear();
        self.draw_target = None;
        self.arrows.clear();
        let mut points = Vec::new();
        if self.wave == 1 {
            points.extend([
                (Kind::Goblin, -1.8, 2.4),
                (Kind::Goblin, 1.55, 1.45),
                (Kind::Goblin, 4.35, -2.35),
                (Kind::Goblin, -4.8, -2.8),
                (Kind::Goblin, -0.2, -4.8),
                (Kind::Ogre, 1.1, -8.2),
                (Kind::Goblin, -7.2, -8.7),
                (Kind::Goblin, 7.5, -9.8),
            ]);
        } else {
            let count = if self.wave == 2 { 11 } else { 8 };
            for i in 0..count {
                let a = self.yaw + self.rng.range(-1.57, 1.57);
                let mut q = planar(self.hero.p) + forward(a) * self.rng.range(9.0, 23.0);
                if q.length() > LIMIT - 2. {
                    q = planar(self.hero.p) * 0.52 + self.rng.dir() * 8.;
                }
                points.push((if i < 2 { Kind::Ogre } else { Kind::Goblin }, q.x, q.z))
            }
            if self.wave == 3 {
                let q = if planar(self.hero.p).length() > 11. {
                    -planar(self.hero.p) * 0.32
                } else {
                    self.hero.p + forward(self.yaw) * 14.
                };
                points.push((Kind::Golem, q.x, q.z));
                self.yaw = angle(q - self.hero.p);
            }
        }
        for (i, (kind, x, z)) in points.into_iter().enumerate() {
            let mut p = at(x, z);
            constrain(&mut p, kind.radius(), &self.obstacles);
            let mut e = Enemy::new(kind, floor(p), i as u32, self.wave);
            e.yaw = angle(self.hero.p - p);
            self.enemies.push(e);
        }
    }
    pub fn reward(&mut self, choice: usize) {
        if self.mode != Mode::Reward || choice > 2 {
            return;
        }
        match choice {
            0 => self.hero.attack_scale *= 1.26,
            1 => self.hero.max_hp += 90.,
            _ => self.hero.haste *= 1.30,
        }
        self.hero.level += 1;
        self.hero.hp =
            (self.hero.hp + self.hero.max_hp * 0.36 + if choice == 1 { 90. } else { 0. })
                .min(self.hero.max_hp);
        self.hero.ult_cd = 0.;
        self.hero.dash_cd = 0.;
        self.wave += 1;
        self.clear_time = 0.;
        self.mode = Mode::Play;
        self.banner = 2.2;
        self.spawn();
        self.cues.push(Cue::Level);
    }
    pub fn camera(&self, aspect: f32) -> (Mat4, Vec3) {
        let p = self.hero.p;
        if matches!(self.mode, Mode::Select | Mode::Portrait) {
            let (offset, distance, fov) = if self.mode == Mode::Portrait {
                (Vec3::Y * 1.322, 1.21, 22_f32)
            } else {
                self.showcase.lens(aspect)
            };
            let focus = p + offset;
            let eye = focus + vec3(0., 0.062 * distance, distance);
            let vp =
                glam::camera::rh::proj::directx::perspective(fov.to_radians(), aspect, 0.055, 230.)
                    * glam::camera::rh::view::look_at_mat4(eye, focus, Vec3::Y);
            return (vp, eye);
        }
        let boss = self
            .enemies
            .iter()
            .find(|e| e.alive() && e.kind == Kind::Golem)
            .map_or(0., |e| {
                ((11. - planar(e.p - p).length()) / 7.).clamp(0., 1.)
            });
        let height = ground(p.x, p.z) + 1.09 + self.hero.air * 0.57 + boss * 0.52;
        let pulse = self.shake;
        let mut focus = vec3(p.x, height, p.z)
            + vec3((self.time * 127.).cos(), (self.time * 165.).sin(), 0.) * pulse;
        let dir = forward(self.yaw) * self.pitch.cos() - Vec3::Y * self.pitch.sin();
        let mut eye = focus - dir * (self.distance + self.hero.air * 0.32 + boss * 1.28);
        if self.hero.role == Role::Elf {
            // Look over the bow arm, converging on the center of the
            // play field so the target and incoming attacks stay in sight.
            let left = Vec3::Y.cross(forward(self.yaw));
            let shoulder = (aspect / 1.35).clamp(0.75, 1.) * (self.distance / 4.6).min(1.);
            eye += left * (1.16 * shoulder) + Vec3::Y * 0.34;
            focus += left * (0.75 * shoulder) + Vec3::Y * 0.08;
        }
        // Foreground occluders fade along the view ray in the material pass.
        // Retracting the boom here would put the eye inside nearby trunks.
        eye.y = eye.y.max(ground(eye.x, eye.z) + 0.27);
        let vp =
            glam::camera::rh::proj::directx::perspective(50_f32.to_radians(), aspect, 0.055, 230.)
                * glam::camera::rh::view::look_at_mat4(eye, focus, Vec3::Y);
        (vp, eye)
    }
    pub fn alive(&self) -> usize {
        self.enemies.iter().filter(|e| e.alive()).count()
    }
    fn effect(&mut self, kind: FxKind, p: Vec3, size: f32, yaw: f32, tint: Vec3, life: f32) {
        self.fx.push(Effect {
            kind,
            p,
            v: Vec3::ZERO,
            time: 0.,
            life,
            size,
            yaw,
            tint,
        });
    }
    fn sparks(&mut self, p: Vec3, tint: Vec3, n: usize) {
        for _ in 0..n {
            let v =
                (self.rng.dir() + Vec3::Y * self.rng.range(-0.55, 1.4)) * self.rng.range(2., 9.);
            self.fx.push(Effect {
                kind: FxKind::Shard,
                p,
                v,
                time: 0.,
                life: self.rng.range(0.15, 0.4),
                size: self.rng.range(0.04, 0.125),
                yaw: 0.,
                tint,
            });
        }
    }
    fn popup(&mut self, p: Vec3, damage: Option<i32>, color: u32, big: bool) {
        self.next_popup = self.next_popup.wrapping_add(1);
        self.popups.push(Popup {
            id: self.next_popup,
            p,
            damage,
            time: 0.,
            color,
            big,
        })
    }
    fn begin_attack(&mut self, special: bool, desired: Vec3) {
        self.swing_path.clear();
        let archer = self.hero.role == Role::Elf;
        let aim = if archer {
            self.capture_target().unwrap_or(forward(self.yaw))
        } else {
            let dir = if desired.length_squared() > 0.1 {
                desired
            } else {
                forward(self.yaw)
            };
            self.enemies
                .iter()
                .filter(|e| e.alive())
                .filter_map(|e| {
                    let d = planar(e.p - self.hero.p);
                    let dist = d.length();
                    let score = dist - 1.2 * d.normalize_or_zero().dot(dir);
                    (dist < 5.1 + e.kind.radius()).then_some((score, d.normalize_or(dir)))
                })
                .min_by(|a, b| a.0.total_cmp(&b.0))
                .map_or(dir, |(_, d)| d)
        };
        let h = &mut self.hero;
        h.yaw = angle(aim);
        h.guard = false;
        h.stage = if special {
            4
        } else if h.chain > 0. && h.stage < 4 {
            (h.stage + 1) % 4
        } else {
            0
        };
        let durations = if archer {
            [0.44, 0.4, 0.4, 0.51, 0.72]
        } else {
            [0.36, 0.38, 0.45, 0.47, 0.68]
        };
        h.swing_time = durations[h.stage] / h.haste.sqrt();
        h.swing = h.swing_time;
        h.dealt = false;
        h.chain = h.swing + 0.6;
        if special {
            h.ult_cd = h.power_cd();
            h.invuln = 0.57;
            self.cues.push(Cue::Magic)
        } else if !archer {
            self.cues.push(Cue::Swing)
        }
        self.queued = 0.;
    }
    fn strike(&mut self, counter: bool) {
        let h = &self.hero;
        let stage = if counter { 5 } else { h.stage };
        if h.role == Role::Elf {
            self.fire_spirits(stage);
            return;
        }
        let p = h.p;
        let yaw = h.yaw;
        let reach = if self.mode == Mode::Select {
            if stage == 4 { 1.48 } else { 1.16 }
        } else {
            [2.15, 2.4, 2.26, 2.85, 5.8, 4.3][stage]
        };
        let tint = if stage >= 4 {
            vec3(0.2, 0.96, 1.)
        } else {
            vec3(1., 0.78, 0.17)
        };
        let kind = match stage {
            2 => FxKind::Lift,
            3..=5 => FxKind::Spin,
            _ => FxKind::Slash,
        };
        self.effect(
            kind,
            p + Vec3::Y * 0.79,
            if stage == 1 { -reach } else { reach },
            yaw,
            tint,
            if stage >= 4 { 0.53 } else { 0.28 },
        );
        if stage >= 4 {
            self.effect(FxKind::Blast, p + Vec3::Y * 0.12, reach, yaw, tint, 0.43)
        }
        let mut hit = false;
        for i in 0..self.enemies.len() {
            let e = &self.enemies[i];
            let d = planar(e.p - p);
            let l = d.length();
            let dir = d.normalize_or(forward(yaw));
            if !e.alive()
                || l > reach + e.kind.radius()
                || (stage < 3 && dir.dot(forward(yaw)) < 0.01 && l > 1.1)
                || p.y > e.p.y + e.kind.height() + 1.2
                || e.p.y > p.y + 2.6
            {
                continue;
            }
            hit = true;
            self.inflict(i, stage, dir, [38., 43., 52., 72., 143., 115.][stage], tint);
        }
        if hit {
            self.shake = if stage >= 3 { 0.064 } else { 0.032 };
            // One impact per swing, even when the spin catches a whole group.
            // At 120 Hz these hold the contact pose for 9, 7 or 4 ticks.
            let (pause, sound) = match stage {
                3 => (0.072, Cue::Finisher),
                4.. => (0.052, Cue::Hit),
                _ => (0.029, Cue::Hit),
            };
            self.stop = pause;
            if stage == 2 && self.hero.air < 0.25 {
                self.hero.vel.y = 7.65;
            }
            self.cues.push(sound)
        }
    }
    fn inflict(&mut self, i: usize, stage: usize, dir: Vec3, base: f32, tint: Vec3) {
        let e = &self.enemies[i];
        self.hits += 1;
        self.best = self.best.max(self.hits);
        self.combo = COMBO_WINDOW;
        let dmg =
            (base * self.hero.attack_scale * mult(self.hits) * self.rng.range(0.93, 1.07)).round();
        let pop = e.p + Vec3::Y * (e.kind.height() * 0.77).min(2.5);
        let mass: f32 = match e.kind {
            Kind::Goblin => 1.,
            Kind::Ogre => 0.61,
            Kind::Golem => 0.,
        };
        let e = &mut self.enemies[i];
        e.hp -= dmg;
        e.flash = 0.14;
        if mass > 0. && (e.wind == 0. || stage >= 2 || e.kind == Kind::Goblin) {
            e.stun = if stage >= 2 { 0.6 } else { 0.32 };
            e.cool = e.cool.max(0.36);
            e.wind = 0.;
        }
        let launch = if stage == 2 && self.hero.role == Role::Knight {
            8.4 * mass.sqrt()
        } else if stage >= 3 {
            3.7 * mass
        } else {
            0.
        };
        e.knock =
            dir * [2.2, 2.4, 2., 9., 13., 10.][stage] * mass + Vec3::Y * launch.max(e.knock.y);
        if !e.alive() {
            self.kills += 1;
            e.dead = 0.001;
            if mass > 0. {
                e.knock = dir * 7. + Vec3::Y * 4.7;
            }
            let count = match e.kind {
                Kind::Golem => 8,
                Kind::Ogre => 3,
                Kind::Goblin => 1,
            };
            self.earned += count;
            for _ in 0..count {
                self.gems.push(Gem {
                    p: pop,
                    vel: self.rng.dir() * 2.3 + Vec3::Y * self.rng.range(2., 4.),
                    age: 0.,
                })
            }
        }
        self.popup(
            pop + Vec3::Y * 0.44,
            Some(dmg as i32),
            if stage >= 4 { 0x73ffeb } else { 0xfff9df },
            stage >= 3,
        );
        self.effect(
            FxKind::Hit,
            pop,
            if stage >= 3 { 1.5 } else { 1. },
            angle(dir),
            tint,
            0.19,
        );
        self.sparks(pop, tint, if stage >= 3 { 14 } else { 8 });
    }
    fn damage(&mut self, dmg: f32, src: Vec3) {
        if self.hero.invuln > 0. || self.hero.hp <= 0. {
            return;
        }
        let p = self.hero.p;
        if self.hero.guard && self.hero.parry > 0. {
            self.hero.counter = 0.45;
            self.hero.invuln = 0.78;
            self.hero.yaw = angle(src - p);
            self.effect(
                FxKind::Block,
                p + Vec3::Y,
                1.7,
                self.hero.yaw,
                vec3(0.1, 1., 0.88),
                0.46,
            );
            self.popup(p + Vec3::Y * 1.7, None, 0x86fff6, true);
            self.strike(true);
            self.cues.push(Cue::Parry);
            return;
        }
        let block = self.hero.guard;
        let loss = if block { (dmg * 0.17).round() } else { dmg };
        self.hero.hp = (self.hero.hp - loss).max(0.);
        self.hero.invuln = 0.67;
        self.hero.hurt = if block { 0.1 } else { 0.32 };
        self.hero.vel += planar(p - src).normalize_or_zero() * if block { 2. } else { 7. };
        if !block {
            self.hero.swing = 0.;
            self.hero.chain = 0.;
            self.hero.guard = false
        }
        self.shake = if block { 0.02 } else { 0.08 };
        self.popup(
            p + Vec3::Y * 1.34,
            Some(-(loss as i32)),
            if block { 0x90eaff } else { 0xff8879 },
            true,
        );
        self.cues.push(if block { Cue::Parry } else { Cue::Hurt });
    }
    fn move_hero(&mut self, input: Input, dt: f32) {
        let dir = planar(input.movement).clamp_length_max(1.);
        let previous_yaw = self.hero.pose_yaw();
        let h = &mut self.hero;
        let previous = h.p;
        for t in [
            &mut h.swing,
            &mut h.invuln,
            &mut h.hurt,
            &mut h.dodge,
            &mut h.dash_cd,
            &mut h.ult_cd,
            &mut h.parry,
            &mut h.counter,
            &mut h.chain,
            &mut self.guard_cd,
            &mut self.queued,
        ] {
            timer(dt, t)
        }
        timer(dt, &mut self.skill_buffer);
        if input.special && h.ult_cd < 0.28 {
            self.skill_buffer = 0.64
        }
        if input.attack {
            self.queued = 0.17
        }
        if input.dash && h.dash_cd == 0. {
            h.dash_dir = dir.normalize_or(forward(self.yaw));
            h.dodge = 0.29;
            h.dash_cd = 1.15 / h.haste;
            h.invuln = 0.34;
            h.swing = 0.;
            h.hurt = 0.;
            h.yaw = angle(h.dash_dir);
            self.cues.push(Cue::Dash)
        }
        if input.jump && h.air < 0.01 && h.vel.y <= 0. && h.hurt < 0.1 {
            h.vel.y = 8.;
            self.cues.push(Cue::Dash)
        }
        let can = h.hurt < 0.09 && h.dodge == 0. && h.swing == 0. && h.counter < 0.2;
        h.guard = input.guard && can;
        if h.guard && !self.prev_guard && self.guard_cd == 0. {
            h.parry = 0.29;
            self.guard_cd = 0.62
        }
        self.prev_guard = h.guard;
        if can && !h.guard && ((self.skill_buffer > 0. && h.ult_cd == 0.) || self.queued > 0.) {
            let skill = self.skill_buffer > 0. && self.hero.ult_cd == 0.;
            if skill {
                self.skill_buffer = 0.
            }
            self.begin_attack(skill, dir)
        }
        let h = &mut self.hero;
        let walking = h.swing == 0. && h.dodge == 0. && h.hurt < 0.11;
        if walking && (dir.length_squared() > 0.1 || h.guard) {
            h.yaw = turn(h.yaw, if h.guard { self.yaw } else { angle(dir) }, dt * 18.);
        }
        let s = if h.guard {
            2.6
        } else if h.role == Role::Elf && h.swing > 0. {
            4.0
        } else if !walking {
            0.9
        } else {
            6.25
        };
        let desired = if h.dodge > 0. {
            h.dash_dir * 15.5
        } else if h.role == Role::Knight && h.swing > 0. && h.progress() < 0.38 && h.stage != 4 {
            forward(h.yaw) * 4.7
        } else {
            dir * s
        };
        h.vel += (desired - planar(h.vel)) * (dt * if h.dodge > 0. { 48. } else { 14. }).min(1.);
        h.vel.y -= 21. * dt;
        h.p += h.vel * dt;
        constrain(&mut h.p, 0.28, &self.obstacles);
        let y = ground(h.p.x, h.p.z);
        let landing = h.p.y <= y && h.vel.y < -2.8;
        if h.p.y <= y {
            h.p.y = y;
            h.vel.y = 0.
        }
        h.air = (h.p.y - y).max(0.);
        h.run += ((planar(h.vel).length() / 6.25).min(1.) - h.run) * (dt * 16.).min(1.);
        if h.role == Role::Elf {
            if h.swing > 0. && !h.dealt {
                let aim = self.capture_target().unwrap_or(forward(self.yaw));
                self.hero.yaw = angle(aim);
            } else {
                self.draw_target = None;
            }
            self.hero.turn_into_shot(previous_yaw, dt);
        }
        let h = &mut self.hero;
        let gait = h.gait();
        let old = h.step;
        h.step = (old + dt * gait.rate).rem_euclid(TAU);
        let left = h.step < old;
        let right = old < PI && h.step >= PI;
        let planted = (left || right)
            && h.run > 0.23
            && (h.swing == 0. || h.role == Role::Elf)
            && h.dodge == 0.
            && planar(h.p - previous).length_squared() > dt * dt;
        if h.air < 0.01 && (planted || landing) {
            let face = forward(h.hip_yaw());
            let past = (h.step % PI) / gait.rate;
            let center = if landing {
                h.p
            } else {
                h.p - planar(h.vel) * past
            };
            for side in [-1., 1.] {
                if landing || (side > 0.) == right {
                    self.steps.push(Footfall {
                        p: floor(
                            center
                                + face.cross(Vec3::Y) * (side * (0.129 + gait.spread))
                                + face * 0.053,
                        ),
                        yaw: h.hip_yaw() + side * 0.06,
                        born: self.time,
                        force: if landing { 1.28 } else { h.run },
                        snow: self.climate.snow,
                        wet: self.climate.wet,
                    });
                }
            }
        }
        self.release_attack();
    }

    fn release_attack(&mut self) {
        let h = &mut self.hero;
        let release = if h.role == Role::Elf {
            Hero::ELF_RELEASE
        } else {
            0.31
        };
        if h.swing > 0. && !h.dealt && h.progress() >= release {
            h.dealt = true;
            self.strike(false);
            self.draw_target = None;
        }
    }
    fn enemies_step(&mut self, dt: f32) {
        let p = self.hero.p;
        let mut impacts = vec![];
        let mut vanished = vec![];
        let mut windups = self
            .enemies
            .iter()
            .filter(|e| e.alive() && e.wind > 0.)
            .count();
        for e in &mut self.enemies {
            for t in [&mut e.stun, &mut e.cool, &mut e.flash, &mut e.recover] {
                timer(dt, t)
            }
            e.knock.y -= 21. * dt;
            e.p += e.knock * dt;
            e.knock -= planar(e.knock) * (dt * 6.).min(1.);
            if e.p.y < ground(e.p.x, e.p.z) {
                e.p = floor(e.p);
                e.knock.y = 0.;
            }
            if !e.alive() {
                if e.dead < 0.46 && e.dead + dt >= 0.46 {
                    vanished.push(e.p + Vec3::Y * 0.48)
                }
                e.dead += dt;
                continue;
            }
            let d = planar(p - e.p);
            let l = d.length();
            let dir = d.normalize_or(Vec3::Z);
            let mut speed = 0.;
            if e.stun <= 0. {
                if e.wind > 0. {
                    timer(dt, &mut e.wind);
                    if e.wind == 0. {
                        e.recover = 0.45;
                        e.cool = if e.kind == Kind::Golem {
                            2.1
                        } else {
                            1.35 + (e.id % 5) as f32 * 0.18
                        };
                        if e.throw {
                            self.rocks.push(Boulder {
                                from: e.release(),
                                yaw: -e.yaw,
                                to: e.aim,
                                age: 0.,
                            });
                            self.cues.push(Cue::Swing)
                        } else {
                            let dmg = match e.kind {
                                Kind::Goblin => 22.,
                                Kind::Ogre => 43.,
                                Kind::Golem => 64.,
                            };
                            if l < e.kind.danger_radius()
                                && self.hero.air < e.kind.height() * 0.75 + 0.45
                                && dir.dot(forward(e.yaw)) > MELEE_FRONT
                            {
                                impacts.push((dmg, e.p));
                            }
                        }
                    }
                } else if e.recover <= 0. {
                    e.yaw = turn(e.yaw, angle(dir), dt * 7.);
                    let throw = e.kind == Kind::Golem && l > 4.;
                    if (l < e.kind.reach() || throw)
                        && e.cool <= 0.
                        && (windups < 3 || e.kind == Kind::Golem)
                    {
                        e.wind = e.kind.windup();
                        e.yaw = angle(dir);
                        e.aim = floor(p);
                        e.throw = throw;
                        windups += 1;
                    } else if l > e.kind.reach() * 0.79 {
                        speed = match e.kind {
                            Kind::Goblin => 2.95 + 0.24 * (e.id % 4) as f32,
                            Kind::Ogre => 2.22,
                            Kind::Golem => 1.76,
                        };
                        let side = vec3(dir.z, 0., -dir.x);
                        let mut lateral =
                            side * ((self.time * 1.4 + e.id as f32 * 5.).sin() * 0.22);
                        for &(center, radius) in &self.obstacles {
                            let offset = planar(center - e.p);
                            let along = offset.dot(dir);
                            let cross = offset.dot(side);
                            if along > 0.
                                && along < l
                                && along < radius + e.kind.radius() + 1.1
                                && cross.abs() < radius + e.kind.radius() + 0.15
                            {
                                lateral -= side * cross.signum() * 1.35;
                            }
                        }
                        e.p += (dir + lateral) * dt * speed;
                    }
                }
            }
            e.run += ((speed / 2.8).min(1.) - e.run) * (dt * 12.).min(1.);
            e.step += dt * (3.8 + 6.5 * e.run) * if e.kind == Kind::Goblin { 1.38 } else { 0.72 };
            if l < e.kind.radius() + 0.34 {
                e.p -= dir * (e.kind.radius() + 0.34 - l).min(0.20)
            }
        }
        for i in 0..self.enemies.len() {
            let (before, after) = self.enemies.split_at_mut(i);
            let a = &mut after[0];
            if !a.alive() {
                continue;
            }
            for b in before.iter_mut().filter(|e| e.alive()) {
                let delta = planar(a.p - b.p);
                let gap = a.kind.radius() + b.kind.radius() + 0.13;
                if delta.length_squared() < gap * gap {
                    let q = delta.normalize_or(Vec3::X) * (gap - delta.length()) * 0.5;
                    a.p += q;
                    b.p -= q;
                }
            }
        }
        for e in &mut self.enemies {
            constrain(&mut e.p, e.kind.radius(), &self.obstacles);
            e.p.y = e.p.y.max(ground(e.p.x, e.p.z));
        }
        self.enemies.retain(|e| e.dead < 0.58);
        for v in vanished {
            self.effect(FxKind::Flash, v, 1.35, 0., vec3(0.08, 0.69, 1.), 0.44);
            self.sparks(v, vec3(0.22, 0.8, 1.), 8);
        }
        for (dmg, src) in impacts {
            self.damage(dmg, src)
        }
        let mut landings = vec![];
        for rock in &mut self.rocks {
            rock.age += dt * FLIGHT_RATE;
            if rock.age >= 1. {
                landings.push(rock.to)
            }
        }
        self.rocks.retain(|r| r.age < 1.);
        for q in landings {
            self.shake = 0.12;
            self.cues.push(Cue::Boom);
            self.effect(FxKind::Dust, q, 3.55, 0., vec3(0.79, 0.73, 0.64), 0.67);
            self.sparks(q + Vec3::Y * 0.4, vec3(0.92, 0.79, 0.54), 24);
            if planar(q - p).length() < LANDING_RADIUS && self.hero.air < 1.4 {
                self.damage(65., q)
            }
            for e in &mut self.enemies {
                if e.kind != Kind::Golem && e.alive() && planar(e.p - q).length() < 4. {
                    e.knock = planar(e.p - q).normalize_or(Vec3::Z) * 10. + Vec3::Y * 7.;
                    e.flash = 0.18;
                    e.stun = 0.75;
                    e.wind = 0.;
                    e.hp = (e.hp - 90.).max(1.);
                }
            }
        }
    }
    fn track_swing(&mut self) {
        // Retain the actual simulated pose inputs for a short, frame-rate
        // independent sweep, including lifts, turns and hit stops.
        if self.hero.role == Role::Knight && self.hero.swing > 0. {
            self.swing_path.retain(|(time, _)| self.time - time < 0.145);
            self.swing_path.push((self.time, self.hero.clone()));
        } else {
            self.swing_path.clear();
        }
    }

    fn update_effects(&mut self, dt: f32) {
        for e in &mut self.fx {
            e.time += dt;
            e.p += e.v * dt;
            e.v.y -= dt * if e.kind == FxKind::Shard { 7. } else { 0. };
        }
        self.fx.retain(|e| e.time < e.life);
    }

    pub fn tick(&mut self, input: Input, dt: f32) {
        if self.mode == Mode::Select {
            self.animate_showcase(dt);
            return;
        }
        if self.mode == Mode::Sky {
            self.climate.tick(dt);
            return;
        }
        if self.mode != Mode::Play {
            return;
        }
        self.stored.attack |= input.attack;
        self.stored.dash |= input.dash;
        self.stored.special |= input.special;
        self.stored.jump |= input.jump;
        self.stored.guard |= input.guard;
        self.stored.movement = input.movement;
        if self.stop > 0. {
            timer(dt, &mut self.stop);
            return;
        }
        let input = std::mem::take(&mut self.stored);
        self.time += dt;
        self.climate.tick(dt);
        if !self.started {
            if input.movement == Vec3::ZERO
                && !(input.attack || input.guard || input.jump || input.special || input.dash)
            {
                self.hero.animate(dt, &self.climate);
                return;
            }
            self.started = true;
            self.banner = 1.85;
        }
        self.elapsed += dt;
        self.shake *= (-19. * dt).exp();
        timer(dt, &mut self.banner);
        timer(dt, &mut self.combo);
        if self.combo == 0. {
            self.hits = 0
        }
        self.update_effects(dt);
        self.steps.retain(|s| self.time - s.born < 5.8);
        for p in &mut self.popups {
            p.time += dt;
            p.p.y += dt * 1.15;
        }
        self.popups.retain(|p| p.time < 0.78);
        self.move_hero(input, dt);
        if !self.arrows.is_empty() {
            self.advance_spirits(dt);
        }
        self.enemies_step(dt);
        self.hero.animate(dt, &self.climate);
        self.track_swing();
        if self.hero.hp <= 0. {
            self.mode = Mode::Defeat;
            self.cues.push(Cue::Lose);
            return;
        }
        let mut gain = 0;
        self.gems.retain_mut(|g| {
            g.age += dt;
            let d = self.hero.p + Vec3::Y * 0.75 - g.p;
            if g.age > 0.34 {
                g.vel = d.normalize_or_zero() * (7. + g.age * 14.);
                if d.length() < 0.42 || g.age > 2.0 {
                    gain += 1;
                    return false;
                }
            } else {
                g.vel.y -= dt * 13.;
            }
            g.p += g.vel * dt;
            true
        });
        if gain > 0 {
            self.coins += gain;
            self.hero.hp = (self.hero.hp + gain as f32 * 3.).min(self.hero.max_hp);
            self.cues.push(Cue::Gem);
            self.effect(
                FxKind::Heal,
                self.hero.p,
                0.65,
                0.,
                vec3(0.14, 1., 0.75),
                0.36,
            );
        }
        if self.alive() == 0 && self.rocks.is_empty() {
            self.clear_time += dt;
            if self.clear_time > 1.3 && self.gems.is_empty() {
                self.mode = if self.wave == WAVES {
                    Mode::Victory
                } else {
                    Mode::Reward
                };
                self.cues.push(Cue::Level);
                self.hits = 0;
                self.combo = 0.;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::STEP;

    #[test]
    fn sky_preview_pauses_combat_and_ordinary_pause_stops_both() {
        let mut g = Game::new(vec![]);
        let start = g.hero.p;
        let original = g.climate.minutes();
        g.mode = Mode::Sky;
        for _ in 0..120 {
            g.tick(
                Input {
                    attack: true,
                    movement: Vec3::X,
                    ..Input::default()
                },
                STEP,
            );
        }
        assert_eq!(g.hero.p, start);
        assert_eq!(g.time, 0.);
        assert_eq!(g.elapsed, 0.);
        assert!(g.climate.minutes() > original);
        let preview = g.climate.minutes();
        g.mode = Mode::Pause;
        for _ in 0..120 {
            g.tick(Input::default(), STEP);
        }
        assert_eq!(g.climate.minutes(), preview);
        g.mode = Mode::Play;
        g.tick(Input::default(), STEP);
        assert!(!g.started);
    }
    #[test]
    fn footfalls_alternate_and_jump_lands_once() {
        let mut g = Game::new(vec![]);
        g.enemies.clear();
        g.climate = crate::climate::Climate::preset(crate::climate::Weather::Snow, 10.);
        for _ in 0..120 {
            g.tick(
                Input {
                    movement: Vec3::NEG_Z,
                    ..Input::default()
                },
                STEP,
            );
        }
        assert_eq!(g.steps.len(), 4);
        assert!(
            g.steps
                .windows(2)
                .all(|w| w[0].p.x * w[1].p.x < 0. && w[1].p.z < w[0].p.z)
        );
        assert!(g.steps.iter().all(|f| f.snow > 0.9 && f.wet < 0.01));
        g.restart();
        g.enemies.clear();
        g.tick(
            Input {
                jump: true,
                ..Input::default()
            },
            STEP,
        );
        for _ in 0..60 {
            g.tick(Input::default(), STEP);
        }
        assert!(g.steps.is_empty());
        for _ in 0..60 {
            g.tick(Input::default(), STEP);
        }
        assert_eq!(g.steps.len(), 2);
        assert_eq!(g.steps[0].born, g.steps[1].born);
    }

    fn duel() -> Game {
        let mut g = Game::new(vec![]);
        g.started = true;
        g.enemies = vec![Enemy::new(Kind::Ogre, at(0., 7.5), 0, 1)];
        g
    }

    #[test]
    fn fourth_contact_pauses_once_and_keeps_the_next_input() {
        let mut g = duel();
        g.hero.stage = 3;
        g.enemies.push(Enemy::new(Kind::Goblin, at(1., 8.), 1, 1));
        g.strike(false);
        assert_eq!(g.hits, 2);
        assert!(matches!(g.cues.as_slice(), [Cue::Finisher]));
        let contact = (g.time, g.enemies[0].p, g.hero.p, g.hits);
        for i in 0..9 {
            assert!(g.stop > 0., "resumed before tick {i}");
            g.tick(
                Input {
                    dash: i == 1,
                    ..Input::default()
                },
                STEP,
            );
            assert_eq!((g.time, g.enemies[0].p, g.hero.p, g.hits), contact);
        }
        assert_eq!(g.stop, 0.);
        g.tick(Input::default(), STEP);
        assert!(g.hero.dodge > 0. && g.time > contact.0);
        let mut miss = duel();
        miss.enemies.clear();
        miss.hero.stage = 3;
        miss.strike(false);
        assert!(miss.cues.is_empty() && miss.stop == 0.);
    }

    #[test]
    fn elf_running_shots_keep_feet_apart_and_contacts_planted() {
        let mut world = crate::world::World::new();
        let mut min_width = f32::MAX;
        let mut max_width = 0_f32;
        let mut drift = 0_f32;
        let mut vertical = 0_f32;
        let mut contacts = 0;
        for direction in 0..8 {
            let mut g = Game::new(vec![]);
            g.enemies.clear();
            g.hero.role = Role::Elf;
            let movement = forward(direction as f32 * TAU / 8.);
            let mut anchors = [None; 2];
            for tick in 0..255 {
                g.move_hero(
                    Input {
                        movement,
                        attack: true,
                        ..Input::default()
                    },
                    STEP,
                );
                if tick < 90 {
                    continue;
                }
                let pose = world.update(&g);
                let across = forward(g.hero.hip_yaw()).cross(Vec3::Y);
                let width = (pose.feet[1] - pose.feet[0]).dot(across);
                min_width = min_width.min(width);
                max_width = max_width.max(width);
                for (i, foot) in pose.feet.into_iter().enumerate() {
                    let phase = g.hero.step + PI * i as f32;
                    if phase.cos() < 0.38_f32.cos() {
                        anchors[i] = None;
                        continue;
                    }
                    if anchors[i].is_none() {
                        contacts += 1;
                    }
                    let anchor = *anchors[i].get_or_insert(foot);
                    drift = drift.max(planar(foot - anchor).length());
                    vertical = vertical.max((foot.y - ground(foot.x, foot.z)).abs());
                }
            }
        }
        eprintln!(
            "{contacts} contacts, stance {min_width:.4}..{max_width:.4} m, max slide {drift:.5} m, ground error {vertical:.5} m"
        );
        assert!(contacts >= 32);
        assert!(min_width > 0.10 && max_width < 0.76);
        assert!(drift < 0.015 && vertical < 0.018);
    }

    #[test]
    fn moving_elf_keeps_planting_alternate_feet_while_shooting() {
        let mut g = duel();
        g.hero.role = Role::Elf;
        g.enemies[0].p = at(0., -8.);
        g.enemies[0].hp = 10000.;
        let mut world = crate::world::World::new();
        let mut max_error = 0_f32;
        for _ in 0..150 {
            let before = g.steps.len();
            g.tick(
                Input {
                    attack: true,
                    movement: Vec3::X,
                    ..Input::default()
                },
                STEP,
            );
            if let Some(print) = g.steps.get(before) {
                // The cycle starts at the left foot. Its next contact is
                // the right boot, followed by the left one half a cycle later.
                let planted = world.update(&g).feet[(before + 1) % 2];
                max_error = max_error.max(print.p.distance(planted));
            }
        }
        eprintln!(
            "{} alternating footprints, max placement error {max_error:.4} m",
            g.steps.len()
        );
        assert!(g.hits > 0 && g.hero.p.x > 4.);
        assert!(g.steps.len() >= 4 && max_error < 0.035);
        assert!(g.steps.windows(2).all(|s| s[1].p.x > s[0].p.x));
    }

    #[test]
    fn elf_turns_from_a_run_and_faces_the_target_before_release() {
        let mut g = duel();
        g.hero.role = Role::Elf;
        g.hero.yaw = 2.7;
        g.hero.vel = 5. * forward(g.hero.yaw);
        g.enemies[0].p = at(0., -7.);
        let mut last = forward(g.hero.pose_yaw());
        for tick in 0..30 {
            g.move_hero(
                Input {
                    movement: Vec3::X,
                    attack: tick == 0,
                    ..Input::default()
                },
                STEP,
            );
            let current = forward(g.hero.pose_yaw());
            assert!(last.dot(current) > 0.97, "abrupt turn at {tick}");
            if g.hero.progress() >= 0.42 {
                assert!(current.dot(forward(g.hero.yaw)) > 0.99999);
            }
            last = current;
        }
        assert_eq!(g.arrows.len(), 1);
        assert!(g.hero.hip_turn > 0.35);
    }

    #[test]
    fn combo_expires_after_two_seconds_and_bonus_caps_at_25_hits() {
        let mut g = duel();
        g.hits = 25;
        g.strike(false);
        assert_eq!(g.hits, 26);
        assert_eq!(mult(g.hits), 1.5);
        assert_eq!(mult(1), 1.02);
        g.enemies[0].p = at(0., -20.);
        while g.stop > 0. {
            g.tick(Input::default(), STEP)
        }
        for _ in 0..239 {
            g.tick(Input::default(), STEP)
        }
        assert_eq!(g.hits, 26);
        for _ in 0..2 {
            g.tick(Input::default(), STEP)
        }
        assert_eq!((g.hits, g.best), (0, 26));
    }

    #[test]
    fn timed_guard_counters_held_guard_reduces_damage_and_dodge_evades() {
        let guard = Input {
            guard: true,
            ..Input::default()
        };
        let mut g = duel();
        g.tick(guard, STEP);
        g.damage(100., g.enemies[0].p);
        assert_eq!(g.hero.hp, g.hero.max_hp);
        assert!(g.hero.counter > 0. && g.enemies[0].hp < g.enemies[0].hp_max);
        let mut g = duel();
        for _ in 0..40 {
            g.tick(guard, STEP)
        }
        g.damage(100., g.enemies[0].p);
        assert_eq!(g.hero.hp, g.hero.max_hp - 17.);
        let mut g = duel();
        g.tick(
            Input {
                dash: true,
                ..Input::default()
            },
            STEP,
        );
        g.damage(100., g.enemies[0].p);
        assert_eq!(g.hero.hp, g.hero.max_hp);
        assert_eq!(g.hero.counter, 0.);
    }

    #[test]
    fn skill_pressed_during_hit_stop_takes_priority_over_held_attack() {
        let mut g = duel();
        let held = Input {
            attack: true,
            ..Input::default()
        };
        for _ in 0..20 {
            g.tick(held, STEP);
            if g.stop > 0. {
                break;
            }
        }
        assert!(g.stop > 0.);
        g.tick(
            Input {
                special: true,
                ..held
            },
            STEP,
        );
        for _ in 0..40 {
            g.tick(held, STEP)
        }
        assert_eq!(g.hero.stage, 4);
        assert!(g.hero.ult_cd > 0.);
    }

    #[test]
    fn crystal_cannot_revive_a_defeated_hero() {
        let mut g = duel();
        g.hero.hp = 1.;
        g.rocks.push(Boulder {
            from: g.hero.p,
            yaw: 0.,
            to: g.hero.p,
            age: 0.999,
        });
        g.gems.push(Gem {
            p: g.hero.p + Vec3::Y * 0.75,
            vel: Vec3::ZERO,
            age: 0.5,
        });
        g.tick(Input::default(), STEP);
        assert_eq!(g.mode, Mode::Defeat);
        assert_eq!(g.hero.hp, 0.);
    }
}
