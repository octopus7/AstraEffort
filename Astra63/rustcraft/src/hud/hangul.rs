//! Original pixel Hangul. Fit the initial consonant to its vowel and adjust
//! the lower register for a final consonant or cluster. Syllables share the
//! same stroke primitives, so items and notices never need a font file.
pub(super) const ADVANCE: i32 = 13;

// The final consonants in Unicode syllable order, indexed into the initial
// shapes. A compound coda has two shapes separated by a one-pixel gutter.
// A trailing ㄱ in ㄺ needs a separate tag since zero means no second shape.
const FINAL_G: usize = 19;
const FINAL: &[(usize, usize)] = &[
    (0, 0),
    (0, 0),
    (1, 0),
    (0, 9),
    (2, 0),
    (2, 12),
    (2, 18),
    (3, 0),
    (5, 0),
    (5, FINAL_G),
    (5, 6),
    (5, 7),
    (5, 9),
    (5, 16),
    (5, 17),
    (5, 18),
    (6, 0),
    (7, 0),
    (7, 9),
    (9, 0),
    (10, 0),
    (11, 0),
    (12, 0),
    (14, 0),
    (15, 0),
    (16, 0),
    (17, 0),
    (18, 0),
];

pub(super) fn syllable(ch: char) -> bool {
    ('가'..='힣').contains(&ch)
}

#[derive(Default)]
struct Glyph([u16; 16]);

impl Glyph {
    fn dot(&mut self, x: i32, y: i32) {
        self.0[y as usize] |= 1 << x;
    }

    fn bar(&mut self, x: i32, y: i32, width: i32) {
        for u in x..x + width {
            self.dot(u, y);
        }
    }

    fn stem(&mut self, x: i32, y: i32, height: i32) {
        for v in y..y + height {
            self.dot(x, v);
        }
    }

    fn ring(&mut self, x: i32, y: i32, w: i32, h: i32) {
        let cut = if w >= 6 && h >= 6 { 2 } else { 1 };
        for i in 0..cut {
            let margin = cut - i;
            if i == 0 {
                self.bar(x + margin, y, w - margin * 2);
                self.bar(x + margin, y + h - 1, w - margin * 2);
            } else {
                for u in [x + margin, x + w - 1 - margin] {
                    self.dot(u, y + i);
                    self.dot(u, y + h - 1 - i);
                }
            }
        }
        for u in [x, x + w - 1] {
            self.stem(u, y + cut, h - cut * 2);
        }
    }

    fn fork(&mut self, x: i32, y: i32, w: i32, h: i32) {
        let top = h / 3;
        self.stem(x + w / 2, y, top);
        let steps = h - top;
        let mut previous = 0;
        for i in 1..=steps {
            let offset = (i * (w / 2) + steps / 2) / steps;
            for d in offset.min(previous + 1)..=offset {
                self.dot(x + w / 2 - d, y + top + i - 1);
                self.dot(x + w / 2 + d, y + top + i - 1);
            }
            previous = offset;
        }
    }

    fn consonant(&mut self, shape: usize, x: i32, y: i32, w: i32, h: i32) {
        let right = x + w - 1;
        let bottom = y + h - 1;
        let middle = y + (h - 1) / 2;
        match shape {
            0 | 15 => {
                // ㄱ ㅋ
                self.bar(x, y, w);
                self.stem(right, y, h);
                if shape == 15 {
                    self.bar(x, middle, w);
                }
            }
            2 | 3 | 16 => {
                // ㄴ ㄷ ㅌ
                self.stem(x, y, h);
                self.bar(x, bottom, w);
                if shape != 2 {
                    self.bar(x, y, w);
                }
                if shape == 16 {
                    self.bar(x, middle, w);
                }
            }
            5 => {
                // ㄹ
                for row in [y, middle, bottom] {
                    self.bar(x, row, w);
                }
                self.stem(right, y, middle - y);
                self.stem(x, middle, bottom - middle);
            }
            6 | 7 => {
                // ㅁ ㅂ
                self.stem(x, y, h);
                self.stem(right, y, h);
                self.bar(x, if shape == 6 { y } else { middle }, w);
                self.bar(x, bottom, w);
            }
            9 => self.fork(x, y, w, h),
            11 => self.ring(x, y, w, h),
            12 | 14 => {
                // ㅈ ㅊ
                let top = if shape == 14 {
                    self.bar(x + w / 2 - 1, y, 3);
                    if h >= 6 { 2 } else { 1 }
                } else {
                    0
                };
                self.bar(x, y + top, w);
                self.fork(x, y + top + 1, w, h - top - 1);
            }
            17 => {
                // ㅍ
                self.bar(x, y, w);
                self.bar(x, bottom, w);
                self.stem(x + 1, y, h);
                self.stem(right - 1, y, h);
            }
            18 => {
                // ㅎ
                // On very dense forms such as 휠 the crossbar doubles as
                // the upper stroke of the ring.
                let top = if h >= 7 || h == 5 { 2 } else { 1 };
                self.bar(x + w / 2 - 1, y, 3);
                self.bar(x, y + top, w);
                let offset = (top + 2).min(h - 3);
                let inset = i32::from(w > 5);
                self.ring(x + inset, y + offset, w - 2 * inset, h - offset);
            }
            // Doubled initial ㄲ ㄸ ㅃ ㅆ ㅉ
            1 | 4 | 8 | 10 | 13 => {
                let left = (w - 1) / 2;
                self.consonant(shape - 1, x, y, left, h);
                self.consonant(shape - 1, x + left + 1, y, w - left - 1, h);
            }
            _ => unreachable!(),
        }
    }

    fn upright(&mut self, vowel: usize, h: i32) {
        let pair = matches!(vowel, 1 | 3 | 5 | 7);
        let x = if pair { 8 } else { 9 };
        self.stem(x, 0, h);
        if pair {
            self.stem(11, 0, h);
        }
        if vowel == 20 {
            return;
        }
        let y = (h - 1) / 2;
        let start = if vowel < 4 { x } else { x - 2 };
        let len = if pair && vowel < 4 { 4 } else { 3 };
        if matches!(vowel, 2 | 3 | 6 | 7) {
            self.bar(start, y - 1, len);
            self.bar(start, y + 1, len);
        } else {
            self.bar(start, y, len);
        }
    }

    fn across(&mut self, vowel: usize, y: i32, w: i32, h: i32) {
        let up = matches!(vowel, 8 | 12);
        self.bar(0, if up { y + h - 1 } else { y }, w);
        match vowel {
            8 | 13 => self.stem(w / 2, y, h),
            12 | 17 => {
                self.stem(w / 2 - 2, y, h);
                self.stem(w / 2 + 2, y, h);
            }
            _ => {}
        }
    }
}

/// Least vertical space in which each shape remains distinct.
fn min_height(shape: usize) -> i32 {
    match shape {
        5 | 15 | 16 => 5,
        0..=4 | 9 | 10 => 3,
        _ => 4,
    }
}

pub(super) fn draw(ch: char) -> [u16; 16] {
    let id = ch as usize - '가' as usize;
    let first = id / (21 * 28);
    let vowel = (id / 28) % 21;
    let last = id % 28;
    let (a, b) = FINAL[last];
    let mut tail_h = if last == 0 {
        0
    } else if matches!(a, 14 | 18) || b == 18 {
        5
    } else {
        min_height(a).max(min_height(b)).max(4)
    };
    let mut g = Glyph::default();
    let mut tail_y = 12 - tail_h;
    let doubled = matches!(first, 1 | 4 | 8 | 10 | 13);
    if vowel < 8 || vowel == 20 {
        let w = if doubled || vowel == 20 {
            7
        } else if (4..=7).contains(&vowel) {
            5
        } else {
            6
        };
        let h = if last == 0 {
            8
        } else {
            (tail_y - 2).max(min_height(first))
        };
        g.consonant(first, 0, if last == 0 { 1 } else { 0 }, w, h);
        g.upright(vowel, if last == 0 { 12 } else { tail_y - 1 });
    } else {
        let (horizontal, vertical) = match vowel {
            9 => (8, Some(0)),
            10 => (8, Some(1)),
            11 => (8, Some(20)),
            14 => (13, Some(4)),
            15 => (13, Some(5)),
            16 => (13, Some(20)),
            19 => (18, Some(20)),
            v => (v, None),
        };
        let mixed = vertical.is_some();
        let w = if mixed { 7 } else { 11 };
        let line_h = if horizontal == 18 {
            1
        } else if last == 0 {
            3
        } else {
            2
        };
        let space = tail_y - line_h - 2;
        let h = min_height(first).max(space.min(if last == 0 { 7 } else { 5 }));
        let first_w = if mixed && !doubled { 5 } else { 7 };
        g.consonant(first, (w - first_w) / 2, 0, first_w, h);
        let line_y = h + if last == 0 && horizontal == 18 { 2 } else { 1 };
        g.across(horizontal, line_y, w, line_h);
        tail_y = line_y + line_h + 1;
        if last != 0 && tail_y + tail_h > 12 && min_height(a) == 3 && b == 0 {
            tail_h = 3;
        }
        if let Some(v) = vertical {
            g.upright(v, if last == 0 { 12 } else { tail_y - 1 });
        }
    }
    if last != 0 {
        if b == 0 {
            let w = if a == 11 { 6 } else { 7 };
            g.consonant(a, 1, tail_y, w, tail_h);
        } else {
            g.consonant(a, 0, tail_y, 5, tail_h);
            g.consonant(if b == FINAL_G { 0 } else { b }, 6, tail_y, 5, tail_h);
        }
    }
    g.0
}
