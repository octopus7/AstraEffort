//! Shared layout for mouse hit testing, keyboard focus and headless UI captures.
mod overlay;
mod paint;
use crate::{
    cinema::{REELS, Reel},
    people::ROLES,
};
use glam::{Vec2, vec2};
use image::RgbaImage;
pub use overlay::Overlay;
use paint::{Face::*, *};
const INK: Color = 0x102326;
const DARK: Color = 0x061416;
const FILM: Color = 0x10181a;
const GOLD: Color = 0xf1c579;
const PALE: Color = 0xffefcc;
const WHITE: Color = 0xfff5de;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Page {
    Title,
    Characters,
    Films,
    Shots(Reel),
    Pause,
    Guide,
    Photo,
}
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Panel {
    pub page: Page,
    pub focus: usize,
    pub mute: bool,
}
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Target {
    Select(usize),
    Back,
    Sound,
    Shots(usize),
    Turn(i32),
}
const PREV: Rect = Rect(101, 824, 176, 47);
const NEXT: Rect = Rect(1323, 824, 176, 47);
const PER_PAGE: usize = 6;
fn shots_button(r: Rect) -> Rect {
    Rect(r.0 + 18, r.1 + 174, 114, 42)
}
const BACK: Rect = Rect(58, 42, 151, 54);
const SOUND: Rect = Rect(1373, 42, 169, 54);
pub fn backdrop(page: Page, t: f32, aspect: f32) -> crate::camera::Camera {
    let drift = (t * 0.124).sin();
    let mut c = crate::camera::Camera::orbit(
        glam::vec3(-4.92, 2.47, -6.85),
        22.85,
        0.089 + 0.046 * drift,
        0.443,
    );
    c.fov = 40.7;
    if page != Page::Title {
        c = crate::camera::preset(8);
        c.yaw += drift * 0.06;
        c.aperture = 2.;
    }
    if aspect < 1.5 {
        c.fov = 2.
            * ((c.fov.to_radians() * 0.5).tan() * 1.5 / aspect)
                .atan()
                .to_degrees();
    }
    c
}
impl Page {
    pub fn len(self) -> usize {
        match self {
            Self::Title => 2,
            Self::Films => REELS.len(),
            Self::Shots(r) => r.cuts().len() - 1,
            Self::Characters => ROLES.len(),
            Self::Pause => 4,
            _ => 0,
        }
    }
    pub fn columns(self) -> usize {
        if matches!(self, Self::Characters | Self::Films | Self::Shots(_)) {
            3
        } else {
            1
        }
    }
    pub fn navigate(self, focus: usize, x: i32, y: i32) -> usize {
        let n = self.len() as i32;
        if n == 0 {
            return 0;
        }
        let cols = self.columns() as i32;
        let step = if y != 0 && n > cols { y * cols } else { x + y };
        (focus as i32 + step).rem_euclid(n) as usize
    }
    fn visible(self, focus: usize) -> std::ops::Range<usize> {
        let first = focus / PER_PAGE * PER_PAGE;
        first..(first + PER_PAGE).min(self.len())
    }
    pub fn turn(self, focus: usize, dir: i32) -> usize {
        let pages = self.len().div_ceil(PER_PAGE) as i32;
        ((focus / PER_PAGE) as i32 + dir).rem_euclid(pages) as usize * PER_PAGE
    }
    fn item(self, i: usize) -> Rect {
        if matches!(self, Self::Shots(_)) {
            let count = self.visible(i).len() as i32;
            let local = (i % PER_PAGE) as i32;
            let columns = (count - 3 * (local / 3)).min(3);
            return Rect(
                101 + (local % 3) * 477 + (3 - columns) * 477 / 2,
                151 + local / 3 * 334 + if count <= 3 { 167 } else { 0 },
                444,
                308,
            );
        }
        let i = i as i32;
        match self {
            Self::Title => Rect(142, 492 + i * 105, 444, 82),
            Self::Characters => Rect(162 + i * 436, 188, 404, 544),
            Self::Films => Rect(101 + (i % 3) * 477, 151 + (i / 3) * 334, 444, 308),
            Self::Pause => Rect(572, 309 + i * 97, 456, 73),
            _ => unreachable!(),
        }
    }
    pub fn hit(self, mouse: Vec2, size: Vec2, focus: usize) -> Option<Target> {
        if self.len() == 0 {
            return None;
        }
        let scale = (size.x / W as f32).min(size.y / H as f32);
        if scale <= 0. {
            return None;
        }
        let p = (mouse - size * 0.5) / scale + vec2(W as f32, H as f32) * 0.5;
        let (x, y) = (p.x as i32, p.y as i32);
        if SOUND.contains(x, y) {
            return Some(Target::Sound);
        }
        if (if self == Self::Title {
            Rect(55, 801, 160, 64)
        } else {
            BACK
        })
        .contains(x, y)
        {
            return Some(Target::Back);
        }
        if self.len() > PER_PAGE {
            if PREV.contains(x, y) {
                return Some(Target::Turn(-1));
            }
            if NEXT.contains(x, y) {
                return Some(Target::Turn(1));
            }
        }
        let i = self.visible(focus).find(|&i| self.item(i).contains(x, y))?;
        if self == Self::Films && shots_button(self.item(i)).contains(x, y) {
            Some(Target::Shots(i))
        } else {
            Some(Target::Select(i))
        }
    }
}
struct Artwork {
    fonts: Type,
    pictures: Vec<RgbaImage>,
    shots: [std::sync::OnceLock<Vec<RgbaImage>>; REELS.len()],
}
impl Artwork {
    fn new() -> Self {
        let png: [&[u8]; 9] = [
            include_bytes!("../assets/gallery/tour.png"),
            include_bytes!("../assets/gallery/morning.png"),
            include_bytes!("../assets/gallery/details.png"),
            include_bytes!("../assets/gallery/apple.png"),
            include_bytes!("../assets/gallery/village-cut.png"),
            include_bytes!("../assets/gallery/swallow-cut.png"),
            include_bytes!("../assets/gallery/herbalist.png"),
            include_bytes!("../assets/gallery/carrier.png"),
            include_bytes!("../assets/gallery/farmer.png"),
        ];
        Self {
            fonts: Type::load(),
            shots: Default::default(),
            pictures: png
                .into_iter()
                .map(|p| {
                    image::load_from_memory(p)
                        .expect("gallery PNG")
                        .into_rgba8()
                })
                .collect(),
        }
    }
    fn still(&self, page: Page, i: usize) -> &RgbaImage {
        let r = match page {
            Page::Films => return &self.pictures[i],
            Page::Characters => return &self.pictures[i + REELS.len()],
            Page::Shots(r) => r,
            _ => unreachable!(),
        };
        let shots = self.shots[r.index()].get_or_init(|| {
            let sheets: [&[u8]; REELS.len()] = [
                include_bytes!("../assets/gallery/shots/tour.png"),
                include_bytes!("../assets/gallery/shots/morning.png"),
                include_bytes!("../assets/gallery/shots/details.png"),
                include_bytes!("../assets/gallery/shots/apple.png"),
                include_bytes!("../assets/gallery/shots/village-cut.png"),
                include_bytes!("../assets/gallery/shots/swallow-cut.png"),
            ];
            let strip = image::load_from_memory(sheets[r.index()])
                .expect("shot strip")
                .into_rgba8();
            let n = (r.cuts().len() - 1) as u32;
            let height = strip.height() / n;
            (0..n)
                .map(|j| {
                    image::imageops::crop_imm(&strip, 0, j * height, strip.width(), height)
                        .to_image()
                })
                .collect()
        });
        &shots[i]
    }
    fn compose(&self, panel: Panel) -> Vec<u8> {
        let mut c = Canvas::new(&self.fonts);
        let page = panel.page;
        if matches!(page, Page::Guide | Page::Photo) {
            let message = if page == Page::Guide {
                "WASD   Move      SHIFT   Run      Drag   Look      Wheel   Zoom      ESC   Pause"
            } else {
                "Drag   Orbit      Right drag   Pan      R   Follow      F   Shading      ESC   Return"
            };
            let r = Rect(348, 792, 904, 58);
            c.rect(r, DARK, 212);
            c.rim(r, 1, GOLD, 146);
            c.text((800, 828), Label, 21., 0.35, WHITE, message);
            return c.pixels;
        }
        // The world keeps moving under a darkroom wash, brighter at the right of the title.
        for y in 0..H {
            let v = y as f32 / H as f32;
            for x in 0..W {
                let u = x as f32 / W as f32;
                let edge = (2. * v - 1.).abs().powi(4);
                let a = if page == Page::Title {
                    14. + 218. * crate::mesh::smooth(0.758, 0.085, u) + 61. * edge
                } else {
                    178. + 44. * edge + 31. * (2. * u - 1.).powi(2)
                };
                c.pixel(x as i32, y as i32, DARK, a.min(242.) as u8);
            }
        }
        if page == Page::Title {
            c.brand(364, 178);
            c.text((364, 282), Italic, 73., 0., GOLD, "Where the");
            c.text((364, 391), Title, 102., -3.2, WHITE, "Rill Bends");
            c.flourish(364, 436, 174);
            for (i, label) in ["Start", "Cinematics"].into_iter().enumerate() {
                c.button(page.item(i), label, i == panel.focus);
            }
            c.key(98, 835, "Esc", "Quit");
            c.key(292, 835, "Enter", "Select");
        } else {
            c.chip(BACK, "Back", false);
            let (title, y) = match page {
                Page::Films => ("Cinematics", 99),
                Page::Shots(r) => (r.title(), 99),
                Page::Characters => ("Choose a villager", 118),
                _ => ("Paused", 240),
            };
            c.text((800, y), Text, 64., -1.1, WHITE, title);
            c.flourish(800, y + 29, 146);
            if page == Page::Pause {
                for (i, label) in ["Resume", "Change villager", "Photo mode", "Main menu"]
                    .into_iter()
                    .enumerate()
                {
                    c.button(page.item(i), label, panel.focus == i);
                }
            } else {
                for i in page.visible(panel.focus) {
                    c.frame(page.item(i), self.still(page, i), panel.focus == i, page, i);
                }
            }
            if page == Page::Films {
                c.key(417, 847, "Arrows", "Browse");
                c.key(646, 847, "Enter", "Play film");
                c.key(886, 847, "Tab", "Shots");
                c.key(1090, 847, "Esc", "Back");
            } else {
                let shots = matches!(page, Page::Shots(_));
                let y = if shots { 847 } else { 813 };
                c.key(520, y, "Arrows", "Browse");
                c.key(
                    770,
                    y,
                    "Enter",
                    match page {
                        Page::Characters => "Start",
                        Page::Shots(_) => "Play shot",
                        _ => "Select",
                    },
                );
                c.key(1030, y, "Esc", "Back");
                if page.len() > PER_PAGE {
                    let pages = page.len().div_ceil(PER_PAGE);
                    c.small_button(PREV, "<  Previous");
                    c.small_button(NEXT, "Next  >");
                    c.text(
                        (1230, 854),
                        Label,
                        22.,
                        1.,
                        GOLD,
                        &format!("{} / {pages}", panel.focus / PER_PAGE + 1),
                    );
                }
            }
        }
        c.chip(
            SOUND,
            if panel.mute { "Sound off" } else { "Sound on" },
            true,
        );
        c.pixels
    }
}
impl Canvas<'_> {
    fn diamond(&mut self, x: i32, y: i32, r: i32, c: Color) {
        self.poly(&[(x - r, y), (x, y - r), (x + r, y), (x, y + r)], c);
    }
    fn flourish(&mut self, x: i32, y: i32, r: i32) {
        self.diamond(x, y, 7, GOLD);
        for s in [-1, 1] {
            self.diamond(x + 16 * s, y, 3, GOLD);
            self.rect(
                Rect(if s < 0 { x - r } else { x + 26 }, y, r - 26, 1),
                GOLD,
                185,
            );
        }
    }
    fn brand(&mut self, x: i32, y: i32) {
        // Forked tail and swept primary feathers.
        let points = [
            (-56, -29),
            (-23, -19),
            (1, -1),
            (19, -25),
            (53, -36),
            (39, -25),
            (23, -10),
            (18, -2),
            (28, 0),
            (21, 4),
            (12, 7),
            (0, 16),
            (-13, 17),
            (-40, 33),
            (-28, 16),
            (-58, 19),
            (-20, 5),
            (-34, -12),
        ];
        self.poly(&points.map(|(u, v)| (x + u, y + v)), GOLD);
        for s in [-1, 1] {
            self.rect(
                Rect(if s < 0 { x - 158 } else { x + 76 }, y - 1, 82, 1),
                GOLD,
                196,
            );
            self.diamond(x + s * 166, y, 4, GOLD);
        }
    }
    fn button(&mut self, r: Rect, title: &str, selected: bool) {
        let Rect(x, y, w, h) = r;
        let fg = if selected { INK } else { PALE };
        let layer = |c: &mut Self, p: Rect, color| {
            let Rect(x, y, w, h) = p;
            c.poly(
                &[
                    (x + 16, y),
                    (x + w - 16, y),
                    (x + w, y + 16),
                    (x + w, y + h - 16),
                    (x + w - 16, y + h),
                    (x + 16, y + h),
                    (x, y + h - 16),
                    (x, y + 16),
                ],
                color,
            )
        };
        layer(self, r, if selected { PALE } else { 0xbc9c65 });
        layer(self, r.inset(2), if selected { GOLD } else { INK });
        if selected {
            layer(self, r.inset(6), 0xc28d47);
            layer(self, r.inset(7), GOLD);
            self.diamond(x + 36, y + h / 2, 7, INK);
            self.diamond(x + w - 36, y + h / 2, 7, INK);
        }
        self.text((x + w / 2, y + h / 2 + 12), Text, 36., 0., fg, title);
    }
    fn key(&mut self, x: i32, y: i32, key: &str, action: &str) {
        let w = 24 + key.len() as i32 * 12;
        self.rect(Rect(x - w / 2, y - 19, w, 38), INK, 226);
        self.rim(Rect(x - w / 2, y - 19, w, 38), 1, GOLD, 199);
        self.text((x, y + 7), Label, 20., 0.4, GOLD, key);
        self.text(
            (x + w / 2 + 17 + action.len() as i32 * 5, y + 7),
            Label,
            21.,
            0.,
            WHITE,
            action,
        );
    }
    fn chip(&mut self, r: Rect, label: &str, sound: bool) {
        let Rect(x, y, w, h) = r;
        self.rect(r, INK, 210);
        self.rim(r, 1, GOLD, 130);
        let p = x + 30;
        let k = y + h / 2;
        if sound {
            self.poly(
                &[
                    (p - 10, k - 4),
                    (p - 4, k - 4),
                    (p + 4, k - 11),
                    (p + 4, k + 11),
                    (p - 4, k + 4),
                    (p - 10, k + 4),
                ],
                GOLD,
            );
            if label == "Sound on" {
                for i in -7..=7 {
                    self.disc(p + 14 - i * i / 12, k + i, 1, GOLD, 255);
                }
            } else {
                for s in [-1, 1] {
                    self.line((p + 9, k - 4 * s), (p + 17, k + 4 * s), 1, GOLD);
                }
            }
        } else {
            for s in [-1, 1] {
                self.line((p - 6, k), (p + 3, k + 9 * s), 1, GOLD);
            }
            self.line((p - 6, k), (p + 14, k), 1, GOLD);
        }
        self.text((x + w / 2 + 14, k + 7), Label, 21., 0.45, WHITE, label);
    }
    fn small_button(&mut self, r: Rect, label: &str) {
        self.rect(r, INK, 238);
        self.rim(r, 2, GOLD, 190);
        self.text(
            (r.0 + r.2 / 2, r.1 + r.3 / 2 + 7),
            Label,
            21.,
            0.35,
            PALE,
            label,
        );
    }
    fn frame(&mut self, r: Rect, img: &RgbaImage, on: bool, page: Page, i: usize) {
        let Rect(x, y, w, h) = r;
        let brass = if on { GOLD } else { 0xab997b };
        for d in 1..=11 {
            self.rim(
                r.inset(-d),
                1,
                if on { 0xf6be63 } else { DARK },
                (12 - d) as u8 * if on { 9 } else { 8 },
            );
        }
        self.rect(r, FILM, 255);
        self.rim(r, if on { 4 } else { 1 }, brass, 255);
        if page == Page::Characters {
            self.photo(Rect(x + 28, y + 15, w - 56, 399), img);
            for pos in [x + 10, x + w - 20] {
                for row in 0..17 {
                    self.rect(
                        Rect(pos, y + 18 + row * 24, 10, 14),
                        brass,
                        if on { 192 } else { 107 },
                    );
                }
            }
            self.flourish(x + w / 2, y + 446, 115);
            self.text(
                (x + w / 2, y + 505),
                Text,
                38.,
                -0.55,
                if on { GOLD } else { WHITE },
                ROLES[i].title(),
            );
        } else {
            let (category, title, time) = if let Page::Shots(reel) = page {
                let at = reel.cuts()[i];
                (
                    format!("SHOT {:02}  /  {:02}", i + 1, page.len()),
                    reel.shot_names()[i],
                    format!("{at:05.2}s"),
                )
            } else {
                let reel = REELS[i];
                (
                    reel.series().to_uppercase(),
                    reel.title(),
                    format!("0:{:02}", reel.duration()),
                )
            };
            let picture = Rect(x + 10, y + 23, w - 20, 201);
            self.photo(picture, img);
            for row in [y + 9, y + 231] {
                for j in 0..18 {
                    self.rect(
                        Rect(x + 12 + 24 * j, row, 12, 8),
                        brass,
                        if on { 190 } else { 116 },
                    );
                }
            }
            let center = x + w / 2;
            if page == Page::Films {
                self.small_button(shots_button(r), "Shots  >");
            }
            self.rect(Rect(x + w - 117, y + 183, 98, 32), DARK, 220);
            self.text((x + w - 68, y + 206), Label, 19., 0.9, WHITE, &time);
            self.text((center, y + 260), Label, 14., 2.6, brass, &category);
            self.text(
                (center, y + 290),
                Text,
                28.,
                -0.32,
                if on { GOLD } else { WHITE },
                title,
            );
            if on {
                let cy = y + 122;
                self.disc(center, cy, 31, DARK, 211);
                self.disc(center, cy, 28, GOLD, 255);
                self.poly(
                    &[
                        (center - 7, cy - 13),
                        (center + 14, cy),
                        (center - 7, cy + 13),
                    ],
                    INK,
                );
            }
        }
        if on {
            self.diamond(x + w / 2, y + h - 1, 8, GOLD);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn hit_regions_track_the_ink_when_resized() {
        for size in [
            vec2(640., 360.),
            vec2(1440., 900.),
            vec2(2560., 1080.),
            vec2(800., 900.),
        ] {
            let to_window = |p: Vec2| {
                size * 0.5
                    + (p - vec2(W as f32, H as f32) * 0.5)
                        * (size.x / W as f32).min(size.y / H as f32)
            };
            for page in [
                Page::Title,
                Page::Characters,
                Page::Films,
                Page::Pause,
                Page::Shots(Reel::Morning),
            ] {
                for i in 0..page.len() {
                    let Rect(x, y, w, h) = page.item(i);
                    let point = to_window(vec2((x + w / 2) as f32, (y + h / 2) as f32));
                    assert_eq!(page.hit(point, size, i), Some(Target::Select(i)));
                }
                assert_eq!(
                    page.hit(to_window(vec2(1440., 64.)), size, 0),
                    Some(Target::Sound)
                );
                assert_eq!(page.hit(Vec2::ZERO, size, 0), None);
                assert_eq!(page.navigate(0, -1, 0), page.len() - 1);
                assert_eq!(page.navigate(page.len() - 1, 1, 0), 0);
            }
        }
        assert_eq!(Page::Films.navigate(1, 0, 1), 4);
        assert_eq!(Page::Films.navigate(4, 0, 1), 1);
    }
}
