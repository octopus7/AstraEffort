//! A small retained overlay. Coordinates are the 1600 x 900 title-safe design area.
//! Colors are composited premultiplied, in the same display space as the scene.
use fontdue::{Font, FontSettings};
use image::RgbaImage;
use std::path::PathBuf;

pub const W: usize = 1600;
pub const H: usize = 900;
pub type Color = u32;
#[derive(Clone, Copy)]
pub struct Rect(pub i32, pub i32, pub i32, pub i32);
impl Rect {
    pub fn inset(self, d: i32) -> Self {
        let Rect(x, y, w, h) = self;
        Rect(x + d, y + d, w - d * 2, h - d * 2)
    }
    pub fn contains(self, x: i32, y: i32) -> bool {
        x >= self.0 && x < self.0 + self.2 && y >= self.1 && y < self.1 + self.3
    }
}
pub enum Face {
    Title,
    Italic,
    Text,
    Label,
}
pub struct Type([Font; 4]);
impl Type {
    pub fn load() -> Self {
        let dir = PathBuf::from(std::env::var_os("WINDIR").unwrap_or_else(|| "C:/Windows".into()))
            .join("Fonts");
        let font = |name: &str, fallback: &str| {
            [
                dir.join(name),
                dir.join(fallback),
                dir.join("arial.ttf"),
                PathBuf::from("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
            ]
            .into_iter()
            .find_map(|p| Font::from_bytes(std::fs::read(p).ok()?, FontSettings::default()).ok())
            .expect("Install the standard Windows fonts")
        };
        Self([
            font("georgiab.ttf", "cambriab.ttf"),
            font("georgiai.ttf", "cambriai.ttf"),
            font("georgia.ttf", "times.ttf"),
            font("seguisb.ttf", "segoeuib.ttf"),
        ])
    }
}
pub struct Canvas<'a> {
    pub pixels: Vec<u8>,
    pub fonts: &'a Type,
}
impl<'a> Canvas<'a> {
    pub fn new(fonts: &'a Type) -> Self {
        Self {
            pixels: vec![0; W * H * 4],
            fonts,
        }
    }
    pub fn pixel(&mut self, x: i32, y: i32, c: Color, a: u8) {
        if x < 0 || y < 0 || x >= W as i32 || y >= H as i32 || a == 0 {
            return;
        }
        let i = (x as usize + y as usize * W) * 4;
        let src = c.to_be_bytes();
        let a = u32::from(a);
        for j in 0..3 {
            self.pixels[i + j] =
                ((u32::from(src[j + 1]) * a + u32::from(self.pixels[i + j]) * (255 - a) + 127)
                    / 255) as u8;
        }
        self.pixels[i + 3] = (a + (u32::from(self.pixels[i + 3]) * (255 - a) + 127) / 255) as u8;
    }
    pub fn rect(&mut self, r: Rect, c: Color, a: u8) {
        let Rect(x, y, w, h) = r;
        for j in y..y + h {
            for i in x..x + w {
                self.pixel(i, j, c, a);
            }
        }
    }
    pub fn rim(&mut self, r: Rect, d: i32, c: Color, a: u8) {
        let Rect(x, y, w, h) = r;
        for side in [
            Rect(x, y, w, d),
            Rect(x, y + h - d, w, d),
            Rect(x, y + d, d, h - 2 * d),
            Rect(x + w - d, y + d, d, h - 2 * d),
        ] {
            self.rect(side, c, a);
        }
    }
    pub fn disc(&mut self, x: i32, y: i32, r: i32, c: Color, a: u8) {
        for j in -r..=r {
            for i in -r..=r {
                let w = (r as f32 + 0.5 - ((i * i + j * j) as f32).sqrt()).clamp(0., 1.);
                self.pixel(x + i, y + j, c, (a as f32 * w) as u8);
            }
        }
    }
    pub fn line(&mut self, a: (i32, i32), b: (i32, i32), r: i32, color: Color) {
        let (x, y) = (b.0 - a.0, b.1 - a.1);
        let n = x.abs().max(y.abs()).max(1);
        for i in 0..=n {
            self.disc(a.0 + x * i / n, a.1 + y * i / n, r, color, 255);
        }
    }
    pub fn poly(&mut self, points: &[(i32, i32)], color: Color) {
        let mut xs = Vec::with_capacity(points.len());
        let min = points.iter().map(|p| p.1).min().unwrap();
        let max = points.iter().map(|p| p.1).max().unwrap();
        for y in min..max {
            xs.clear();
            for (&(x0, y0), &(x1, y1)) in points.iter().zip(points.iter().cycle().skip(1)) {
                if (y0 <= y) != (y1 <= y) {
                    xs.push(x0 + (y - y0) * (x1 - x0) / (y1 - y0));
                }
            }
            xs.sort_unstable();
            for pair in xs.as_chunks::<2>().0 {
                self.rect(Rect(pair[0], y, pair[1] - pair[0], 1), color, 255);
            }
        }
    }
    pub fn photo(&mut self, frame: Rect, img: &RgbaImage) {
        let Rect(x, y, w, h) = frame;
        let sw = img.width() as f32;
        let sh = img.height() as f32;
        let scale = (sw / w as f32).min(sh / h as f32);
        let crop = image::imageops::crop_imm(
            img,
            ((sw - w as f32 * scale) * 0.5).floor() as u32,
            ((sh - h as f32 * scale) * 0.5).floor() as u32,
            (w as f32 * scale).round() as u32,
            (h as f32 * scale).round() as u32,
        );
        let out = image::imageops::resize(&*crop, w as u32, h as u32, image::imageops::Triangle);
        for (j, row) in out.as_raw().chunks_exact(w as usize * 4).enumerate() {
            let first = ((y as usize + j) * W + x as usize) * 4;
            self.pixels[first..first + row.len()].copy_from_slice(row);
        }
    }
    // Text positions refer to the baseline. The face and tracking are chosen per line.
    pub fn text(&mut self, at: (i32, i32), face: Face, px: f32, tracking: f32, c: Color, s: &str) {
        let f = &self.fonts.0[face as usize];
        let width = s
            .chars()
            .map(|ch| f.metrics(ch, px).advance_width + tracking)
            .sum::<f32>()
            - tracking;
        let mut x = at.0 as f32 - width * 0.5;
        for ch in s.chars() {
            let (m, raster) = f.rasterize(ch, px);
            let left = x.round() as i32 + m.xmin;
            let top = at.1 - m.ymin - m.height as i32;
            for (i, a) in raster.into_iter().enumerate() {
                self.pixel(
                    left + (i % m.width) as i32,
                    top + (i / m.width) as i32,
                    c,
                    a,
                );
            }
            x += m.advance_width + tracking;
        }
    }
}
