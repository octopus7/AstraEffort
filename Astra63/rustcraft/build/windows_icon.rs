//! Use the window icon's original drawing without linking the game or image
//! libraries into Cargo's build script. Its sole paint type is packed RGB.
use super::{dwords, resource, words};

mod paint {
    pub(super) type Color = u32;
}

#[path = "../src/art/icon.rs"]
mod window;

pub(super) fn embed(resources: &mut Vec<u8>) {
    const SIZES: [usize; 9] = [16, 20, 24, 32, 40, 48, 64, 128, 256];
    let original = window::icon();
    let mut group = Vec::new();
    words(&mut group, &[0, 1, SIZES.len() as u16]);
    for (index, size) in SIZES.into_iter().enumerate() {
        let id = (index + 1) as u16;
        let bitmap = dib(&original, size);
        resource(resources, 3, id, &bitmap); // RT_ICON

        // GRPICONDIRENTRY uses zero to represent 256 pixels.
        group.extend([size as u8, size as u8, 0, 0]);
        words(&mut group, &[1, 32]);
        dwords(&mut group, &[bitmap.len() as u32]);
        words(&mut group, &[id]);
    }
    resource(resources, 14, 1, &group); // RT_GROUP_ICON
}

fn source(size: usize, x: usize, y: usize) -> usize {
    // At 16 px, reserve whole rows for the lantern's beam, balcony and
    // breaking wave. An ordinary reduction drops the spire and glass edges.
    let (x, y) = if size == 16 {
        const X: [usize; 16] = [0, 4, 9, 13, 18, 22, 26, 29, 33, 38, 43, 47, 50, 54, 58, 63];
        const Y: [usize; 16] = [0, 6, 12, 14, 16, 21, 24, 28, 32, 37, 39, 46, 50, 53, 58, 63];
        (X[x], Y[y])
    } else if size < 64 {
        let sample = |n| (n * 63 + (size - 1) / 2) / (size - 1);
        // Snap the little star to a whole pixel on fractional-DPI displays.
        let dx = x.abs_diff(14 * size / 64);
        let dy = y.abs_diff(12 * size / 64);
        if (dx == 0 || dy == 0) && dx + dy <= (size / 24).max(1) {
            (14, 12)
        } else {
            // Preserve the thin tower outlines and brass spire at 125%
            // and 150% scaling, where they fall between sample columns.
            let column = match (size, x) {
                (20, 8) => 27,
                (20, 9) | (24, 11) => 29,
                (20, 12) => 38,
                (20, 14) => 47,
                (20, 15) => 49,
                _ => sample(x),
            };
            (column, sample(y))
        }
    } else {
        (x * 64 / size, y * 64 / size)
    };
    (y * 64 + x) * 4
}

fn dib(original: &[u8], size: usize) -> Vec<u8> {
    // Uncompressed BITMAPINFOHEADER. Height covers both the bottom-up
    // BGRA plane and a 1-bit AND mask with each row padded to 32 bits.
    let mut bytes = Vec::new();
    dwords(&mut bytes, &[40, size as u32, (size * 2) as u32]);
    words(&mut bytes, &[1, 32]);
    dwords(&mut bytes, &[0; 6]);
    let stride = size.div_ceil(32) * 4;
    let mut mask = vec![0; stride * size];
    for row in 0..size {
        for x in 0..size {
            let i = source(size, x, size - row - 1);
            let [r, g, b, a] = original[i..i + 4].try_into().unwrap();
            bytes.extend([b, g, r, a]);
            if a == 0 {
                mask[row * stride + x / 8] |= 0x80 >> (x % 8);
            }
        }
    }
    bytes.extend(mask);
    bytes
}
