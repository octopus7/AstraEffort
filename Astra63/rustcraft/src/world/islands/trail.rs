//! The old surveyors' trail: timbered stone steps, a bridge through a geode,
//! and a sighting ring at the far end of the island.

use super::{harbor::octagon, *};

type Point = (i32, i32, i32);

// Foot positions, including landings. Each segment gains at most one level
// per horizontal block, so both directions work without building or flying.
const PATH: &[Point] = &[
    (0, 40, 58),
    (-7, 39, 65),
    (-7, 34, 74),
    (5, 25, 74),
    (13, 18, 80),
    (17, 15, 81),
    (29, 15, 81),
    (39, 23, 81),
    (40, 27, 88),
    (40, 35, 101),
    (40, 36, 108),
    (40, 36, 116),
];

const BELL_PATH: &[Point] = &[
    (62, 32, -49),
    (62, 33, -52),
    (68, 38, -58),
    (69, 44, -65),
    (75, 49, -69),
    (82, 56, -65),
    (89, 61, -65),
];

/// Fit terrain around the alpine stair so the trail follows the ridge even
/// when seed-dependent erosion changes the surrounding shoulders.
pub(super) fn mountain_slope(x: i32, z: i32, mut top: f32) -> f32 {
    let point = glam::Vec2::new(x as f32, z as f32);
    let mut nearest = 6.0;
    let mut height = top;
    for pair in BELL_PATH.windows(2) {
        let [(x0, y0, z0), (x1, y1, z1)] = [pair[0], pair[1]];
        let origin = glam::Vec2::new(x0 as f32, z0 as f32);
        let delta = glam::Vec2::new((x1 - x0) as f32, (z1 - z0) as f32);
        let t = ((point - origin).dot(delta) / delta.length_squared()).clamp(0., 1.);
        let distance = point.distance(origin + delta * t);
        if distance < nearest {
            height = blend(y0 as f32, y1 as f32, t);
            nearest = distance;
        }
    }
    top = blend(height, top, smooth((nearest - 1.0) / 5.0));
    blend(61.0, top, smooth((dist(x, z, 89, -68) - 6.0) / 6.0))
}

impl Coast<'_> {
    pub(super) fn discovery_trail(&mut self) {
        for segment in PATH.windows(2) {
            let [(x, y, z), (a, b, c)] = [segment[0], segment[1]];
            if z >= 101 {
                break;
            }
            self.cavern((x, y + 2, z), (a, b + 2, c), 3.35, false);
        }
        self.glasswell();
        self.tide_dial();
        for segment in PATH.windows(2) {
            self.footpath(segment[0], segment[1]);
        }
        for (x, y, z, axis) in [
            (-7, 39, 65, true),
            (-7, 36, 71, true),
            (0, 29, 74, false),
            (10, 21, 78, false),
            (33, 18, 81, false),
            (40, 28, 90, true),
            (40, 35, 101, true),
        ] {
            self.timber_frame(x, y, z, axis);
        }
        for (x, y, z) in [(1, 40, 60), (-8, 39, 62), (44, 36, 105)] {
            self.pier(x, y - 1, z, Stone);
            self.fill((x, y, z), (x, y + 4, z), Air);
            self.put(x, y, z, Slate);
            self.put(x, y + 1, z, Copper);
            self.put(x, y + 2, z, Crystal);
        }
        self.sunwheel();
        self.cloudbell();
    }

    fn footpath(&mut self, (x, y, z): Point, (a, b, c): Point) {
        let delta = IVec3::new(a - x, b - y, c - z);
        let n = delta.x.abs().max(delta.z.abs());
        let (u, v) = if delta.z.abs() >= delta.x.abs() {
            (1, 0)
        } else {
            (0, 1)
        };
        for i in 0..=n {
            let p =
                IVec3::new(x, y, z) + (delta.as_vec3() * (i as f32 / n as f32)).round().as_ivec3();
            let bridge = (15..=29).contains(&p.x) && p.y == 15;
            for edge in -1..=1 {
                let (x, y, z) = (p.x + edge * u, p.y, p.z + edge * v);
                self.fill((x, y, z), (x, y + 3, z), Air);
                if !bridge {
                    self.pier(x, y - 2, z, Stone);
                }
                let material = if bridge {
                    if edge == 0 { Planks } else { DarkWood }
                } else if p.z >= 107 {
                    if edge == 0 && i % 4 == 0 {
                        Brass
                    } else {
                        Limestone
                    }
                } else if p.z < 0 {
                    if i % 4 == 0 {
                        Slate
                    } else if edge == 0 {
                        Gravel
                    } else {
                        Stone
                    }
                } else if p.z <= 65 {
                    if (x + z) % 4 == 0 { Gravel } else { Sandstone }
                } else if i % 5 == 0 {
                    if edge == 0 { Copper } else { Log }
                } else if edge == 0 {
                    Sandstone
                } else {
                    Slate
                };
                self.put(x, y - 1, z, material);
            }
        }
        // Upright sleeper ends with warm lights reflect in the cold pool.
        if y == 15 && b == 15 {
            for x in [17, 22, 27] {
                for z in [79, 83] {
                    self.pier(x, 14, z, Log);
                    self.put(x, 15, z, DarkWood);
                    if (x == 22) == (z == 79) {
                        self.put(x, 16, z, Lantern);
                    }
                }
            }
        }
    }

    fn timber_frame(&mut self, x: i32, y: i32, z: i32, along_z: bool) {
        let (u, v) = if along_z { (1, 0) } else { (0, 1) };
        for h in -2i32..=2 {
            let (a, c) = (x + h * u, z + h * v);
            if h.abs() == 2 {
                self.pier(a, y - 1, c, Slate);
                self.fill((a, y, c), (a, y + 3, c), Log);
                self.put(a, y, c, Copper);
            }
            self.put(a, y + 4, c, DarkWood);
        }
        self.put(x + u, y + 3, z + v, Lantern);
    }

    fn glasswell(&mut self) {
        for z in 71..=91 {
            for x in 9..=33 {
                let n = self.noise(x, z, 4, 300);
                let q =
                    ((x - 21) as f32 / 11.5).powi(2) + ((z - 81) as f32 / 9.5).powi(2) + n * 0.07;
                if q >= 1.0 {
                    continue;
                }
                let roof = 17 + (10.0 * (1.0 - q).sqrt() + 1.4 * n).round() as i32;
                let floor = 10 + (5.0 * q + n * 1.6).round() as i32;
                let material = if n > 0.45 {
                    Clay
                } else if n < -0.35 {
                    Slate
                } else {
                    Gravel
                };
                self.put(x, floor - 1, z, material);
                self.fill((x, floor, z), (x, 13, z), Water);
                self.fill((x, floor.max(14), z), (x, roof - 1, z), Air);
                if self.at(x, roof, z).is_solid() {
                    self.put(x, roof, z, if n > 0.15 { Slate } else { Basalt });
                    let roll = self.hash(x, z, 301);
                    if roll.is_multiple_of(19) && (z - 81i32).abs() > 2 {
                        let length = 1 + ((roll >> 8) % 3) as i32;
                        self.fill((x, roof - length, z), (x, roof - 1, z), Stone);
                        if roll.is_multiple_of(3) {
                            self.put(x, roof - length, z, Crystal);
                        }
                    }
                }
            }
        }
        // A slim spring just behind the bridge frames the crystal fans.
        for x in 20..=21 {
            self.fill((x, 14, 87), (x, 22, 87), Falling);
            self.put(x, 23, 87, Water);
            self.put(x, 24, 87, Slate);
        }
        for (cx, cz, peak) in [
            (14, 76, 17),
            (20, 75, 20),
            (23, 76, 18),
            (28, 77, 17),
            (17, 85, 18),
            (23, 87, 19),
            (27, 85, 17),
        ] {
            for (dx, dz, drop) in [(0, 0, 0), (1, 0, 2), (-1, 0, 3), (0, -1, 4)] {
                let (x, z) = (cx + dx, cz + dz);
                let h = (peak - drop).max(14);
                self.fill((x, 10, z), (x, 13, z), Basalt);
                self.fill((x, 14, z), (x, h - 1, z), Copper);
                self.fill((x, h - 1, z), (x, h, z), Crystal);
            }
        }
    }

    fn tide_dial(&mut self) {
        // The tunnel widens into a cut through the last ridge, aligned with
        // an eroded limestone causeway looking out to open sea.
        for z in 101..=124 {
            let radius = (3 + (z - 101) / 2).min(10);
            for x in 40 - radius..=40 + radius {
                let r = dist(x, z, 40, 116);
                let y = if z <= 104 { 35 } else { 36 };
                self.fill((x, y, z), (x, 64, z), Air);
                if r <= 8.2 {
                    let material = if r < 5.0 {
                        Limestone
                    } else if r < 6.0 {
                        Copper
                    } else if self.noise(x, z, 3, 311) > 0.15 {
                        Moss
                    } else {
                        Slate
                    };
                    self.pier(x, 33, z, Basalt);
                    self.put(x, 34, z, Stone);
                    self.put(x, 35, z, material);
                }
            }
        }
        for (x, z, h) in [
            (34, 114, 4),
            (36, 111, 3),
            (44, 111, 1),
            (46, 114, 5),
            (35, 120, 2),
            (45, 120, 4),
        ] {
            self.put(x, 36, z, Slate);
            self.fill((x, 37, z), (x, 36 + h, z), Limestone);
            self.put(x, 37 + h, z, if h > 2 { Copper } else { Moss });
            if h == 3 || h == 5 {
                self.put(x, 38 + h, z, Lantern);
            }
        }
        // Two concentric bands, a hanging plumb line, and bronze indices.
        for dz in 0..=1 {
            for dy in -6i32..=6 {
                for dx in -6i32..=6 {
                    let radius = dx * dx + dy * dy;
                    if !(22..=42).contains(&radius) {
                        continue;
                    }
                    let block = if dx == 0 || dy == 0 || dx.abs() == dy.abs() {
                        Brass
                    } else if dz == 1 {
                        Slate
                    } else {
                        Copper
                    };
                    self.put(40 + dx, 42 + dy, 117 + dz, block);
                }
            }
        }
        self.fill((36, 36, 117), (44, 36, 118), Limestone);
        self.fill((38, 37, 117), (42, 37, 118), Brass);
        self.fill((40, 42, 117), (40, 46, 117), Brass);
        self.fill((39, 42, 117), (41, 42, 117), Crystal);
        self.fill((40, 41, 117), (40, 43, 117), Crystal);
        self.put(40, 42, 116, Brass);
        self.put(40, 49, 117, Brass);
        // Steps down to the warm shallow channel on the eastern edge.
        for x in 47..=51 {
            for z in 114..=116 {
                let y = 35 - (x - 47);
                self.fill((x, y + 1, z), (x, 43, z), Air);
                self.pier(x, y - 1, z, Basalt);
                self.put(x, y, z, if x % 2 == 0 { Limestone } else { Moss });
            }
        }
    }

    fn sunwheel(&mut self) {
        // A working-height mill on a wind-scoured shelf. Its west wall and
        // four broad linen sails face the channel from the Tide Dial.
        const X: i32 = 72;
        const Z: i32 = 95;
        const Y: i32 = 42;
        for dz in -5..=5 {
            for dx in -5..=5 {
                let (x, z) = (X + dx, Z + dz);
                if octagon(dx, dz, 5) {
                    self.put(
                        x,
                        Y - 1,
                        z,
                        if octagon(dx, dz, 4) { Planks } else { Gravel },
                    );
                }
                for h in 0..=10 {
                    let r = if h <= 4 { 4 } else { 3 };
                    let inner = if h == 4 { 2 } else { r - 1 };
                    if octagon(dx, dz, r) && !octagon(dx, dz, inner) {
                        let b = match h {
                            0 | 1 => Brick,
                            4 | 10 => DarkWood,
                            _ if dx.abs() == 2 || dz.abs() == 2 => Log,
                            _ => Limestone,
                        };
                        self.put(x, Y + h, z, b);
                    }
                }
                if octagon(dx, dz, 3) {
                    self.put(x, Y + 4, z, Planks);
                }
                for h in 0..=3 {
                    if octagon(dx, dz, 4 - h) {
                        self.put(x, Y + 11 + h, z, if h == 0 { Copper } else { Roof });
                    }
                }
            }
        }
        self.fill((X - 4, Y, Z), (X - 3, Y + 2, Z), Air);
        self.put(X - 5, Y + 2, Z + 1, Lantern);
        self.fill((X - 4, Y + 3, Z - 1), (X - 4, Y + 3, Z + 1), DarkWood);
        self.fill((X - 5, Y + 3, Z - 1), (X - 5, Y + 3, Z + 1), Roof);
        self.put(X, Y + 3, Z, Lantern);
        self.fill((X + 1, Y, Z - 2), (X + 2, Y + 1, Z - 1), Planks);
        self.fill((X - 1, Y + 1, Z + 4), (X + 1, Y + 2, Z + 4), Air);
        self.fill((X - 1, Y + 1, Z - 4), (X + 1, Y + 2, Z - 4), Air);
        for (dx, dz) in [(0, 1), (0, -1), (1, 0)] {
            self.fill(
                (X + dx * 3, Y + 6, Z + dz * 3),
                (X + dx * 3, Y + 8, Z + dz * 3),
                Air,
            );
        }
        self.fill((X - 7, 51, Z), (X, 51, Z), DarkWood);
        self.put(X - 7, 51, Z, Brass);
        for (u, v) in [(1, 0), (0, 1), (-1, 0), (0, -1)] {
            for t in 1..=7 {
                let slant = t / 2;
                let y = 51 + u * t - v * slant;
                let z = Z + v * t + u * slant;
                self.put(X - 6, y, z, DarkWood);
                if t % 2 == 0 {
                    self.put(X - 6, y + v, z - u, Log);
                }
                if t >= 3 {
                    self.put(X - 6, y - v, z + u, if t == 6 { Coral } else { Limestone });
                    self.put(
                        X - 6,
                        y - 2 * v,
                        z + 2 * u,
                        if t == 6 { Coral } else { Limestone },
                    );
                }
            }
        }
        // Stair-sized switchback from the channel to the mill door.
        self.footpath((57, 33, 105), (62, 38, 100));
        self.footpath((62, 38, 100), (67, 42, 95));
    }

    fn cloudbell(&mut self) {
        for pair in BELL_PATH.windows(2) {
            self.footpath(pair[0], pair[1]);
        }
        for (x, y, z) in [(64, 33, -52), (67, 44, -65), (82, 56, -63)] {
            self.pier(x, y - 1, z, Stone);
            self.put(x, y, z, Slate);
            self.put(x, y + 1, z, Lantern);
            self.put(x, y + 2, z, Roof);
        }
        // Open-sided belfry with a freestanding bronze lip and dark clapper.
        // The floor extends to the west as a lookout over the island chain.
        const X: i32 = 89;
        const Z: i32 = -68;
        for dz in -6i32..=6 {
            for dx in -6i32..=6 {
                let (x, z) = (X + dx, Z + dz);
                if octagon(dx, dz, 5) {
                    let tile = if dx.abs() == 5 || dz.abs() == 5 {
                        Slate
                    } else if dx == 0 || dz == 0 {
                        Copper
                    } else {
                        Planks
                    };
                    self.put(x, 60, z, tile);
                }
                if dx.abs() == 4 && dz.abs() == 4 {
                    self.fill((x, 61, z), (x, 69, z), Log);
                    self.put(x, 61, z, Slate);
                    self.put(x, 62, z, Coral);
                    self.put(x, 68, z, Coral);
                    self.put(x, 69, z, Brass);
                }
                if dx.abs() == 4 || dz.abs() == 4 {
                    self.put(x, 70, z, DarkWood);
                }
                if octagon(dx, dz, 2) {
                    self.put(x, 64, z, if dx == 0 && dz == 0 { DarkWood } else { Brass });
                }
                if dx.abs() <= 1 && dz.abs() <= 1 {
                    self.fill((x, 65, z), (x, 67, z), Brass);
                    self.put(x, 66, z, Copper);
                }
                let rise = dx.abs().max(dz.abs());
                let y = 71 + (6 - rise) / 2;
                if rise <= 5 || dx.abs() + dz.abs() <= 10 {
                    let tile = if rise == 6 {
                        Copper
                    } else if rise == 0 {
                        Brass
                    } else {
                        Roof
                    };
                    self.put(x, y, z, tile);
                    if rise % 2 == 0 && rise < 6 {
                        self.put(x, y - 1, z, DarkWood);
                    }
                }
            }
        }
        self.put(X, 63, Z, DarkWood);
        self.fill((X, 68, Z), (X, 72, Z), DarkWood);
        self.put(X, 75, Z, Brass);
        for (u, v) in [(1, 0), (0, 1), (-1, 0), (0, -1)] {
            self.put(X + u * 5, 70, Z + v * 5, Lantern);
            self.fill(
                (X + u * 4, 68, Z + v * 4),
                (X + u * 4, 69, Z + v * 4),
                Coral,
            );
        }
    }
}
