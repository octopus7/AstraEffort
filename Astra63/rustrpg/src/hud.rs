mod combat;
mod language_menu;
mod roster;
use crate::language::{Language, Picker};
pub use language_menu::LanguageAction;
pub use roster::RosterAction;
mod sky;
use crate::{game::*, render::Ink};
use fontdue::Font;
use glam::{Mat4, Vec2, Vec3, vec2};
pub use sky::SkyChoice;
use std::{
    collections::HashMap,
    f32::consts::{PI, TAU},
};

const SNOW: u32 = 0xfffef4;
const GOLD: u32 = 0xffdf91;
const INK: u32 = 0x122942;
const SKY: u32 = 0x79e4ff;

fn color(c: u32, a: f32) -> [f32; 4] {
    [
        ((c >> 16) & 255) as f32 / 255.,
        ((c >> 8) & 255) as f32 / 255.,
        (c & 255) as f32 / 255.,
        a.clamp(0., 1.),
    ]
}
fn pixel(p: Vec2, c: [f32; 4]) -> Ink {
    Ink {
        p: [p.x, p.y, 0.],
        uv: [0.0008, 0.0008],
        color: c,
    }
}
fn quad(v: &mut Vec<Ink>, a: Ink, b: Ink, c: Ink, d: Ink) {
    v.extend([a, b, c, c, d, a])
}
#[derive(Clone, Copy)]
struct Glyph {
    offset: Vec2,
    size: Vec2,
    uv: Vec2,
    advance: f32,
    px: f32,
}
pub struct Hud {
    pub pixels: Vec<u8>,
    pub dirty: bool,
    pub ink: Vec<Ink>,
    pub sky_hover: Option<SkyChoice>,
    pub returning: bool,
    pub roster_hover: Option<RosterAction>,
    pub language: Language,
    pub picker: Option<Picker>,
    pub language_hover: Option<LanguageAction>,
    sans: Font,
    serif: Font,
    glyphs: HashMap<(char, bool, u8), Glyph>,
    gx: usize,
    gy: usize,
    row: usize,
    label_offsets: HashMap<u32, (f32, Vec2)>,
}
impl Hud {
    pub fn canvas(width: u32, height: u32) -> Vec2 {
        let viewport = vec2(width as f32, height as f32);
        viewport * (900. / viewport.y).max(1120. / viewport.x)
    }
    pub fn reward_at(cursor: Vec2, width: u32, height: u32) -> Option<usize> {
        let viewport = vec2(width as f32, height as f32);
        let p = (cursor / viewport - 0.5) * Self::canvas(width, height);
        (0..3).find(|&i| (p.x - (i as f32 - 1.) * 205.).abs() < 94. && (p.y - 30.).abs() < 65.)
    }
    pub fn new() -> Self {
        let fonts = std::path::PathBuf::from(
            std::env::var_os("WINDIR").unwrap_or_else(|| "C:/Windows".into()),
        )
        .join("Fonts");
        let embedded = || {
            Font::from_bytes(
                include_bytes!("../assets/fonts/AzureleafUI.otf") as &[u8],
                fontdue::FontSettings::default(),
            )
            .expect("embedded UI font")
        };
        let from = |names: &[&str]| {
            names
                .iter()
                .find_map(|name| {
                    let data = std::fs::read(fonts.join(name)).ok()?;
                    Font::from_bytes(data, fontdue::FontSettings::default()).ok()
                })
                .unwrap_or_else(embedded)
        };
        let mut pixels = vec![0; 2048 * 2048];
        for y in 0..4 {
            pixels[2048 * y..2048 * y + 4].fill(255)
        }
        Self {
            pixels,
            dirty: true,
            ink: vec![],
            sky_hover: None,
            returning: false,
            roster_hover: None,
            language: Language::default(),
            picker: None,
            language_hover: None,
            sans: embedded(),
            serif: from(&["cambriab.ttf", "timesbd.ttf", "malgunbd.ttf", "malgun.ttf"]),
            glyphs: HashMap::new(),
            gx: 8,
            gy: 2,
            row: 0,
            label_offsets: HashMap::new(),
        }
    }
    fn glyph(&mut self, ch: char, classic: bool, height: f32) -> Glyph {
        let classic = classic && ch.is_ascii();
        let px = if height < 20. {
            20u8
        } else if height < 30. {
            28
        } else {
            48
        };
        if let Some(&g) = self.glyphs.get(&(ch, classic, px)) {
            return g;
        }
        let font = if classic { &self.serif } else { &self.sans };
        let (metric, grid) = font.rasterize(ch, px as f32);
        let w = metric.width;
        let h = metric.height;
        if self.gx + w + 4 > 2048 {
            self.gx = 3;
            self.gy += self.row + 5;
            self.row = 0
        }
        let uv = vec2(self.gx as f32, self.gy as f32);
        for (y, line) in grid.chunks(w.max(1)).enumerate() {
            let i = (self.gy + y) * 2048 + self.gx;
            self.pixels[i..i + w].copy_from_slice(line);
        }
        self.row = self.row.max(h);
        self.gx += w + 5;
        self.dirty = true;
        let g = Glyph {
            offset: vec2(metric.xmin as f32, -metric.ymin as f32 - h as f32),
            size: vec2(w as f32, h as f32),
            uv,
            advance: metric.advance_width,
            px: px as f32,
        };
        self.glyphs.insert((ch, classic, px), g);
        g
    }
    #[allow(clippy::too_many_arguments)]
    fn text(
        &mut self,
        text: &str,
        x: f32,
        y: f32,
        size: f32,
        c: u32,
        align: f32,
        classic: bool,
        opacity: f32,
    ) {
        let mut chars = Vec::with_capacity(text.len());
        let mut width = 0.;
        for ch in text.chars() {
            let g = self.glyph(ch, classic, size);
            width += g.advance * size / g.px;
            chars.push(g)
        }
        let outline = (classic && size >= 24.) || size >= 30.;
        let padding = if outline {
            Vec2::splat(2.15)
        } else {
            Vec2::ZERO
        };
        for (color, dy) in [
            (color(0x07172c, opacity * 0.72), 1.5),
            (color(c, opacity), 0.),
        ] {
            if outline && dy > 0. {
                continue;
            }
            let mut at = vec2(x - width * align, y + size * 0.34 + dy);
            for g in &chars {
                let k = size / g.px;
                let vertex = |t: Vec2| {
                    let local = t * (g.size + 2. * padding) - padding;
                    let tag = if outline { Vec2::X * 2. } else { Vec2::ZERO };
                    Ink {
                        p: (at + (g.offset + local) * k).extend(0.).into(),
                        uv: ((g.uv + local) / 2048. + tag).into(),
                        color,
                    }
                };
                if g.size.x > 0. {
                    quad(
                        &mut self.ink,
                        vertex(Vec2::ZERO),
                        vertex(Vec2::X),
                        vertex(Vec2::ONE),
                        vertex(Vec2::Y),
                    )
                }
                at.x += g.advance * k;
            }
        }
    }
    fn measure(&mut self, value: &str, size: f32, classic: bool) -> f32 {
        value
            .chars()
            .map(|ch| {
                let glyph = self.glyph(ch, classic, size);
                glyph.advance * size / glyph.px
            })
            .sum()
    }
    fn label(&mut self, text: &str, x: f32, y: f32, size: f32, c: u32) {
        self.text(text, x, y, size, c, 0.5, false, 1.)
    }
    fn rect(&mut self, x: f32, y: f32, w: f32, h: f32, c: u32, a: f32) {
        let v = |dx, dy| pixel(vec2(x + dx, y + dy), color(c, a));
        quad(&mut self.ink, v(0., 0.), v(w, 0.), v(w, h), v(0., h));
    }
    fn tri(&mut self, a: Vec2, b: Vec2, d: Vec2, c: u32, alpha: f32) {
        self.ink
            .extend([a, b, d].map(|pt| pixel(pt, color(c, alpha))));
    }
    fn line(&mut self, a: Vec2, b: Vec2, w: f32, c: u32, alpha: f32) {
        let delta = (b - a).normalize_or_zero().perp() * w * 0.5;
        let col = color(c, alpha);
        quad(
            &mut self.ink,
            pixel(a - delta, col),
            pixel(a + delta, col),
            pixel(b + delta, col),
            pixel(b - delta, col),
        )
    }
    fn circle(&mut self, p: Vec2, r: f32, c: u32, a: f32) {
        self.arc(p, r, r, 1., c, a)
    }
    fn arc(&mut self, p: Vec2, r: f32, w: f32, amount: f32, c: u32, a: f32) {
        let n = ((r * 1.7 * amount).ceil() as usize).clamp(10, 128);
        let pt = |i: usize, r: f32| {
            let theta = TAU * i as f32 * amount / n as f32;
            pixel(p + vec2(theta.sin(), -theta.cos()) * r, color(c, a))
        };
        for i in 0..n {
            quad(
                &mut self.ink,
                pt(i, r),
                pt(i + 1, r),
                pt(i + 1, r - w),
                pt(i, r - w),
            )
        }
    }
    fn pill(&mut self, p: Vec2, w: f32, h: f32, c: u32, a: f32) {
        let r = h * 0.5;
        self.rect(p.x - w * 0.5 + r, p.y - r, w - h, h, c, a);
        for sign in [-1., 1.] {
            let q = p + Vec2::X * (w - h) * 0.5 * sign;
            let edge = |i: i32| {
                let t = PI * i as f32 / 32.;
                q + vec2(t.sin() * sign, t.cos()) * r
            };
            for i in 0..32 {
                self.tri(q, edge(i), edge(i + 1), c, a)
            }
        }
    }
    fn diamond(&mut self, p: Vec2, r: f32, c: u32, a: f32) {
        let pts = [
            p - Vec2::Y * r,
            p + Vec2::X * r,
            p + Vec2::Y * r,
            p - Vec2::X * r,
        ]
        .map(|q| pixel(q, color(c, a)));
        quad(&mut self.ink, pts[0], pts[1], pts[2], pts[3])
    }
    fn sky_indicator(&mut self, g: &Game, width: f32, help: bool, muted: bool) {
        let t = self.language.strings();
        let sky = &g.climate;
        let minutes = sky.minutes();
        let day = (360..1080).contains(&minutes);
        let c = vec2(width - 138., 57.);
        let p = c - Vec2::X * 76.;
        self.pill(c, 216., 52., INK, 0.72);
        self.weather_icon(sky.current(), day, p);
        self.label(
            t.weather_name(sky.current()),
            c.x - 33.,
            c.y - 1.,
            15.,
            SNOW,
        );
        self.text(
            &format!("{:02}:{:02}", minutes / 60, minutes % 60),
            c.x + 36.,
            c.y - 1.,
            24.,
            GOLD,
            0.5,
            true,
            1.,
        );
        if sky.fast {
            self.label("×12", c.x + 81., c.y - 1., 13., SKY);
        } else if sky.fixed.is_some() {
            self.diamond(c + Vec2::X * 78., 4., SKY, 1.)
        }
        if !g.started || help || sky.notice > 0. || muted {
            let status = if sky.notice > 0. {
                format!(
                    "{} {}   ·   {} {}",
                    t.weather,
                    if sky.weather.is_some() {
                        t.fixed
                    } else {
                        t.auto
                    },
                    t.time,
                    if sky.fixed.is_some() {
                        t.fixed
                    } else if sky.fast {
                        t.fast
                    } else {
                        t.auto
                    }
                )
            } else if muted {
                t.unmute.into()
            } else {
                t.help.into()
            };
            self.pill(c + Vec2::Y * 49., 196., 32., INK, 0.60);
            self.label(&status, c.x, c.y + 48., 14., SNOW);
        }
    }
    fn minimap(&mut self, g: &Game) {
        let center = vec2(122., 778.);
        self.circle(center + Vec2::Y * 3., 88., INK, 0.43);
        self.circle(center, 86., 0x415751, 0.91);
        self.circle(center, 82., 0xcad9a3, 0.98);
        let map = |p: Vec3| center + vec2(p.x, p.z) * 2.43;
        for (s, k) in [(1., 0.), (-1., 1.)] {
            for n in 0..7 {
                let mut prev = Vec2::ZERO;
                for j in 0..26 {
                    let u = j as f32 / 25.;
                    let t = u * PI * 0.82 - 1.2 + k * 0.51;
                    let r = 75. - n as f32 * 5. + (u * 15. + 0.3 * n as f32).sin() * 2.2;
                    let p = center + vec2(t.cos(), t.sin()) * s * r;
                    if j > 0 {
                        self.line(prev, p, 1., 0x658d67, 0.42)
                    }
                    prev = p;
                }
            }
        }
        let mut last = center + vec2(-79., -8.);
        for i in 0..60 {
            let t = i as f32 / 59.;
            let p = center + vec2(-79. + t * 157., -8. + (t * 6.6).sin() * 14.);
            self.line(last, p, 3.4, 0xffedbc, 0.81);
            last = p;
        }
        for &(p, r) in &g.obstacles {
            if planar(p).length() < 31. {
                self.circle(map(p), r * 1.25 + 3., 0x598660, 0.72)
            }
        }
        for e in &g.enemies {
            if !e.alive() {
                continue;
            }
            let p = map(e.p);
            let r = if e.kind == Kind::Goblin { 3. } else { 4.7 };
            self.circle(p, r + 1.1, 0x853f31, 1.);
            self.circle(
                p,
                r,
                if e.kind == Kind::Golem {
                    0xffbd39
                } else {
                    0xf36b52
                },
                1.,
            );
        }
        let p = map(g.hero.p);
        let d = vec2(g.yaw.sin(), -g.yaw.cos());
        let s = d.perp();
        self.tri(p, p + d * 21. + s * 15., p + d * 21. - s * 15., SNOW, 0.4);
        self.circle(p, 7., 0x2364ac, 1.);
        let h = vec2(g.hero.yaw.sin(), -g.hero.yaw.cos());
        self.tri(
            p + h * 10.,
            p - h * 4. + h.perp() * 5.,
            p - h * 4. - h.perp() * 5.,
            SNOW,
            1.,
        );
        self.arc(center, 86., 2.8, 1., SNOW, 0.95);
        self.arc(center, 82., 1., 1., GOLD, 0.9);
        self.diamond(center - Vec2::Y * 85., 12., INK, 1.);
        self.text("N", center.x, center.y - 86., 14., GOLD, 0.5, true, 1.);
    }
    fn hotkeys(&mut self, g: &Game, w: f32) {
        let h = &g.hero;
        for (i, (key, cool, total)) in [
            ("Shift", h.dash_cd, 1.15 / h.haste),
            ("RMB", 0., 1.),
            ("E", h.ult_cd, h.power_cd()),
        ]
        .into_iter()
        .enumerate()
        {
            let p = vec2(w - 237. + i as f32 * 84., 801.);
            let c = if i == 2 { GOLD } else { SNOW };
            self.circle(p + Vec2::Y * 2., 35., INK, 0.45);
            self.circle(
                p,
                32.,
                if h.guard && i == 1 {
                    0x319dea
                } else {
                    0x1b455b
                },
                0.82,
            );
            self.arc(p, 34., 2.6, 1., c, 0.48);
            self.arc(p, 34., 2.8, 1. - cool / total, c, 1.);
            self.arc(p, 29., 0.8, 1., c, 0.66);
            if cool > 0. {
                self.label(&format!("{cool:.1}"), p.x, p.y, 19., SNOW)
            } else if i == 0 {
                for (k, f) in [(-13., 0.65), (-3., 1.), (7., 1.)] {
                    let q = p + Vec2::X * k;
                    self.line(q + vec2(-4., -11.), q + vec2(5., 0.), 4., c, f);
                    self.line(q + vec2(5., 0.), q + vec2(-4., 11.), 4., c, f);
                }
            } else if i == 1 {
                let pts = [
                    (0., -15.),
                    (13., -10.),
                    (10., 4.),
                    (0., 15.),
                    (-10., 4.),
                    (-13., -10.),
                ]
                .map(|(x, y)| p + vec2(x, y));
                for j in 0..6 {
                    self.line(pts[j], pts[(j + 1) % 6], 3.1, c, 1.)
                }
                self.diamond(p - Vec2::Y * 2., 5.4, SKY, 1.);
            } else {
                for j in 0..8 {
                    let a = j as f32 * PI / 4.;
                    let d = vec2(a.cos(), a.sin());
                    self.tri(
                        p + d * if j % 2 == 0 { 18. } else { 12. },
                        p + d.perp() * 4.,
                        p - d.perp() * 4.,
                        GOLD,
                        1.,
                    );
                }
            }
            self.pill(p + Vec2::Y * 49., 46., 21., INK, 0.71);
            self.label(key, p.x, p.y + 48., 13., SNOW);
        }
    }
    fn modal(&mut self, g: &Game, mid: f32, height: f32) {
        self.rect(0., 0., mid * 2., height, 0x07152a, 0.52);
        let panel = self.ink.len();
        let t = self.language.strings();
        let (title, kicker) = match g.mode {
            Mode::Pause => (t.pause, t.menu),
            Mode::Reward => (t.reward, t.level_up),
            Mode::Victory => (t.protected, t.victory),
            Mode::Defeat => (t.retry, t.defeat),
            _ => return,
        };
        self.rect(mid - 351., 273., 702., 354., INK, 0.94);
        for sign in [-1., 1.] {
            let p = vec2(mid, 450. + sign * 177.);
            self.line(p - Vec2::X * 351., p + Vec2::X * 351., 2., GOLD, 0.88);
            self.diamond(p, 6., GOLD, 1.);
        }
        self.text(kicker, mid, 317., 19., GOLD, 0.5, true, 1.);
        self.label(title, mid, 366., 34., SNOW);
        if g.mode == Mode::Reward {
            for (i, (n, d)) in [(t.courage, t.power), (t.life, t.health), (t.wind, t.haste)]
                .into_iter()
                .enumerate()
            {
                let p = vec2(mid + (i as f32 - 1.) * 205., 480.);
                self.rect(p.x - 94., p.y - 65., 188., 131., 0x30506a, 0.84);
                self.diamond(p - Vec2::Y * 37., 17., 0x3f8aba, 1.);
                self.label(&(i + 1).to_string(), p.x, p.y - 38., 17., SNOW);
                self.label(n, p.x, p.y, 22., GOLD);
                self.label(d, p.x, p.y + 37., 16., SNOW);
            }
            self.label(t.blessing, mid, 586., 16., SKY);
        } else {
            self.label(
                &format!(
                    "{}  {}     ·     {}  {}     ·     {}  {}",
                    t.defeated, g.kills, t.best, g.best, t.crystals, g.coins
                ),
                mid,
                434.,
                20.,
                GOLD,
            );
            if g.mode == Mode::Pause {
                self.label(t.movement, mid, 480., 17., SNOW);
                self.label(
                    if g.hero.role == Role::Elf {
                        t.elf_combat
                    } else {
                        t.combat
                    },
                    mid,
                    514.,
                    17.,
                    SNOW,
                );
                self.label(t.change, mid, 548., 16., GOLD);
                self.label(t.resume, mid, 583., 19., SKY);
            } else {
                self.label(t.change, mid, 508., 19., SNOW);
                self.label(t.restart, mid, 563., 22., SKY)
            }
        }
        self.offset_y(panel, (height - 900.) * 0.5);
    }
    fn offset_y(&mut self, start: usize, dy: f32) {
        if dy != 0. {
            for v in &mut self.ink[start..] {
                v.p[1] += dy;
            }
        }
    }
    pub fn draw(&mut self, g: &Game, vp: Mat4, size: Vec2, help: bool, muted: bool) {
        self.ink.clear();
        if let Some(picker) = self.picker {
            self.language_menu(picker, size);
            return;
        }
        if g.mode == Mode::Select {
            self.roster(g, size);
            return;
        }
        let t = self.language.strings();
        if g.mode == Mode::Sky {
            self.sky_panel(g, size);
            return;
        }
        let w = size.x;
        let mid = w * 0.5;
        let project = |p: Vec3| {
            let v = vp * p.extend(1.);
            let q = v.truncate() / v.w;
            if v.w > 0.05 && q.x.abs() < 1. && q.y.abs() < 1. {
                Some(vec2((q.x + 1.) * mid, (1. - q.y) * size.y * 0.5))
            } else {
                None
            }
        };
        let h = &g.hero;
        self.combat_text(g, size, project);
        if h.hurt > 0.12 {
            self.rect(0., 0., w, size.y, 0xf7392c, (h.hurt - 0.12) * 0.52)
        }
        self.pill(vec2(138., 58.), 216., 60., INK, 0.66);
        let clock = vec2(63., 58.);
        self.arc(clock, 16., 2.3, 1., GOLD, 1.);
        self.line(clock, clock + vec2(0., -10.), 2., GOLD, 1.);
        self.line(clock, clock + vec2(7., 4.), 2., GOLD, 1.);
        self.text(
            &format!("{:02}:{:02}", g.elapsed as u32 / 60, g.elapsed as u32 % 60),
            92.,
            57.,
            29.,
            SNOW,
            0.,
            true,
            1.,
        );
        self.diamond(vec2(188., 58.), 8., SKY, 1.);
        self.text(&format!("{}", g.coins), 202., 57., 21., SNOW, 0., true, 1.);
        self.pill(vec2(mid, 57.), 305., 48., INK, 0.63);
        self.label(
            &format!("{}   {} / 3", t.wave, g.wave),
            mid - 50.,
            55.,
            18.,
            SNOW,
        );
        self.diamond(vec2(mid + 53., 57.), 4., GOLD, 1.);
        self.label(
            &format!("{} {}", t.left, g.alive()),
            mid + 96.,
            55.,
            16.,
            GOLD,
        );
        self.sky_indicator(g, w, help, muted);
        let bottom = self.ink.len();
        self.minimap(g);
        self.hotkeys(g, w);
        self.pill(vec2(mid, 822.), 404., 71., INK, 0.69);
        self.text(
            &format!("Lv. {}", h.level),
            mid - 170.,
            809.,
            21.,
            GOLD,
            0.,
            true,
            1.,
        );
        self.text(
            &format!("{} / {}", h.hp.ceil() as u32, h.max_hp as u32),
            mid + 170.,
            809.,
            20.,
            SNOW,
            1.,
            true,
            1.,
        );
        self.rect(mid - 170., 828., 340., 10., 0x112438, 1.);
        self.rect(
            mid - 170.,
            828.,
            340. * h.hp / h.max_hp,
            10.,
            if h.hp / h.max_hp > 0.25 {
                0x45dca8
            } else {
                0xea664b
            },
            1.,
        );
        self.rect(mid - 170., 828., 340. * h.hp / h.max_hp, 2., 0xadffda, 0.85);
        self.rect(
            mid - 170.,
            842.,
            340. * (1. - h.ult_cd / h.power_cd()),
            3.,
            SKY,
            0.99,
        );
        self.offset_y(bottom, size.y - 900.);
        if g.hits > 0 {
            self.text(
                &format!("{}  {}", g.hits, if g.hits == 1 { t.hit } else { t.hits }),
                w - 50.,
                322.,
                43.,
                SNOW,
                1.,
                true,
                1.,
            );
            self.rect(w - 254., 358., 204., 5., INK, 0.7);
            self.rect(w - 254., 358., 204. * g.combo / COMBO_WINDOW, 5., GOLD, 1.);
            self.text(
                &format!("× {:.2}", mult(g.hits)),
                w - 50.,
                384.,
                25.,
                GOLD,
                1.,
                true,
                1.,
            );
        }
        let hints = self.ink.len();
        if !g.started || help {
            self.pill(vec2(mid, 730.), 650., 48., INK, 0.75);
            self.label(
                if g.hero.role == Role::Elf {
                    t.elf_controls
                } else {
                    t.controls
                },
                mid,
                729.,
                16.,
                SNOW,
            );
        }
        if !g.started && !help {
            self.pill(vec2(mid, 681.), 552., 36., INK, 0.63);
            self.label(t.sky_keys, mid, 680., 15., SKY);
        }
        if help {
            self.pill(vec2(mid, 632.), 566., 38., INK, 0.74);
            self.label(t.sky_keys, mid, 631., 16., SKY);
            self.pill(vec2(mid, 678.), 662., 40., INK, 0.74);
            self.label(t.more, mid, 677., 15., SNOW)
        }
        self.offset_y(hints, size.y - 900.);
        if g.mode != Mode::Play {
            self.modal(g, mid, size.y)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn reward_cards_match_pointer_in_wide_and_tall_windows() {
        for (w, h) in [(1440, 810), (1920, 800), (960, 1200)] {
            let center = vec2(w as f32, h as f32) * 0.5;
            let scale = (h as f32 / 900.).min(w as f32 / 1120.);
            for i in 0..3 {
                let p = center + vec2((i as f32 - 1.) * 205., 30.) * scale;
                assert_eq!(Hud::reward_at(p, w, h), Some(i));
            }
            assert_eq!(Hud::reward_at(center + Vec2::X * 101. * scale, w, h), None);
        }
    }
}
