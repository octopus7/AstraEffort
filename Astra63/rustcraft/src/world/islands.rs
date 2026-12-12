//! Tideglass consists of a few fixed headlands. The seed shapes the geology,
//! beaches, tree groves and tide pools around those landmarks.

use super::{HALF, HEIGHT, SEA, World};
use crate::block::Block::{self, *};
use glam::IVec3;

mod groves;
mod harbor;
mod trail;

struct Coast<'a> {
    world: &'a mut World,
    seed: u64,
}

pub(super) fn build(world: &mut World, seed: u64) {
    let mut coast = Coast { world, seed };
    coast.bedrock();
    coast.caverns();
    coast.sea_arch();
    coast.waterfall();
    coast.shore();
    coast.light_station();
    coast.bayside();
    coast.discovery_trail();
    coast.plant();
}

/// An independent stream per feature keeps the rest of the scene stable
/// when a new detail is added in one part of the archipelago.
fn mix(mut n: u64) -> u64 {
    n = (n ^ (n >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
    n = (n ^ (n >> 27)).wrapping_mul(0x94d049bb133111eb);
    n ^ (n >> 31)
}

fn smooth(t: f32) -> f32 {
    let t = t.clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

fn blend(a: f32, b: f32, t: f32) -> f32 {
    a + (b - a) * t
}

fn dist(x: i32, z: i32, cx: i32, cz: i32) -> f32 {
    (((x - cx).pow(2) + (z - cz).pow(2)) as f32).sqrt()
}

fn trail(z: i32) -> (f32, f32) {
    (
        -1.75 + (z - 56) as f32 * 0.41,
        34.0 + ((z - 39) as f32 / 2.6).clamp(0.0, 6.0),
    )
}

/// X, Z, horizontal radii, summit and cliff factor. Overlapping islands
/// give a scalloped coast with a second, higher ridge behind the lagoon.
const ISLANDS: &[(f32, f32, f32, f32, f32, f32)] = &[
    (-8., 76., 48., 33., 47., 0.00),
    (29., 84., 28., 31., 54., 0.28),
    (37., 52., 24., 25., 46., 0.26),
    (44., 41., 13., 11., 49., 0.82),
    (-41., 61., 26., 23., 41., 0.05),
    (-48., 37., 19., 24., 45., 0.28),
    (-37., 31., 17., 11., 36., 0.10),
    (26., -6., 18., 20., 40., 0.20),
    (36., -14., 14., 15., 45., 0.70),
    (42., -7., 6., 7., 47., 0.95),
    (-52., -11., 24., 26., 50., 0.60),
    (-61., -25., 17., 21., 61., 0.80),
    (-47., -34., 12., 17., 64., 0.84),
    (-37., -5., 12., 15., 54., 0.78),
    (-31., -24., 8., 11., 57., 0.85),
    (-11., -37., 9., 11., 46., 0.70),
    (-5., -46., 6., 6., 51., 0.97),
    (66., -16., 16., 27., 47., 0.25),
    (78., -7., 14., 14., 54., 0.80),
    (81., 31., 22., 15., 45., 0.54),
    (88., 46., 24., 21., 63., 0.71),
    (98., 73., 10., 12., 48., 0.93),
    (72., 96., 18., 13., 42., 0.30),
    (89., -68., 21., 31., 61., 0.70),
    (65., -79., 27., 22., 51., 0.41),
    (41., -68., 11., 15., 60., 0.94),
    (31., -80., 16., 18., 54., 0.40),
    (5., -96., 34., 17., 52., 0.31),
    (-18., -90., 18., 23., 61., 0.81),
    (-32., -85., 10., 12., 71., 0.96),
    (-56., -94., 23., 19., 53., 0.62),
    (-81., -84., 19., 23., 61., 0.56),
    (-95., -46., 16., 12., 45., 0.63),
    (-94., -9., 12., 19., 40., 0.40),
    (-101., 26., 17., 21., 53., 0.61),
    (-83., 70., 20., 27., 47., 0.21),
    (-64., 91., 15., 18., 56., 0.64),
];

impl Coast<'_> {
    #[inline]
    fn hash(&self, x: i32, z: i32, stream: u64) -> u32 {
        let location = ((x as u32 as u64) << 32) | (z as u32 as u64);
        (mix(location ^ mix(self.seed.wrapping_add(stream))) >> 32) as u32
    }

    fn noise(&self, x: i32, z: i32, scale: i32, stream: u64) -> f32 {
        let i = x.div_euclid(scale);
        let j = z.div_euclid(scale);
        let u = smooth(x.rem_euclid(scale) as f32 / scale as f32);
        let v = smooth(z.rem_euclid(scale) as f32 / scale as f32);
        let n = |dx, dz| self.hash(i + dx, j + dz, stream) as f32 * (2.0 / u32::MAX as f32) - 1.0;
        blend(blend(n(0, 0), n(1, 0), u), blend(n(0, 1), n(1, 1), u), v)
    }

    fn at(&self, x: i32, y: i32, z: i32) -> Block {
        self.world.get(IVec3::new(x, y, z))
    }

    #[inline]
    fn put(&mut self, x: i32, y: i32, z: i32, block: Block) {
        let p = IVec3::new(x, y, z);
        if World::in_bounds(p) {
            // Generation starts with every chunk dirty.
            self.world.blocks[World::index(p)] = block;
        }
    }

    fn fill(&mut self, (x0, y0, z0): (i32, i32, i32), (x1, y1, z1): (i32, i32, i32), block: Block) {
        for y in y0..=y1 {
            for z in z0..=z1 {
                for x in x0..=x1 {
                    self.put(x, y, z, block);
                }
            }
        }
    }

    /// First free cell above ground. Water and foliage sprites do not count.
    fn surface(&self, x: i32, z: i32) -> i32 {
        (1..HEIGHT)
            .rev()
            .find(|&y| self.at(x, y - 1, z).is_solid())
            .unwrap_or(0)
    }

    /// Taper a hillside towards the sea, blending a rounded contour with
    /// steeper columnar basalt when the local cliff factor is high.
    fn elevation(&self, x: i32, z: i32) -> i32 {
        let px = x as f32 + 4.8 * self.noise(x, z, 19, 0) + 2.0 * self.noise(x, z, 6, 1);
        let pz = z as f32 + 4.8 * self.noise(x, z, 21, 2) + 2.0 * self.noise(x, z, 6, 3);
        let mut bed = 18.0 + 4.0 * self.noise(x, z, 23, 4);
        // The turquoise shelf fades to a narrow, deeper shipping channel.
        let shelf = 1.0 - smooth((dist(x, z, 1, 22) - 17.0) / 35.0);
        let channel = smooth((7.0 - (px - 5.0 - pz * 0.13).abs()) / 6.0);
        bed = blend(
            bed,
            28.0 + 1.6 * self.noise(x, z, 8, 5) - 3.6 * channel,
            shelf,
        );
        let mut top = bed;
        for &(cx, cz, rx, rz, h, steep) in ISLANDS {
            let q = ((px - cx) / rx).powi(2) + ((pz - cz) / rz).powi(2);
            if q > 3.0 {
                continue;
            }
            let r = 1.0 - q;
            let relief = if r < 0.0 {
                r * (6.0 + 9.0 * steep)
            } else {
                blend(r, r.sqrt(), steep) * (h - SEA as f32)
            };
            top = top.max(SEA as f32 + relief);
        }
        top += (2.5 * self.noise(x, z, 11, 6) + 1.2 * self.noise(x, z, 4, 7))
            * smooth((top - 25.0) / 16.0);
        top += 0.7 * self.noise(x, z, 2, 8);
        // A flat turnout at the start leads to a graded switchback path.
        let overlook = dist(x, z, 0, 56);
        top = blend(40.0, top, smooth((overlook - 3.0) / 9.0));
        if (35..=55).contains(&z) {
            let (path, ramp) = trail(z);
            let lateral = (x as f32 - path).abs();
            let factor = (1.0 - smooth((lateral - 1.4) / 5.5)) * smooth((z - 35) as f32 / 5.0);
            top = blend(top, ramp, factor);
        }
        // This notch opens right under the overlook, leaving a grassy finger
        // at each side and room for reflections between the pier and beach.
        if (29..55).contains(&z) {
            let (path, _) = trail(z);
            let left = smooth((x as f32 - path - 1.0) / 2.6);
            let right = smooth((12.5 - x as f32) / 6.0);
            let beach = (39.0 + 1.32 * (z - 54) as f32).max(28.0 + self.noise(x, z, 5, 14));
            top = blend(
                top,
                top.min(beach),
                left * right * smooth((z - 29) as f32 / 7.0),
            );
        }
        // The light station stands on a limestone bench with a cliff lip.
        top = blend(37.0, top, smooth((dist(x, z, 22, -3) - 7.0) / 5.0));
        if z > 75 && x > 53 {
            top = blend(42.0, top, smooth((dist(x, z, 72, 95) - 6.0) / 7.0));
        }
        if x > 50 && z < -36 {
            top = trail::mountain_slope(x, z, top);
        }
        top.round().clamp(5.0, 78.0) as i32
    }

    fn bedrock(&mut self) {
        for z in -HALF..HALF {
            for x in -HALF..HALF {
                let top = self.elevation(x, z);
                let beach = 33.65 + self.noise(x, z, 7, 9);
                let stratum = (self.noise(x, z, 18, 10) * 3.0).round() as i32;
                let tide = self.noise(x, z, 5, 11) * 0.7 + self.noise(x, z, 13, 12) * 0.3;
                let grass = if tide > 0.42 || self.noise(x, z, 12, 13) < -0.59 {
                    Moss
                } else {
                    Grass
                };
                for y in 0..top.max(SEA) {
                    let depth = top - y - 1;
                    let block = if y >= top {
                        Water
                    } else if y < 4 {
                        Basalt
                    } else if top as f32 <= beach && depth <= 2 {
                        if tide < -0.42 {
                            Gravel
                        } else if tide > 0.57 {
                            Clay
                        } else if depth == 2 {
                            Sandstone
                        } else {
                            Sand
                        }
                    } else if depth == 0 {
                        if top >= 64 + stratum { Snow } else { grass }
                    } else if depth <= 2 {
                        Dirt
                    } else {
                        match (y + stratum).rem_euclid(21) {
                            0..=2 => Slate,
                            7..=10 if y > 20 => Sandstone,
                            15..=18 => Basalt,
                            _ => Stone,
                        }
                    };
                    self.put(x, y, z, block);
                }
            }
        }
    }

    fn cavern(&mut self, a: (i32, i32, i32), b: (i32, i32, i32), radius: f32, flood: bool) {
        let (dx, dy, dz) = (b.0 - a.0, b.1 - a.1, b.2 - a.2);
        let steps = dx.abs().max(dy.abs()).max(dz.abs()).max(1);
        for i in 0..=steps {
            let cx = a.0 + dx * i / steps;
            let cy = a.1 + dy * i / steps;
            let cz = a.2 + dz * i / steps;
            let r = radius + self.noise(cx, cz, 5, 15) * 0.55;
            let n = r.ceil() as i32;
            for z in -n..=n {
                for x in -n..=n {
                    for y in -n..=n {
                        if (x * x + z * z) as f32 + (y * y) as f32 * 1.2 < r * r {
                            self.put(
                                cx + x,
                                cy + y,
                                cz + z,
                                if flood && cy + y < SEA { Water } else { Air },
                            );
                        }
                    }
                }
            }
        }
    }

    fn caverns(&mut self) {
        // Overland through-cave, with a side passage to the discovery trail.
        self.cavern((-8, 37, 37), (-18, 37, 65), 2.45, true);
        self.cavern((-18, 37, 65), (-26, 36, 90), 3.5, true);
        self.cavern((-26, 36, 90), (-36, 35, 103), 2.6, true);
        self.cavern((-19, 36, 68), (-7, 36, 74), 2.7, false);
        // A raised sill keeps the flooded passage from draining into the
        // lower, dry tunnel when the player digs into either branch.
        self.cavern((35, 22, 81), (36, 36, 64), 2.6, false);
        self.cavern((36, 36, 64), (36, 36, 25), 2.8, true);
        // Saltwater entrances on the western and eastern coasts.
        self.cavern((-28, 33, -4), (-53, 32, -14), 4.3, true);
        self.cavern((-53, 32, -14), (-58, 34, -35), 3.5, true);
        self.cavern((-59, 34, -32), (-69, 35, -11), 2.7, true);
        self.cavern((60, 33, 30), (83, 33, 39), 4.8, true);
        self.cavern((83, 33, 39), (102, 31, 54), 3.9, true);
        self.cavern((19, 29, -27), (28, 32, -7), 3.1, true);
        self.clear_loose_rock();
        // Tiny crystal fans occur only on dry cave floors.
        for &(x, z) in &[
            (-16, 59),
            (-21, 73),
            (-24, 88),
            (-13, 72),
            (36, 50),
            (36, 65),
            (36, 74),
        ] {
            for (dx, dz, h) in [(0, 0, 2), (1, 0, 1), (0, 1, 1)] {
                for y in 8..36 {
                    if self.at(x + dx, y, z + dz) == Air
                        && self.at(x + dx, y - 1, z + dz).is_solid()
                    {
                        self.fill((x + dx, y, z + dz), (x + dx, y + h - 1, z + dz), Crystal);
                        break;
                    }
                }
            }
        }
    }

    fn clear_loose_rock(&mut self) {
        // Where a tunnel grazes a seed-dependent hillside it can detach a
        // thin fragment. Inspect only ceiling cells in the carved layer.
        const DIRECTIONS: [IVec3; 6] = [
            IVec3::X,
            IVec3::NEG_X,
            IVec3::Y,
            IVec3::NEG_Y,
            IVec3::Z,
            IVec3::NEG_Z,
        ];
        let mut fragment = Vec::with_capacity(24);
        for y in 26..=41 {
            for z in -39..=107 {
                for x in -73..=107 {
                    if !self.at(x, y, z).is_solid() || self.at(x, y - 1, z).is_solid() {
                        continue;
                    }
                    fragment.clear();
                    fragment.push(IVec3::new(x, y, z));
                    let mut i = 0;
                    while i < fragment.len() && fragment.len() < 18 {
                        let p = fragment[i];
                        for d in DIRECTIONS {
                            let q = p + d;
                            if self.world.get(q).is_solid() && !fragment.contains(&q) {
                                fragment.push(q);
                            }
                        }
                        i += 1;
                    }
                    if i == fragment.len() {
                        for p in &fragment {
                            self.put(p.x, p.y, p.z, if p.y < SEA { Water } else { Air });
                        }
                    }
                }
            }
        }
    }

    fn sea_arch(&mut self) {
        // Carve an asymmetric pointed arch through weathered basalt. The
        // pilings extend to the sea bed at both ends, leaving a swim-through.
        for x in -34..=-9 {
            for z in -6..=6 {
                let u = (x + 20) as f32;
                let v = z as f32 + self.noise(x, z, 6, 18) * 2.4;
                if v.abs() > 4.5 + self.noise(x, z, 3, 19) * 1.2
                    || ((u.abs() - 8.0).max(0.) / 4.0).powi(2) + (v / 5.0).powi(2) > 1.0
                {
                    continue;
                }
                let cap =
                    (47.0 - 0.25 * u - 0.12 * v * v + self.noise(x, z, 4, 20) * 2.3).round() as i32;
                let base =
                    (42.0 - 0.245 * u * u - 0.055 * v * v + self.noise(x, z, 3, 21)).round() as i32;
                for y in base.max(14)..cap {
                    let vein = self.noise(x + z / 3, y - z / 2, 4, 23);
                    let depth = cap - y;
                    let block = if y == cap - 1 {
                        Grass
                    } else if depth == 2 || (depth <= 5 && vein > 0.34) {
                        Moss
                    } else if y < 34 || vein < -0.49 {
                        Basalt
                    } else if vein < -0.03 || (y + z / 3 + x / 4) % 9 == 0 {
                        Slate
                    } else {
                        Stone
                    };
                    self.put(x, y, z, block);
                }
            }
        }
    }

    fn shore(&mut self) {
        // Low detached skerries break up long cliffs. Each outcrop has its own
        // slope below the waterline instead of standing on a single post.
        for (cx, cz, rx, rz, top) in [
            (-10, 3, 3, 3, 36),
            (-7, 1, 2, 1, 33),
            (-11, 6, 2, 2, 33),
            (-28, 6, 3, 3, 35),
            (-31, 9, 2, 3, 33),
            (-34, 10, 2, 2, 34),
            (-40, 11, 2, 2, 33),
            (11, 5, 3, 2, 34),
            (8, 6, 2, 1, 33),
            (33, 13, 3, 4, 35),
            (29, 17, 2, 2, 33),
            (21, 32, 3, 3, 34),
            (18, 34, 2, 1, 33),
            (43, 22, 4, 3, 36),
            (-68, 5, 4, 4, 35),
        ] {
            for z in cz - rz..=cz + rz {
                for x in cx - rx..=cx + rx {
                    let q = ((x - cx) as f32 / rx as f32).powi(2)
                        + ((z - cz) as f32 / rz as f32).powi(2);
                    let cap = top - (q * 3.8 + self.noise(x, z, 2, 24)).round() as i32;
                    let ground = self.surface(x, z);
                    if q < 1.2 && cap > ground {
                        self.fill((x, ground, z), (x, cap - 2, z), Basalt);
                        let b = if cap >= 35 {
                            Moss
                        } else if self.hash(x, z, 25).is_multiple_of(4) {
                            Stone
                        } else {
                            Slate
                        };
                        self.put(x, cap - 1, z, b);
                    }
                }
            }
        }
    }

    fn waterfall(&mut self) {
        // A spring in a cleft on the west ridge spills over two staggered
        // ledges. Falling cells meet the lagoon directly at sea level.
        for x in -43..=-31 {
            for z in -6..=12 {
                let dx = (x + 37i32).abs();
                let high = 51 - (dx - 3).max(0) * 2 - (z - 6).max(0) * 4;
                let top = high + (self.hash(x, z, 22) % 3) as i32 - 1;
                let ground = self.surface(x, z);
                if top > ground {
                    self.fill((x, ground, z), (x, top - 3, z), Slate);
                    self.fill((x, top - 2, z), (x, top - 1, z), Moss);
                }
                if dx <= 1 && z <= 6 {
                    self.fill((x, 48, z), (x, 66, z), Air);
                    self.put(x, 47, z, Slate);
                    self.put(x, 48, z, Water);
                }
                if dx <= 1 && z >= 7 {
                    let base = if z <= 9 { 40 } else { SEA };
                    self.fill((x, base, z), (x, 66, z), Air);
                    if z <= 9 {
                        self.put(x, 39, z, Slate);
                    }
                    if z == 7 || z == 10 {
                        self.fill((x, base, z), (x, if z == 7 { 48 } else { 40 }, z), Falling);
                    } else if z <= 9 {
                        self.put(x, 40, z, Flow1);
                    } else {
                        self.put(x, 31, z, Water);
                    }
                }
            }
        }
    }
}
