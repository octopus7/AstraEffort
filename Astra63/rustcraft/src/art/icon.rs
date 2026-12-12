//! The window emblem is drawn at its native 64 px. Use straight alpha for
//! the platform icon API, independently of the premultiplied game overlay.
use super::paint::Color;

pub fn icon() -> Vec<u8> {
    let mut out = vec![0; 64 * 64 * 4];
    for y in 0..64 {
        for x in 0..64 {
            let edge = x.min(63 - x).min(y).min(63 - y);
            let corner = x.min(63 - x) + y.min(63 - y);
            if corner < 9 {
                continue;
            }
            let rgb = if edge < 2 || corner < 12 {
                0x102737
            } else {
                seascape(x, y)
            };
            let i = (y * 64 + x) as usize * 4;
            out[i..i + 4].copy_from_slice(&[(rgb >> 16) as u8, (rgb >> 8) as u8, rgb as u8, 255]);
        }
    }
    out
}

fn seascape(x: i32, y: i32) -> Color {
    let u = x - 38;
    let wave = [1, 1, 2, 2, 1, 0, -1, -1, 0, 0, 1, 2, 2, 1, 0, 0][x as usize / 4];
    if y >= 49 + wave {
        return match y - wave {
            49..=51 => 0xb2f4ce,
            52..=55 => 0x35b6ad,
            56..=58 => 0x217e8c,
            _ => 0x14465f,
        };
    }
    // Roof, glazed lantern room and gallery.
    let navy = 0x123145;
    if u.abs() <= 1 && (4..=9).contains(&y) {
        return 0xffc965;
    }
    if (8..=14).contains(&y) && u.abs() <= (y - 7) * 2 {
        return if u >= 3 {
            0x8f3741
        } else if u == 2 {
            0xff9c53
        } else {
            0xf05e3f
        };
    }
    if (15..=17).contains(&y) && u.abs() <= 14 {
        return navy;
    }
    if (18..=25).contains(&y) && u.abs() <= 10 {
        return match u.abs() {
            8.. => navy,
            4..=7 => 0xffae39,
            _ => 0xfff8b0,
        };
    }
    if (26..=29).contains(&y) && u.abs() <= 14 {
        return if y == 26 { 0x275869 } else { navy };
    }
    let w = 9 + (y - 30) / 5;
    if y >= 30 && u.abs() <= w {
        if u.abs() > w - 2 {
            return navy;
        }
        return match ((36..=42).contains(&y), u >= 3) {
            (true, true) => 0xb63c39,
            (true, false) => 0xff6142,
            (false, true) => 0xa9bcc0,
            (false, false) => 0xfff1cb,
        };
    }
    if y >= 45 + (u.abs() / 12) {
        return navy;
    }
    if (x - 17).pow(2) + (y - 39).pow(2) <= 13 * 13 {
        return if y < 39 { 0xffdf77 } else { 0xffac4b };
    }
    let from_glass = (u.abs() - 9).max(0);
    if (y - 21).abs() <= 1 + from_glass / 7 && from_glass < 22 {
        return if from_glass < 13 { 0xffce69 } else { 0xf4ac61 };
    }
    if (y == 12 && (12..=16).contains(&x)) || (x == 14 && (9..=15).contains(&y)) {
        return 0xffeab8;
    }
    match y {
        ..=9 => 0x185063,
        10..=20 => 0x267583,
        21..=32 => 0x3c9693,
        _ => 0x6cb5a5,
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn rgba_window_icon() {
        let bytes = super::icon();
        assert_eq!(bytes.len(), 64 * 64 * 4);
        assert_eq!(bytes[3], 0);
        assert_eq!(bytes[(32 * 64 + 32) * 4 + 3], 255);
    }
}
