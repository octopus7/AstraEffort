//! Integer paint primitives. Local motifs can straddle the tile boundary.
pub(super) const N: i32 = super::TILE as i32;
pub(super) type Color = u32; // 0xRRGGBB, with zero reserved for transparent ink.

pub(super) fn mix(a: Color, b: Color, percent: i32) -> Color {
    let t = percent.clamp(0, 100);
    let channel = |c: Color, shift: u32| ((c >> shift) & 255) as i32;
    let blend = |s| ((channel(a, s) * (100 - t) + channel(b, s) * t + 50) / 100) as u32;
    (blend(16) << 16) | (blend(8) << 8) | blend(0)
}

/// Bias highlights slightly toward straw, leave a little blue in the shadows.
pub(super) fn tint(rgb: Color, delta: i32) -> Color {
    let add = |shift: u32, amount: i32| {
        let channel = ((rgb >> shift) & 255) as i32;
        (channel + amount).clamp(0, 255) as u32
    };
    (add(16, delta * 11 / 10) << 16) | (add(8, delta) << 8) | add(0, delta * 4 / 5)
}

pub(super) fn hash(x: i32, y: i32, seed: u32) -> i32 {
    let mut h = (x as u32).wrapping_mul(0x9e37_79b1)
        ^ (y as u32).wrapping_mul(0x85eb_ca77)
        ^ seed.wrapping_mul(0xc2b2_ae3d);
    h ^= h >> 16;
    h = h.wrapping_mul(0x7feb_352d);
    h ^= h >> 15;
    h = h.wrapping_mul(0x846c_a68b);
    ((h ^ (h >> 16)) & 0x7fff_ffff) as i32
}

/// Periodic value field in -16..=16. Use pitches dividing N.
pub(super) fn field(x: i32, y: i32, w: i32, h: i32, seed: u32) -> i32 {
    let (x, y) = (x.rem_euclid(N), y.rem_euclid(N));
    let sample = |u, v| hash((x / w + u) % (N / w), (y / h + v) % (N / h), seed) % 33 - 16;
    let row = |v| sample(0, v) * (w - x % w) + sample(1, v) * (x % w);
    (row(0) * (h - y % h) + row(1) * (y % h)) / (w * h)
}

/// Use grouped, stepped patches of color in place of per-pixel brightness noise.
pub(super) fn wash(x: i32, y: i32, seed: u32) -> i32 {
    let v = field(x, y, 8, 8, seed) * 2
        + field(x + 1, y - 1, 4, 2, seed + 1)
        + field(x, y, 1, 1, seed + 2) / 3;
    (v / 8) * 3
}

pub(super) struct Canvas([Color; (N * N) as usize]);

impl Canvas {
    pub fn blank() -> Self {
        Self([0; (N * N) as usize])
    }

    pub fn paint(mut pixel: impl FnMut(i32, i32) -> Color) -> Self {
        let mut out = Self::blank();
        for y in 0..N {
            for x in 0..N {
                out.put(x, y, pixel(x, y));
            }
        }
        out
    }

    pub fn at(&self, x: i32, y: i32) -> Color {
        self.0[(x.rem_euclid(N) + N * y.rem_euclid(N)) as usize]
    }

    pub fn put(&mut self, x: i32, y: i32, c: Color) {
        if (0..N).contains(&x) && (0..N).contains(&y) {
            self.0[(x + N * y) as usize] = c;
        }
    }

    pub fn wrap(&mut self, x: i32, y: i32, c: Color) {
        self.put(x.rem_euclid(N), y.rem_euclid(N), c)
    }

    pub fn line(&mut self, x: i32, y: i32, end_x: i32, end_y: i32, c: Color) {
        let (dx, dy) = (end_x - x, end_y - y);
        let steps = dx.abs().max(dy.abs()).max(1);
        for i in 0..=steps {
            self.put(x + dx * i / steps, y + dy * i / steps, c);
        }
    }

    pub fn rgba(&self) -> Vec<u8> {
        let mut bytes = Vec::with_capacity(self.0.len() * 4);
        for &c in &self.0 {
            bytes.extend_from_slice(&[
                (c >> 16) as u8,
                (c >> 8) as u8,
                c as u8,
                if c == 0 { 0 } else { 255 },
            ]);
        }
        bytes
    }
}
