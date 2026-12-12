use super::*;

impl Coast<'_> {
    fn sprout(&mut self, x: i32, y: i32, z: i32, b: Block) {
        if matches!(self.at(x, y, z), Air | Fern | Flower | Poppy | Tuft) {
            self.put(x, y, z, b);
        }
    }

    /// Flattened clusters give the broadleaf trees a windswept profile. A
    /// slightly ragged rim keeps neighboring trees from looking identical.
    fn crown(&mut self, x: i32, y: i32, z: i32, radius: f32, leaf: Block) {
        let r = radius.ceil() as i32;
        for j in -r..=r {
            for i in -r..=r {
                let jitter = (self.hash(x + i, z + j, 101 + y as u64) % 5) as f32 * 0.5 - 1.0;
                for h in -2..=2 {
                    if (i * i + j * j) as f32 + 2.25 * (h * h) as f32 + jitter <= radius * radius {
                        self.sprout(x + i, y + h, z + j, leaf);
                    }
                }
            }
        }
    }

    fn bent_tree(&mut self, x: i32, z: i32, lean: i32, leaf: Block, size: i32) {
        let base = self.surface(x, z);
        if !matches!(self.at(x, base - 1, z), Grass | Moss | Dirt) || base + size + 4 >= HEIGHT {
            return;
        }
        let y = base + size - 2;
        self.fill((x, base, z), (x, y - 1, z), Log);
        self.put(x + lean, y - 2, z, Log);
        self.put(x + lean, y - 1, z, Log);
        self.put(x + lean, y, z, Log);
        self.put(x + 2 * lean, y, z, Log);
        self.put(x + 2 * lean, y + 1, z, Log);
        self.put(x - lean, y - 1, z, Log);
        self.put(x - lean, y - 1, z + 1, Log);
        self.put(x + lean, y, z - 1, Log);
        self.crown(x - lean, y, z + 1, 2.1, leaf);
        self.crown(x + lean, y + 1, z - 1, 2.35, leaf);
        self.crown(x + 2 * lean, y + 1, z + 1, 2.2, leaf);
        self.crown(x + 2 * lean, y + 2, z, 1.7, leaf);
        if size >= 8 {
            self.crown(x + 3 * lean, y + 1, z - 1, 1.7, leaf);
            self.crown(x, y + 2, z, 1.65, leaf);
        }
    }

    fn pine(&mut self, x: i32, z: i32, h: i32) {
        let base = self.surface(x, z);
        if !matches!(self.at(x, base - 1, z), Grass | Moss | Snow | Dirt) || base + h + 1 >= HEIGHT
        {
            return;
        }
        self.fill((x, base, z), (x, base + h - 2, z), Log);
        let snowy = base >= 62;
        for k in 0..h - 2 {
            let y = base + h - k;
            // Each whorl has a short, narrow throat above a flared skirt.
            let r = match k {
                0 | 1 => 0,
                2 | 3 => 1,
                4 => 0,
                _ => ((k + 2) / 4 + 1 - (k % 3 == 1) as i32 * 2).clamp(1, 3),
            };
            for j in -r..=r {
                for i in -r..=r {
                    let dd = i * i + j * j;
                    let hash = self.hash(x + i, z + j, 160 + y as u64);
                    if dd > r * r + hash.is_multiple_of(3) as i32
                        || (r >= 2 && dd >= r * r && hash.is_multiple_of(4))
                    {
                        continue;
                    }
                    self.sprout(
                        x + i,
                        y,
                        z + j,
                        if snowy && hash.is_multiple_of(7) {
                            Snow
                        } else {
                            Pine
                        },
                    );
                }
            }
        }
    }

    fn grove(&mut self) {
        // Frame the initial view without planting into the central sight line.
        self.bent_tree(-10, 49, -1, Blossom, 8);
        self.bent_tree(11, 48, 1, Leaves, 10);
        self.pine(15, 49, 12);
        self.pine(-16, 47, 10);
        self.bent_tree(13, 40, 1, Blossom, 6);
        self.bent_tree(-29, 0, -1, Leaves, 7);
        self.pine(-26, -2, 9);
        self.pine(-14, 1, 7);
        self.bent_tree(31, -1, 1, Blossom, 7);
        self.pine(32, -6, 10);
        self.bent_tree(14, -7, -1, Leaves, 6);
        self.pine(11, -9, 9);
        self.pine(12, -11, 8);
        for gz in -23..=23 {
            for gx in -23..=23 {
                let roll = self.hash(gx, gz, 200);
                let x = 5 * gx + (roll % 4) as i32;
                let z = 5 * gz + ((roll >> 4) % 4) as i32;
                if ((-32..=33).contains(&x) && (-13..=61).contains(&z))
                    || ((-47..=-30).contains(&x) && (-6..=12).contains(&z))
                    || dist(x, z, -6, 64) < 6.0
                    || dist(x, z, 72, 95) < 10.0
                    || ((34..=65).contains(&x) && z >= 98)
                    || ((49..=70).contains(&x) && (87..=108).contains(&z))
                    || dist(x, z, 89, -68) < 11.0
                    || ((62..=86).contains(&x) && (-72..=-58).contains(&z))
                {
                    continue;
                }
                let base = self.surface(x, z);
                if !(34..=74).contains(&base) {
                    continue;
                }
                let grove = self.noise(x, z, 20, 201);
                let density = (51.0 + 47.0 * grove) as u32;
                let size = (self.hash(x, z, 202) % 6) as i32;
                if (roll >> 9) % 100 >= density {
                    continue;
                }
                if base > 48 || (roll >> 16) % 10 < 6 {
                    self.pine(x, z, 8 + size);
                } else {
                    let leaf = if self.noise(x, z, 12, 203) > 0.35 {
                        Blossom
                    } else {
                        Leaves
                    };
                    self.bent_tree(
                        x,
                        z,
                        if roll & 64 == 0 { -1 } else { 1 },
                        leaf,
                        6 + size / 2,
                    );
                }
            }
        }
    }

    pub(super) fn plant(&mut self) {
        self.grove();
        for z in -HALF + 1..HALF - 1 {
            for x in -HALF + 1..HALF - 1 {
                let y = self.surface(x, z);
                let material = self.at(x, y - 1, z);
                let roll = self.hash(x, z, 209);
                if (22..=SEA - 2).contains(&y)
                    && matches!(material, Sand | Gravel | Clay)
                    && roll.is_multiple_of(11)
                    && self.noise(x, z, 7, 210) > 0.05
                {
                    let h = 1 + (roll >> 10) % 3;
                    for k in y..(y + h as i32).min(SEA - 1) {
                        if self.at(x, k, z) == Water {
                            self.put(x, k, z, Kelp);
                        }
                    }
                    continue;
                }
                if !matches!(self.at(x, y, z), Air) || (x.abs() < 2 && (z - 56).abs() < 2) {
                    continue;
                }
                if y <= SEA + 1
                    && matches!(material, Sand | Gravel | Clay)
                    && roll.is_multiple_of(9)
                {
                    if self.noise(x, z, 6, 211) > -0.15 {
                        self.put(x, y, z, Reed);
                    }
                } else if matches!(material, Grass | Moss) {
                    let cluster = self.noise(x, z, 8, 212);
                    let plant = if roll % 100 < (22.0 + 18.0 * cluster) as u32 {
                        Some(if cluster > 0.36 {
                            if self.noise(x, z, 10, 213) > 0.0 {
                                Flower
                            } else {
                                Poppy
                            }
                        } else if (roll >> 8) % 5 <= 1 {
                            Fern
                        } else {
                            Tuft
                        })
                    } else if roll.is_multiple_of(101) && y >= 35 && dist(x, z, 0, 56) > 12.0 {
                        Some(if cluster > 0.15 { Leaves } else { Moss })
                    } else {
                        None
                    };
                    if let Some(b) = plant {
                        self.put(x, y, z, b);
                    }
                }
            }
        }
        // Little drifts of color on the two framing banks and the brighter
        // south-facing slope below the lighthouse.
        for (cx, cz, b) in [
            (-6, 51, Poppy),
            (5, 53, Flower),
            (7, 50, Fern),
            (14, 6, Flower),
            (25, 6, Poppy),
            (29, 8, Flower),
            (-15, 2, Flower),
            (-23, 2, Poppy),
            (-26, 1, Fern),
            (61, 95, Flower),
            (64, 90, Poppy),
            (64, 102, Poppy),
            (69, 104, Flower),
        ] {
            for z in cz - 2..=cz + 2 {
                for x in cx - 2..=cx + 2 {
                    let y = self.surface(x, z);
                    if matches!(self.at(x, y - 1, z), Grass | Moss)
                        && (x - cx) * (x - cx) + (z - cz) * (z - cz) <= 4
                        && !self.hash(x, z, 222).is_multiple_of(3)
                    {
                        self.sprout(x, y, z, b);
                    }
                }
            }
        }
    }
}
