//! Tideglass' small, proportionally spaced bitmap hand. Each row is a bit mask.
use super::hangul;
use super::paint::{Ink, Rect, Surface};

fn rows(ch: char) -> [u8; 7] {
    match ch {
        'A' => [14, 17, 17, 31, 17, 17, 17],
        'B' => [30, 17, 17, 30, 17, 17, 30],
        'C' => [14, 17, 16, 16, 16, 17, 14],
        'D' => [30, 17, 17, 17, 17, 17, 30],
        'E' => [31, 16, 16, 30, 16, 16, 31],
        'F' => [31, 16, 16, 30, 16, 16, 16],
        'G' => [14, 17, 16, 23, 17, 17, 14],
        'H' => [17, 17, 17, 31, 17, 17, 17],
        'I' => [7, 2, 2, 2, 2, 2, 7],
        'J' => [7, 1, 1, 1, 1, 17, 14],
        'K' => [17, 18, 20, 24, 20, 18, 17],
        'L' => [16, 16, 16, 16, 16, 16, 31],
        'M' => [17, 27, 21, 21, 17, 17, 17],
        'N' => [17, 25, 25, 21, 19, 19, 17],
        'O' => [14, 17, 17, 17, 17, 17, 14],
        'P' => [30, 17, 17, 30, 16, 16, 16],
        'Q' => [14, 17, 17, 17, 21, 18, 13],
        'R' => [30, 17, 17, 30, 20, 18, 17],
        'S' => [15, 16, 16, 14, 1, 1, 30],
        'T' => [31, 4, 4, 4, 4, 4, 4],
        'U' => [17, 17, 17, 17, 17, 17, 14],
        'V' => [17, 17, 17, 17, 17, 10, 4],
        'W' => [17, 17, 17, 21, 21, 21, 10],
        'X' => [17, 17, 10, 4, 10, 17, 17],
        'Y' => [17, 17, 10, 4, 4, 4, 4],
        'Z' => [31, 1, 2, 4, 8, 16, 31],
        'a' => [0, 0, 14, 1, 15, 17, 15],
        'b' => [16, 16, 30, 17, 17, 17, 30],
        'c' => [0, 0, 7, 8, 8, 8, 7],
        'd' => [1, 1, 15, 17, 17, 17, 15],
        'e' => [0, 0, 14, 17, 31, 16, 14],
        'f' => [3, 4, 15, 4, 4, 4, 4],
        'g' => [0, 15, 17, 17, 15, 1, 14],
        'h' => [16, 16, 30, 17, 17, 17, 17],
        'i' => [2, 0, 6, 2, 2, 2, 7],
        'j' => [1, 0, 3, 1, 1, 1, 6],
        'k' => [8, 8, 9, 10, 12, 10, 9],
        'l' => [6, 2, 2, 2, 2, 2, 3],
        'm' => [0, 0, 62, 73, 73, 73, 73],
        'n' => [0, 0, 30, 17, 17, 17, 17],
        'o' => [0, 0, 14, 17, 17, 17, 14],
        'p' => [0, 30, 17, 17, 30, 16, 16],
        'q' => [0, 15, 17, 17, 15, 1, 1],
        'r' => [0, 0, 11, 12, 8, 8, 8],
        's' => [0, 0, 15, 16, 14, 1, 30],
        't' => [4, 4, 15, 4, 4, 4, 3],
        'u' => [0, 0, 17, 17, 17, 17, 15],
        'v' => [0, 0, 17, 17, 17, 10, 4],
        'w' => [0, 0, 17, 17, 21, 21, 10],
        'x' => [0, 0, 17, 10, 4, 10, 17],
        'y' => [0, 17, 17, 17, 15, 1, 14],
        'z' => [0, 0, 31, 2, 4, 8, 31],
        '0' => [14, 17, 17, 17, 17, 17, 14],
        '1' => [4, 12, 4, 4, 4, 4, 14],
        '2' => [14, 17, 1, 2, 4, 8, 31],
        '3' => [30, 1, 1, 14, 1, 1, 30],
        '4' => [2, 6, 10, 18, 31, 2, 2],
        '5' => [31, 16, 16, 30, 1, 1, 30],
        '6' => [14, 16, 16, 30, 17, 17, 14],
        '7' => [31, 1, 2, 4, 4, 8, 8],
        '8' => [14, 17, 17, 14, 17, 17, 14],
        '9' => [14, 17, 17, 15, 1, 1, 14],
        '-' => [0, 0, 0, 15, 0, 0, 0],
        '+' => [0, 0, 4, 14, 4, 0, 0],
        ':' => [0, 3, 3, 0, 3, 3, 0],
        '.' => [0, 0, 0, 0, 0, 3, 3],
        ',' => [0, 0, 0, 0, 3, 1, 2],
        '!' => [1, 1, 1, 1, 1, 0, 1],
        '/' => [1, 1, 2, 2, 4, 4, 8],
        '\\' => [8, 8, 4, 4, 2, 2, 1],
        '|' => [1; 7],
        '_' => [0, 0, 0, 0, 0, 0, 31],
        '&' => [12, 18, 20, 8, 21, 18, 13],
        '(' => [1, 2, 4, 4, 4, 2, 1],
        ')' => [4, 2, 1, 1, 1, 2, 4],
        '[' => [7, 4, 4, 4, 4, 4, 7],
        ']' => [7, 1, 1, 1, 1, 1, 7],
        '\'' => [1, 1, 1, 0, 0, 0, 0],
        '%' => [25, 25, 2, 4, 8, 19, 19],
        '°' => [6, 9, 9, 6, 0, 0, 0],
        '#' => [10, 31, 10, 10, 10, 31, 10],
        '=' => [0, 0, 15, 0, 15, 0, 0],
        '<' => [0, 1, 2, 4, 2, 1, 0],
        '>' => [0, 4, 2, 1, 2, 4, 0],
        ' ' => [0; 7],
        _ => [14, 17, 1, 2, 4, 0, 4],
    }
}

fn width(ch: char) -> i32 {
    if hangul::syllable(ch) {
        hangul::ADVANCE - 1
    } else if ch.is_ascii_digit() {
        5
    } else {
        let mask = rows(ch).into_iter().fold(0u8, |a, b| a | b);
        if mask == 0 {
            3
        } else {
            8 - mask.leading_zeros() as i32
        }
    }
}

pub(super) fn measure(text: &str) -> i32 {
    (text.chars().map(|ch| width(ch) + 1).sum::<i32>() - 1).max(0)
}

/// Short journal notes and notices have room for two lines. Prefer similar
/// measured widths so a single word doesn't end up stranded on its own.
pub(super) fn balanced_lines(text: &str, max_width: i32) -> (&str, &str) {
    if measure(text) <= max_width {
        return (text, "");
    }
    text.match_indices(' ')
        .map(|(index, _)| (&text[..index], &text[index + 1..]))
        .min_by_key(|(a, b)| measure(a).abs_diff(measure(b)))
        .unwrap_or((text, ""))
}

impl Surface {
    pub fn text(&mut self, x: i32, y: i32, text: &str, ink: Ink) {
        self.text_scaled(x, y, text, 1, ink);
    }

    pub fn text_center(&mut self, cx: i32, y: i32, text: &str, ink: Ink) {
        self.text(cx - measure(text) / 2, y, text, ink);
    }

    pub fn text_scaled(&mut self, mut x: i32, y: i32, text: &str, size: i32, ink: Ink) {
        for ch in text.chars() {
            let w = width(ch);
            if hangul::syllable(ch) {
                for (j, row) in hangul::draw(ch).into_iter().enumerate() {
                    for i in 0..w {
                        if row & (1 << i) != 0 {
                            self.fill(
                                Rect::new(x + i * size, y + (j as i32 - 2) * size, size, size),
                                ink,
                            );
                        }
                    }
                }
                x += hangul::ADVANCE * size;
                continue;
            }
            let nudge = i32::from(matches!(ch, 'g' | 'j' | 'p' | 'q' | 'y'));
            for (j, row) in rows(ch).into_iter().enumerate() {
                for i in 0..w {
                    if row & (1 << (w - 1 - i)) != 0 {
                        self.fill(
                            Rect::new(x + i * size, y + (j as i32 + nudge) * size, size, size),
                            ink,
                        );
                    }
                }
            }
            x += (w + 1) * size;
        }
    }
}
