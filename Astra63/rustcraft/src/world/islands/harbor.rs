use super::*;

pub(super) fn octagon(x: i32, z: i32, radius: i32) -> bool {
    x.abs().max(z.abs()) <= radius && x.abs() + z.abs() <= radius + (radius + 1) / 2
}

impl Coast<'_> {
    // Footings sink through the water to the first solid block. This keeps the
    // quays and piles grounded even when a seed reshapes the beach below.
    pub(super) fn pier(&mut self, x: i32, y: i32, z: i32, material: Block) {
        for h in (1..=y).rev() {
            if self.at(x, h, z).is_solid() {
                break;
            }
            self.put(x, h, z, material);
        }
    }

    fn lamp(&mut self, x: i32, y: i32, z: i32) {
        self.pier(x, y - 1, z, Log);
        self.put(x, y, z, Log);
        self.put(x, y + 1, z, DarkWood);
        self.put(x, y + 2, z, Lantern);
        self.put(x, y + 3, z, Roof);
    }

    pub(super) fn light_station(&mut self) {
        const X: i32 = 22;
        const Z: i32 = -3;
        const BASE: i32 = 37;
        // Sloping pier and stair out of the shallows.
        for z in 3..=18 {
            let y = BASE - (z - 6).clamp(0, 3);
            let x = X - ((z - 3) / 2).min(5);
            for dx in -1..=1 {
                self.fill((x + dx, y, z), (x + dx, 49, z), Air);
                if z <= 11 {
                    self.pier(x + dx, y - 2, z, Sandstone);
                }
                self.put(x + dx, y - 1, z, if z < 7 { Limestone } else { Planks });
            }
        }
        for (x, y, z) in [(23, 37, 6), (17, 34, 10), (19, 34, 15), (15, 34, 18)] {
            self.lamp(x, y, z);
        }
        for z in [12, 15, 18] {
            for x in [16, 18] {
                self.pier(x, 32, z, Log);
                self.put(x, 33, z, Log);
            }
        }
        self.fill((16, 32, 19), (18, 32, 19), Planks);
        self.fill((16, 31, 20), (18, 31, 20), Planks);
        self.pier(17, 31, 19, Log);
        self.pier(17, 30, 20, Log);
        // Three tapered masonry drums, topped by an open lantern gallery.
        for z in -6..=6 {
            for x in -6..=6 {
                if octagon(x, z, 6) {
                    let base = if octagon(x, z, 5) { Limestone } else { Brick };
                    self.put(X + x, BASE - 1, Z + z, base);
                    self.pier(X + x, BASE - 2, Z + z, Stone);
                }
                for h in 0..=16 {
                    let r = match h {
                        0..=3 => 5,
                        4..=10 => 4,
                        _ => 3,
                    };
                    let inside = if h == 3 || h == 10 { r - 2 } else { r - 1 };
                    if octagon(x, z, r) && !octagon(x, z, inside) {
                        let material = match h {
                            0 => Slate,
                            4..=6 | 11..=13 => Coral,
                            16 => DarkWood,
                            _ => Limestone,
                        };
                        self.put(X + x, BASE + h, Z + z, material);
                    }
                }
                if octagon(x, z, 4) {
                    self.put(X + x, BASE + 16, Z + z, DarkWood);
                }
                if octagon(x, z, 5) {
                    self.put(
                        X + x,
                        BASE + 17,
                        Z + z,
                        if octagon(x, z, 4) { Planks } else { Copper },
                    );
                    if !octagon(x, z, 4) {
                        let rail = if x * z == 0 || (x.abs() == 4 && z.abs() == 4) {
                            Brass
                        } else {
                            DarkWood
                        };
                        self.put(X + x, BASE + 18, Z + z, rail);
                    }
                }
            }
        }
        // Door, lintel and turned-up eaves facing the new arrival.
        self.fill((X, BASE, Z + 3), (X, BASE + 2, Z + 5), Air);
        for dx in [-1, 1] {
            self.fill((X + dx, BASE, Z + 5), (X + dx, BASE + 2, Z + 5), DarkWood);
            self.put(X + 2 * dx, BASE + 2, Z + 6, Lantern);
        }
        self.fill((X - 2, BASE + 3, Z + 5), (X + 2, BASE + 3, Z + 6), Roof);
        self.put(X, BASE + 3, Z + 6, Brass);
        for (dx, dz) in [(0, 1), (1, 0), (0, -1), (-1, 0)] {
            for (h, r) in [(7, 4), (14, 3)] {
                let (x, z) = (X + dx * r, Z + dz * r);
                self.fill((x, BASE + h, z), (x, BASE + h + 1, z), Air);
                self.put(x, BASE + h - 1, z, DarkWood);
                self.put(x + dx, BASE + h - 1, z + dz, Copper);
            }
        }
        // Full-size steps wrap a lit spine. Cutting headroom while ascending
        // also opens the last few cells through the gallery ceiling.
        let stair = [
            (1, 1),
            (1, 0),
            (1, -1),
            (0, -1),
            (-1, -1),
            (-1, 0),
            (-1, 1),
            (0, 1),
        ];
        for h in 0..18 {
            let (dx, dz) = stair[h % stair.len()];
            let y = BASE + h as i32;
            self.put(X + dx, y - 1, Z + dz, DarkWood);
            self.put(X + dx, y, Z + dz, Planks);
            self.fill((X + dx, y + 1, Z + dz), (X + dx, y + 3, Z + dz), Air);
            self.put(X, y, Z, if h % 5 == 2 { Lantern } else { Log });
        }
        for (dx, dz) in [(2, 2), (-2, 2), (2, -2), (-2, -2)] {
            let (x, z) = (X + dx, Z + dz);
            self.fill((x, 55, z), (x, 58, z), DarkWood);
            self.put(x, 55, z, Brass);
            self.put(x, 58, z, Copper);
        }
        self.put(X, 55, Z, Brass);
        self.fill((X, 56, Z), (X, 58, Z), Lantern);
        for (dx, dz) in [(0, 1), (1, 0), (0, -1), (-1, 0)] {
            self.put(X + dx, 57, Z + dz, Lantern);
        }
        for (y, r) in [(59, 4), (60, 3), (61, 2), (62, 1)] {
            for z in -r..=r {
                for x in -r..=r {
                    if octagon(x, z, r) {
                        let trim = y == 59 && !octagon(x, z, r - 1);
                        self.put(X + x, y, Z + z, if trim { Copper } else { Roof });
                    }
                }
            }
        }
        self.put(X, 63, Z, Brass);
        self.put(X, 64, Z, Brass);
        self.put(X + 1, 64, Z, Coral);
        self.put(X + 2, 64, Z, Coral);
    }

    pub(super) fn bayside(&mut self) {
        // Gravel footpath with sleepers on the steeper terraces. Its grading
        // is shared with the terrain so there are no two-high jumps.
        for z in 38..=55 {
            let (path, ramp) = trail(z);
            let x = path.round() as i32;
            let y = ramp.round() as i32;
            for dx in -1..=1 {
                let material = if z < 43 || z % 3 == 0 {
                    Planks
                } else if self.hash(x + dx, z, 58).is_multiple_of(3) {
                    Gravel
                } else {
                    Sandstone
                };
                self.fill((x + dx, y, z), (x + dx, y + 5, z), Air);
                self.pier(x + dx, y - 2, z, if z < 43 { Log } else { Dirt });
                self.put(x + dx, y - 1, z, material);
            }
        }
        // The boardwalk forks towards a boathouse and a small sailing berth.
        for (x0, x1, z0, z1) in [(-10, -8, 22, 38), (-24, -9, 32, 34), (-11, -4, 21, 24)] {
            self.fill((x0, 33, z0), (x1, 33, z1), Planks);
            self.fill((x0, 34, z0), (x1, 41, z1), Air);
        }
        for z in [22, 27, 32, 37] {
            for x in [-10, -8] {
                self.pier(x, 32, z, Log);
                self.put(x, 33, z, Log);
            }
        }
        for x in [-24, -20, -16, -12] {
            for z in [32, 34] {
                self.pier(x, 32, z, Log);
                self.put(x, 33, z, Log);
            }
        }
        for (x, z) in [
            (-11, 37),
            (-7, 28),
            (-11, 21),
            (-4, 24),
            (-16, 35),
            (-22, 31),
        ] {
            self.lamp(x, 34, z);
        }
        for (x, z) in [(-7, 37), (-11, 28), (-4, 21), (-16, 31), (-22, 35)] {
            self.pier(x, 34, z, Log);
        }
        self.fill((-8, 32, 20), (-6, 32, 20), Planks);
        self.fill((-8, 31, 19), (-6, 31, 19), Planks);
        self.pier(-7, 31, 20, Log);
        self.pier(-7, 30, 19, Log);
        self.boathouse();
        self.sloop();
    }

    fn boathouse(&mut self) {
        // A timber-framed open net shed with a ridge of weathered copper.
        self.fill((-32, 33, 28), (-23, 33, 38), Planks);
        self.fill((-32, 34, 28), (-23, 44, 38), Air);
        for x in [-32, -29, -26, -23] {
            for z in [28, 33, 38] {
                self.pier(x, 32, z, Log);
            }
        }
        for x in [-31, -25] {
            for z in [29, 37] {
                self.fill((x, 33, z), (x, 38, z), DarkWood);
            }
        }
        self.fill((-31, 34, 30), (-31, 37, 36), Planks);
        self.fill((-31, 35, 32), (-31, 36, 34), Air);
        for z in [29, 37] {
            self.fill((-30, 34, z), (-26, 34, z), Brick);
            self.fill((-30, 37, z), (-26, 37, z), Log);
            self.fill((-28, 35, z), (-28, 36, z), DarkWood);
        }
        for z in 28..=38 {
            let y = 41 - ((z - 33i32).abs() + 1) / 2;
            self.fill(
                (-32, y, z),
                (-24, y, z),
                if z == 33 { Copper } else { Roof },
            );
            if y > 38 {
                self.fill((-31, 38, z), (-31, y - 1, z), Planks);
                self.put(-25, 38, z, DarkWood);
            }
        }
        self.put(-25, 37, 33, Lantern);
        self.put(-31, 35, 30, Lantern);
        self.fill((-30, 34, 30), (-29, 35, 31), Log);
        self.fill((-28, 34, 35), (-27, 34, 36), Planks);
    }

    fn sloop(&mut self) {
        // Shallow-draught cutter, with an offset triangular sail and pennant.
        // The bow sits just clear of the dock so it can be explored by swimming.
        for x in -4i32..=4 {
            let beam = if x.abs() == 4 { 0 } else { 1 };
            for z in -beam..=beam {
                let (px, pz) = (x + 1, z + 17);
                self.put(px, 31, pz, DarkWood);
                self.put(px, 32, pz, if z == 0 { Planks } else { Log });
                if x.abs() >= 3 {
                    self.put(px, 33, pz, DarkWood);
                }
            }
        }
        self.fill((0, 33, 17), (0, 41, 17), Log);
        self.fill((-2, 34, 17), (4, 34, 17), DarkWood);
        for h in 0..6 {
            let width = 4 - h * 3 / 5;
            for x in 1..=width {
                self.put(x, 35 + h, 17, if h == 1 { Coral } else { Limestone });
            }
        }
        self.put(-1, 41, 17, Coral);
        self.put(-2, 41, 17, Coral);
        self.put(-2, 34, 18, Lantern);
    }
}
