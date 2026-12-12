//! Small pixel compositor. Store each layer in the same encoding as the GPU
//! texture, with RGB premultiplied in linear light before encoding to sRGB.
use super::{HEIGHT, WIDTH};

#[derive(Clone, Copy)]
pub(super) struct Ink(pub [u8; 4]);

pub(super) const fn rgb(hex: u32) -> Ink {
    Ink([(hex >> 16) as u8, (hex >> 8) as u8, hex as u8, 255])
}

impl Ink {
    pub const fn alpha(mut self, alpha: u8) -> Self {
        self.0[3] = alpha;
        self
    }
}

#[derive(Clone, Copy)]
pub(super) struct Rect {
    pub x: i32,
    pub y: i32,
    pub w: i32,
    pub h: i32,
}

impl Rect {
    pub const fn new(x: i32, y: i32, w: i32, h: i32) -> Self {
        Self { x, y, w, h }
    }

    pub const fn centered(w: i32, h: i32) -> Self {
        Self::new((WIDTH as i32 - w) / 2, (HEIGHT as i32 - h) / 2, w, h)
    }

    pub const fn inset(self, n: i32) -> Self {
        Self::new(self.x + n, self.y + n, self.w - 2 * n, self.h - 2 * n)
    }

    pub fn contains(self, cursor: [f32; 2]) -> bool {
        let [x, y] = cursor;
        (self.x as f32..(self.x + self.w) as f32).contains(&x)
            && (self.y as f32..(self.y + self.h) as f32).contains(&y)
    }
}

pub(super) struct Surface {
    pub korean: bool,
    pixels: Vec<[u8; 4]>,
    linear: [u32; 256],
    encoded: [u8; 4096],
}

impl Surface {
    pub fn new() -> Self {
        let linear = std::array::from_fn(|i| {
            let v = i as f32 / 255.;
            let lum = if v <= 0.04045 {
                v / 12.92
            } else {
                ((v + 0.055) / 1.055).powf(2.4)
            };
            (lum * 4095.).round() as u32
        });
        let encoded = std::array::from_fn(|i| {
            let lum = i as f32 / 4095.;
            let v = if lum <= 0.0031308 {
                lum * 12.92
            } else {
                1.055 * lum.powf(1. / 2.4) - 0.055
            };
            (v * 255.).round() as u8
        });
        Self {
            korean: false,
            pixels: vec![[0; 4]; (WIDTH * HEIGHT) as usize],
            linear,
            encoded,
        }
    }

    pub fn bytes(&self) -> &[u8] {
        self.pixels.as_flattened()
    }

    pub fn clear(&mut self, color: Ink) {
        let mut premul = [0; 4];
        self.over(&mut premul, color);
        self.pixels.fill(premul);
    }

    fn over(&self, dst: &mut [u8; 4], src: Ink) {
        let a = u32::from(src.0[3]);
        if a == 255 {
            *dst = src.0;
            return;
        }
        for (channel, &value) in dst.iter_mut().zip(src.0.iter()).take(3) {
            let lum = self.linear[value as usize] * a + self.linear[*channel as usize] * (255 - a);
            *channel = self.encoded[((lum + 127) / 255) as usize];
        }
        dst[3] = (a + (u32::from(dst[3]) * (255 - a) + 127) / 255) as u8;
    }

    pub fn dot(&mut self, x: i32, y: i32, color: Ink) {
        if x < 0 || y < 0 || x >= WIDTH as i32 || y >= HEIGHT as i32 {
            return;
        }
        let i = y as usize * WIDTH as usize + x as usize;
        let mut dst = self.pixels[i];
        self.over(&mut dst, color);
        self.pixels[i] = dst;
    }

    pub fn fill(&mut self, r: Rect, color: Ink) {
        if color.0[3] == 255 {
            let left = r.x.max(0);
            let right = (r.x + r.w).min(WIDTH as i32);
            if left < right {
                for y in r.y.max(0)..(r.y + r.h).min(HEIGHT as i32) {
                    let start = y as usize * WIDTH as usize;
                    self.pixels[start + left as usize..start + right as usize].fill(color.0);
                }
            }
            return;
        }
        for y in r.y..r.y + r.h {
            for x in r.x..r.x + r.w {
                self.dot(x, y, color);
            }
        }
    }

    pub fn copy_opaque(&mut self, r: Rect, rgba: &[[u8; 4]]) {
        debug_assert!(
            r.x >= 0 && r.y >= 0 && r.x + r.w <= WIDTH as i32 && r.y + r.h <= HEIGHT as i32
        );
        debug_assert_eq!(rgba.len(), (r.w * r.h) as usize);
        for (dy, row) in rgba.chunks_exact(r.w as usize).enumerate() {
            let i = (r.y as usize + dy) * WIDTH as usize + r.x as usize;
            self.pixels[i..i + r.w as usize].copy_from_slice(row);
        }
    }

    /// Clipped corners are kept on the pixel grid even at the smallest scale.
    pub fn panel(&mut self, r: Rect, cut: i32, color: Ink) {
        for v in 0..r.h {
            let edge = (cut - v.min(r.h - 1 - v)).max(0);
            self.fill(Rect::new(r.x + edge, r.y + v, r.w - 2 * edge, 1), color);
        }
    }
}
