use super::*;

#[derive(Clone, Copy)]
struct Knot {
    p: Vec3,
    r: f32,
}

impl Knot {
    fn new(p: Vec3, r: f32) -> Self {
        Self { p, r }
    }
}

#[derive(Clone, Copy, PartialEq)]
enum Wood {
    Twig,
    Bough,
    Trunk,
}

// The surveyed branch junctions lie on this curve. Interpolating their
// tangents rounds shoulders without moving the fork away from its parent.
fn round_bends(knots: &[Knot], steps: usize) -> Vec<Knot> {
    let mut result = Vec::with_capacity((knots.len() - 1) * steps + 1);
    for i in 0..knots.len() - 1 {
        let a = knots[i];
        let b = knots[i + 1];
        let len = (b.p - a.p).length();
        let ma = ((b.p - knots[i.saturating_sub(1)].p) * 0.5).clamp_length_max(len * 1.1);
        let mb = ((knots[(i + 2).min(knots.len() - 1)].p - a.p) * 0.5).clamp_length_max(len * 1.1);
        for j in 0..steps {
            let t = j as f32 / steps as f32;
            let u = 1. - t;
            let p = a.p * (u * u * (1. + 2. * t))
                + b.p * (t * t * (3. - 2. * t))
                + (ma * u - mb * t) * u * t;
            result.push(Knot::new(p, a.r + (b.r - a.r) * t));
        }
    }
    result.push(*knots.last().unwrap());
    result
}

// Successive rings transport the same frame through each bend. At the root
// collar, downhill flutes reach farther than uphill flutes to meet the soil.
fn limb(g: &mut Geometry, knots: &[Knot], phase: f32, bark: Color, wood: Wood) {
    let count = if wood == Wood::Twig { 8 } else { 16 };
    let steps = if wood == Wood::Twig { 2 } else { 3 };
    let knots = round_bends(knots, steps);
    let mut previous = [vert(Vec3::ZERO, bark, 0.); 16];
    let mut side = horizontal(phase);
    let seat = knots[0].p;
    let level = height(seat.x, seat.z);
    let grain_phase = phase * 0.21;
    let wraps = 2. * (TAU * knots[0].r / 2.5).round().max(1.);
    let mut length = 0.;
    for (j, k) in knots.iter().enumerate() {
        if j > 0 {
            length += (k.p - knots[j - 1].p).length();
        }
        let axis =
            (knots[(j + 1).min(knots.len() - 1)].p - knots[j.saturating_sub(1)].p).normalize();
        side = (side - axis * side.dot(axis)).normalize_or_zero();
        let tangent = axis.cross(side);
        let t = j as f32 / (knots.len() - 1) as f32;
        let station = j as f32 / steps as f32;
        let mut ring = previous;
        for (i, v) in ring[..count].iter_mut().enumerate() {
            let angle = TAU * i as f32 / count as f32;
            let a = angle + 0.12 * (t * 3.7 + phase).sin() + 0.17 * t;
            let n = side * a.cos() + tangent * a.sin();
            let flute = (angle * 5.0 + 2.1 * t + phase).cos();
            let swell = 1.
                + (0.07 + 0.13 * (1. - t).powi(4)) * flute
                + 0.032 * (3. * angle + phase - t).sin();
            let sun = (0.5 + 0.5 * n.dot(vec3(-0.65, 0.27, 0.65))).clamp(0., 1.);
            let face = mix(tint(bark, 0.73), tint(bark, 1.20), sun.powf(0.91));
            let warm = mix(face, rgb(0xb5955e), 0.065 * (1. - t) * sun);
            let mut p = k.p + n * k.r * swell;
            if wood == Wood::Trunk && station < 2.8 {
                let soil_y = height(p.x, p.z);
                if j == 0 {
                    p.y = soil_y - 0.085;
                } else {
                    p.y += (soil_y - level).clamp(-1.1, 0.62) * (1. - smooth(0., 2.78, station));
                }
            }
            *v = vert(p, tint(warm, 1. + 0.054 * flute), 0.);
            v.normal.x = -8.;
            v.uv = vec2(
                i as f32 / count as f32 * wraps + grain_phase,
                length / 1.25 + phase,
            );
        }
        if j > 0 {
            for i in 0..count {
                let next = (i + 1) % count;
                let mut old_edge = previous[next];
                let mut new_edge = ring[next];
                if next == 0 {
                    old_edge.uv.x += wraps;
                    new_edge.uv.x += wraps;
                }
                g.tri([previous[i], old_edge, new_edge]);
                g.tri([previous[i], new_edge, ring[i]]);
            }
        }
        if j + 1 == knots.len() {
            for i in 0..count {
                let mut edge = ring[(i + 1) % count];
                if i + 1 == count {
                    edge.uv.x += wraps;
                }
                let mut cap = vert(k.p, bark, 0.);
                cap.normal.x = -8.;
                cap.uv = (ring[i].uv + edge.uv) * 0.5;
                g.tri([ring[i], edge, cap]);
            }
        }
        previous = ring;
    }
}

// A few secondary twigs grow out past the large crown pads. Alternating
// small leaflets and one terminal leaf interrupt the outline at another scale.
fn canopy_sprig(g: &mut Geometry, p: Vec3, heading: f32, span: f32, greens: Greens, rng: &mut Rng) {
    let dir = horizontal(heading);
    let side = horizontal(heading + PI * 0.5);
    let tip = p + (dir + Vec3::Y * rng.range(-0.40, 0.31)) * span;
    let elbow = p.lerp(tip, 0.54) + Vec3::Y * span * 0.15;
    let twig = mix(greens.deep, rgb(0x79764b), 0.46);
    stem(
        g,
        p,
        elbow,
        vec2(0.020, 0.013) * span,
        twig,
        vec2(0.082, 0.108),
    );
    stem(
        g,
        elbow,
        tip,
        vec2(0.013, 0.006) * span,
        twig,
        vec2(0.108, 0.133),
    );
    let k = 0.39 + 0.21 * dir.dot(horizontal(2.63));
    for i in 0..5 {
        let t = 0.14 + i as f32 * 0.155;
        let start = if t < 0.54 {
            p.lerp(elbow, t / 0.54)
        } else {
            elbow.lerp(tip, (t - 0.54) / 0.46)
        };
        let flip = if i % 2 == 0 { 1. } else { -1. };
        let aim = (dir * rng.range(0.39, 0.91) + side * flip).normalize();
        let len = span * (0.62 - 0.17 * t) * rng.range(0.87, 1.07);
        let end = start + (aim - Vec3::Y * rng.range(0.17, 0.53)) * len;
        leaf(
            g,
            start,
            end,
            LeafShape {
                arch: len * 0.14,
                half_width: len * 0.23,
                roll: rng.range(-0.60, 0.60),
            },
            greens.tone(k + 0.14 * t + rng.range(-0.06, 0.06)),
            vec2(0.086 + 0.045 * t, 0.156),
        );
    }
    leaf(
        g,
        tip,
        tip + (dir - Vec3::Y * 0.36) * span * 0.41,
        LeafShape {
            arch: span * 0.06,
            half_width: span * 0.10,
            roll: rng.range(-0.37, 0.37),
        },
        greens.tone(k + 0.11),
        vec2(0.132, 0.162),
    );
}

#[derive(Clone, Copy)]
struct Greens {
    deep: Color,
    middle: Color,
    sun: Color,
    lobed: bool,
}

impl Greens {
    fn tone(self, facing: f32) -> Color {
        if facing < 0.52 {
            mix(self.deep, self.middle, facing / 0.52)
        } else {
            mix(self.middle, self.sun, (facing - 0.52) / 0.48)
        }
    }
    fn exposed(self, sunlight: f32) -> Self {
        let shade = 1. - sunlight.clamp(0., 1.);
        Self {
            deep: mix(self.deep, rgb(0x477654), shade * 0.33),
            middle: mix(self.middle, self.deep, shade * 0.35),
            sun: mix(self.sun, self.middle, shade * 0.49),
            lobed: self.lobed,
        }
    }
}

// A canopy spray has an irregular shaded heart and three interlocking tiers
// of folded leaves. The low tier hangs below the heart; its points and gaps
// describe the outside edge from underneath as well as from above.
fn spray(g: &mut Geometry, p: Vec3, size: Vec3, greens: Greens, phase: f32, rng: &mut Rng) {
    const AROUND: usize = 9;
    let phase = phase + rng.range(-0.6, 0.6);
    let factor = |a: f32| 1. + 0.13 * (3. * a + phase).sin() + 0.08 * (2. * a - 1.4 * phase).cos();
    let light = |a: f32| horizontal(a).dot(vec3(-0.78, 0., 0.58));
    let sw = 0.087;
    let mut last = [vert(p, greens.deep, sw); AROUND];
    for (j, (y, r)) in [
        (-0.42, 0.11),
        (-0.20, 0.43),
        (0.17, 0.63),
        (0.58, 0.49),
        (0.79, 0.17),
    ]
    .into_iter()
    .enumerate()
    {
        let mut ring = last;
        for (i, v) in ring.iter_mut().enumerate() {
            let a = phase + i as f32 / AROUND as f32 * TAU + (j % 2) as f32 * 0.12;
            let radius = factor(a) * r;
            let h = y + 0.11 * (3. * a + phase).cos() * r;
            let local = vec3(a.cos() * radius, h, a.sin() * radius);
            let k = (0.37 + 0.43 * h + 0.20 * light(a)).clamp(0.04, 0.97);
            *v = vert(p + local * size, greens.tone(k), sw);
        }
        if j > 0 {
            for i in 0..AROUND {
                let n = (i + 1) % AROUND;
                g.tri([last[i], ring[i], ring[n]]);
                g.tri([last[i], ring[n], last[n]]);
            }
        }
        if j == 0 || j == 4 {
            let cap = vert(p + Vec3::Y * size.y * y, greens.tone(0.36 + 0.44 * y), sw);
            for i in 0..AROUND {
                g.tri([cap, ring[i], ring[(i + 1) % AROUND]]);
            }
        }
        last = ring;
    }
    for (tier, count) in [9usize, 8, 6].into_iter().enumerate() {
        let f = tier as f32 * 0.5;
        let turn = phase + tier as f32 * 1.33;
        for i in 0..count {
            let a = turn + TAU * (i as f32 + rng.range(-0.19, 0.19)) / count as f32;
            let skew = a + rng.range(-0.37, 0.36);
            let r = factor(a);
            let petiole =
                p + (horizontal(a) * r * (0.54 - 0.46 * f) + Vec3::Y * (0.15 + 0.73 * f)) * size;
            let tip = p
                + (horizontal(skew) * r * (1.06 - 0.48 * f) * rng.range(0.9, 1.12)
                    + Vec3::Y * (-0.39 + 1.03 * f + rng.range(-0.15, 0.14)))
                    * size;
            let k =
                (0.31 + 0.47 * f + 0.22 * light(a) + rng.range(-0.052, 0.052)).clamp(0.08, 0.99);
            lamina(
                g,
                petiole,
                tip,
                LeafShape {
                    arch: size.y * (0.24 - 0.06 * f),
                    half_width: size.x * rng.range(0.196, 0.258),
                    roll: rng.range(-0.44, 0.44),
                },
                greens.tone(k),
                vec2(sw, sw + rng.range(0.024, 0.052)),
                greens.lobed,
            );
        }
    }
    // Key this separately so adding peripheral leaves does not move the main branches.
    let code = p.x.to_bits().rotate_left(9) ^ p.y.to_bits().rotate_left(17) ^ p.z.to_bits();
    let mut twig_rng = Rng::new(code);
    // Outer leaves roll down the side of the spray. Overlap and openings
    // at the lower shoulder let the shaded inner foliage show through.
    for i in 0..8 {
        let a = phase + (i as f32 + 0.48 + twig_rng.range(-0.22, 0.22)) * TAU / 8.;
        let dir = horizontal(a);
        let start = p + (dir * 0.38 + Vec3::Y * twig_rng.range(0.19, 0.47)) * size;
        let aim = horizontal(a + twig_rng.range(-0.27, 0.32));
        let tip = p
            + (aim * factor(a) * twig_rng.range(0.81, 1.01) - Vec3::Y * twig_rng.range(0.43, 0.75))
                * size;
        let face = (0.30 + 0.23 * light(a) + twig_rng.range(-0.08, 0.09)).clamp(0.07, 0.67);
        lamina(
            g,
            start,
            tip,
            LeafShape {
                arch: size.y * twig_rng.range(0.13, 0.24),
                half_width: size.x * twig_rng.range(0.20, 0.28),
                roll: twig_rng.range(-0.81, 0.74),
            },
            greens.tone(face),
            vec2(0.086, 0.147),
            greens.lobed,
        );
    }
    // The underside carries its own hanging leaves. Their dark overlaps
    // break up the core when the observer looks up from the bank.
    for i in 0..6 {
        let a = phase + (i as f32 + twig_rng.range(-0.22, 0.22)) * TAU / 6.;
        let origin = p + (horizontal(a) * 0.19 - Vec3::Y * 0.49) * size;
        let angle = a + twig_rng.range(-0.33, 0.33);
        let end = p
            + (horizontal(angle) * twig_rng.range(0.72, 0.94)
                - Vec3::Y * twig_rng.range(0.53, 0.73))
                * size;
        let tone =
            greens.tone((0.20 + 0.10 * light(a) + twig_rng.range(-0.047, 0.047)).clamp(0., 0.41));
        lamina(
            g,
            origin,
            end,
            LeafShape {
                arch: -size.y * 0.13,
                half_width: size.x * twig_rng.range(0.17, 0.24),
                roll: twig_rng.range(-0.55, 0.55),
            },
            tone,
            vec2(0.087, 0.126),
            greens.lobed,
        );
    }
    if twig_rng.unit() > 0.24 {
        let a = phase + twig_rng.range(-PI, PI);
        let start = p + (horizontal(a) * 0.71 + Vec3::Y * twig_rng.range(-0.29, 0.15)) * size;
        let span = size.x * twig_rng.range(0.44, 0.73);
        canopy_sprig(g, start, a, span, greens, &mut twig_rng);
    }
}

pub(super) fn tree(g: &mut Geometry, site: Vec2, size: f32, index: usize, rng: &mut Rng) {
    let hero = index == 0;
    let phase = rng.range(-PI, PI);
    let reach = if hero {
        vec3(0.90, 0., -0.23)
    } else if index == 1 {
        vec3(-0.43, 0., -0.62)
    } else {
        horizontal(phase) * rng.range(0.41, 0.77)
    };
    let swivel = vec3(-reach.z, 0., reach.x);
    let base = soil(site) - Vec3::Y * 0.135;
    let stature = if hero {
        1.16
    } else if index == 1 {
        1.17
    } else {
        rng.range(0.94, 1.12)
    };
    let at = |v: Vec3| base + v * vec3(size, size * stature, size);
    let knot = |v: Vec3, r: f32| Knot::new(at(v), r * size);
    let greens = match index % 4 {
        0 => Greens {
            deep: rgb(0x48774a),
            middle: rgb(0x85a847),
            sun: rgb(0xc4cc55),
            lobed: false,
        },
        1 => Greens {
            deep: rgb(0x577c45),
            middle: rgb(0x99b34c),
            sun: rgb(0xd1ce60),
            lobed: true,
        },
        2 => Greens {
            deep: rgb(0x427958),
            middle: rgb(0x77a555),
            sun: rgb(0xb1c66a),
            lobed: true,
        },
        _ => Greens {
            deep: rgb(0x4f7a56),
            middle: rgb(0x8aaf59),
            sun: rgb(0xc4cc6a),
            lobed: false,
        },
    };
    let bark = mix(rgb(0x88634a), rgb(0xa57b50), rng.range(0.24, 0.82));
    let spine = [
        (0.00, 0.00, 0.00, 0.53),
        (0.22, 0.04, -0.02, 0.44),
        (0.62, 0.12, 0.07, 0.32),
        (1.18, 0.16, 0.15, 0.285),
        (1.74, 0.38, 0.13, 0.247),
        (2.31, 0.65, 0.03, 0.215),
        (2.95, 0.72, -0.11, 0.156),
        (3.52, 0.83, -0.07, 0.103),
        (4.12, 1.01, 0.09, 0.043),
    ]
    .map(|(h, x, z, r)| knot(Vec3::Y * h + reach * x + swivel * z, r));
    limb(g, &spine, phase, bark, Wood::Trunk);
    let crown = spine[8].p;
    spray(
        g,
        crown + Vec3::Y * 0.29 * size,
        vec3(1.12, 0.82, 1.07) * size,
        greens,
        phase,
        rng,
    );
    let branches = if hero { 6 } else { 5 };
    for i in 0..branches {
        let f = i as f32 / (branches - 1) as f32;
        let a = phase + i as f32 * 2.40 + rng.range(-0.29, 0.29);
        let dir = horizontal(a);
        let lateral = horizontal(a + PI * 0.5);
        let axial = 2.90 + f * 3.31;
        let idx = axial as usize;
        let from = spine[idx].p.lerp(spine[idx + 1].p, axial.fract());
        let span = rng.range(1.04, 1.49) * (1.03 - 0.18 * f);
        let dir = if hero && dir.dot(vec3(0.88, 0., -0.47)) < 0. {
            dir * 0.74
        } else {
            dir
        };
        let offset =
            |h: f32, x: f32, z: f32| (Vec3::Y * h * stature + dir * x + lateral * z) * size;
        let from_h = (from.y - base.y) / (size * stature);
        let envelope = if hero { 3.28 } else { 3.48 };
        let rise = envelope + f * 0.81 + rng.range(-0.15, 0.14) - from_h;
        let fork = from + offset(rise * 0.49, span * 0.80, 0.12);
        let tip = fork + offset(rise * 0.51, span * 0.38, -0.10);
        let radius = size * (0.228 - 0.088 * f);
        let local_green = greens.exposed(0.38 + 0.51 * f + 0.25 * dir.dot(horizontal(2.55)));
        limb(
            g,
            &[
                Knot::new(from - Vec3::Y * 0.10 * size, radius),
                Knot::new(
                    from + offset(rise * 0.21, span * 0.30, -0.03),
                    radius * 0.78,
                ),
                Knot::new(fork, radius * 0.54),
                Knot::new(fork.lerp(tip, 0.57) + dir * size * 0.04, radius * 0.36),
                Knot::new(tip, size * 0.026),
            ],
            a,
            bark,
            if i < 2 { Wood::Bough } else { Wood::Twig },
        );
        let spread = size * rng.range(0.92, 1.13);
        spray(
            g,
            tip + Vec3::Y * 0.16 * size,
            vec3(1.11, 0.80, 1.03) * spread,
            local_green,
            a,
            rng,
        );
        let elbow = (from + offset(rise * 0.21, span * 0.30, -0.03)).lerp(fork, 0.82);
        let out = elbow
            + offset(
                rise * rng.range(0.30, 0.49),
                rng.range(-0.13, 0.28),
                rng.range(0.53, 0.93) * if i % 2 == 0 { 1. } else { -1. },
            );
        limb(
            g,
            &[
                Knot::new(elbow, radius * 0.51),
                Knot::new(elbow.lerp(out, 0.52) - Vec3::Y * size * 0.06, radius * 0.32),
                Knot::new(out, size * 0.026),
            ],
            a + 1.,
            bark,
            Wood::Twig,
        );
        spray(
            g,
            out + Vec3::Y * 0.14 * size,
            vec3(0.90, 0.70, 0.88) * spread,
            local_green,
            a + 0.9,
            rng,
        );
    }
    // The cut bank has additional erosion-exposed structural roots in bank.rs.
    if !hero {
        for i in 0..5 {
            let a = phase + i as f32 * TAU / 5. + rng.range(-0.18, 0.18);
            let dir = horizontal(a);
            let toe = site + vec2(dir.x, dir.z) * size * rng.range(0.70, 1.08);
            let shoulder = base + dir * size * 0.20 + Vec3::Y * 0.34 * size;
            let mid = site.lerp(toe, 0.61);
            limb(
                g,
                &[
                    Knot::new(shoulder, 0.165 * size),
                    Knot::new(soil(mid) + Vec3::Y * 0.051, 0.122 * size),
                    Knot::new(soil(toe) - Vec3::Y * 0.033, 0.022 * size),
                ],
                a,
                bark,
                Wood::Twig,
            );
        }
    }
}
