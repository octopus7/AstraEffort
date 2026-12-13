//! Keep combat labels clear of world health bars and persistent screen HUD.
//! Smooth changes in label offset while preserving actual camera motion.
use super::*;

#[derive(Clone, Copy)]
struct Area {
    center: Vec2,
    half: Vec2,
}
impl Area {
    fn collision(self, other: Self) -> f32 {
        let d = self.half + other.half - (self.center - other.center).abs();
        d.x.max(0.) * d.y.max(0.)
    }
}
fn place(anchor: Vec2, half: Vec2, screen: Vec2, avoid: &[Area]) -> Vec2 {
    let side = if anchor.x < screen.x * 0.5 { -1. } else { 1. };
    let mut best = f32::INFINITY;
    let mut selected = anchor;
    let pad = half + Vec2::splat(7.);
    let stride = (half.x * 1.6).max(54.) * side;
    for row in [0., -1., 1., -2., 2., -3.] {
        for col in [0., 1., -1., 2.] {
            let shift = vec2(col * stride, row * (half.y * 2. + 5.));
            let center = (anchor + shift).clamp(pad, screen - pad);
            let area = Area { center, half };
            let cost = avoid.iter().map(|&o| area.collision(o)).sum::<f32>() * 400.
                + center.distance_squared(anchor);
            if cost < best {
                best = cost;
                selected = center;
                if best < 0.01 {
                    return center;
                }
            }
        }
    }
    selected
}

impl Hud {
    pub(super) fn combat_text(
        &mut self,
        g: &Game,
        size: Vec2,
        project: impl Fn(Vec3) -> Option<Vec2>,
    ) {
        let words = self.language.strings();
        let mid = size.x * 0.5;
        let boss = g
            .enemies
            .iter()
            .find(|e| e.alive() && e.kind == Kind::Golem);
        let mut avoid = Vec::with_capacity(g.enemies.len() + g.popups.len() + 8);
        avoid.push(Area {
            center: vec2(mid, 50.),
            half: vec2(184., 44.),
        });
        avoid.push(Area {
            center: vec2(132., 53.),
            half: vec2(127., 48.),
        });
        avoid.push(Area {
            center: vec2(size.x - 132., 64.),
            half: vec2(128., 63.),
        });
        avoid.push(Area {
            center: vec2(mid, size.y - 64.),
            half: vec2(212., 55.),
        });
        if g.hits > 0 {
            avoid.push(Area {
                center: vec2(size.x - 136., 351.),
                half: vec2(130., 68.),
            });
        }
        let label_y = if boss.is_some() { 177. } else { 141. };
        if g.banner > 0. && g.started {
            avoid.push(Area {
                center: vec2(mid, label_y),
                half: vec2(177., 29.),
            });
        }
        let face = project(g.hero.p + Vec3::Y * 1.26);
        let head = (234. / g.distance).clamp(25., 86.);
        if let Some(p) = face {
            avoid.push(Area {
                center: p,
                half: vec2(head, head * 1.3),
            });
        }
        if g.hero.role == Role::Elf {
            let drawing = g.hero.swing > 0. && !g.hero.dealt;
            let volley = if drawing && g.hero.stage == 4 {
                g.spirit_choices(4)
            } else {
                Vec::new()
            };
            // Reserve the primary marker first when distant targets overlap.
            let target = volley
                .first()
                .map(|v| v.0)
                .or_else(|| g.spirit_target().map(|e| e.id));
            let ids = target.into_iter().chain(volley.iter().skip(1).map(|v| v.0));
            for (index, id) in ids.enumerate() {
                let primary = index == 0;
                let Some(e) = g.enemies.iter().find(|e| e.id == id) else {
                    continue;
                };
                let Some(q) = project(e.p + Vec3::Y * (e.kind.height() + 0.24)) else {
                    continue;
                };
                let alert = e.wind > 0. && e.kind != Kind::Golem;
                let rise = if alert { 45. } else { 17. };
                let p = q - Vec2::Y * (rise + 1.8 * (g.time * 4.).sin());
                let marker = Area {
                    center: if primary { p - Vec2::Y * 8. } else { p },
                    half: if primary {
                        vec2(14., 12.)
                    } else {
                        Vec2::splat(9.)
                    },
                };
                if p.y < 23.
                    || (boss.is_some() && p.y < 155. && (p.x - mid).abs() < 194.)
                    || avoid.iter().any(|area| marker.collision(*area) > 0.)
                {
                    continue;
                }
                if primary {
                    for s in [-1., 1.] {
                        let end = p + vec2(s * 10., -5.);
                        self.line(p, end, 5., INK, 0.92);
                        self.line(p, end, 2.6, 0x86ffd6, 1.);
                    }
                    let center = p - Vec2::Y * 12.;
                    self.circle(center, 8., INK, 0.83);
                    if drawing {
                        self.arc(center, 8., 2., g.hero.draw_progress(), 0x86ffd6, 1.);
                    }
                    self.diamond(center, 4., GOLD, 1.);
                } else {
                    self.diamond(p, 8., INK, 0.9);
                    self.diamond(p, 6., 0x89eaff, 1.);
                    self.diamond(p, 3., INK, 1.);
                }
                avoid.push(marker);
            }
        }
        for e in g
            .enemies
            .iter()
            .filter(|e| e.alive() && e.kind != Kind::Golem)
        {
            if (e.hp >= e.hp_max && e.wind <= 0.) || e.p.distance(g.hero.p) > 18. {
                continue;
            }
            if let Some(mut p) = project(e.p + Vec3::Y * (e.kind.height() + 0.24)) {
                let w = if e.kind == Kind::Goblin { 52. } else { 87. };
                if let Some(center) = face
                    && (p.x - center.x).abs() < head + w * 0.5
                    && (p.y - center.y).abs() < head
                {
                    if e.wind <= 0. {
                        continue;
                    }
                    p.y = center.y - head - 7.;
                }
                if p.y < 100. {
                    continue;
                }
                self.pill(p, w + 4., 7.5, INK, 0.88);
                self.rect(
                    p.x - w * 0.5,
                    p.y - 1.95,
                    w * e.hp / e.hp_max,
                    4.,
                    0xfa805e,
                    1.,
                );
                let alert = e.wind > 0.;
                if alert {
                    let at = p - Vec2::Y * 21.;
                    self.diamond(at, 13.5, INK, 0.88);
                    self.diamond(at, 11.5, 0xde5128, 1.);
                    self.text("!", at.x, at.y - 0.6, 20., SNOW, 0.5, true, 1.);
                }
                avoid.push(Area {
                    center: p - Vec2::Y * if alert { 13. } else { 0. },
                    half: vec2(w * 0.5 + 4., if alert { 22. } else { 6. }),
                });
            }
        }
        if let Some(e) = boss {
            self.pill(vec2(mid, 112.), 354., 36., INK, 0.83);
            self.label(words.boss, mid, 106., 15., SNOW);
            self.rect(mid - 152., 119., 304., 4., 0x193448, 1.);
            self.rect(mid - 152., 119., 304. * e.hp / e.hp_max, 4., 0xff805f, 1.);
            for i in 1..4 {
                self.rect(mid - 153. + i as f32 * 76., 118., 2., 6., INK, 0.9);
            }
            avoid.push(Area {
                center: vec2(mid, 112.),
                half: vec2(185., 24.),
            });
        }
        self.label_offsets
            .retain(|&id, _| g.popups.iter().any(|n| n.id == id));
        for n in &g.popups {
            let Some(mut p) = project(n.p) else { continue };
            let t = n.time / 0.78;
            let kick = (1. - t * 4.42).max(0.).powi(2);
            let size_px = if n.big { 36. } else { 27. };
            let height = size_px * (1. + 0.29 * kick);
            let damage = n.damage.map(|i| i.to_string());
            let text = damage.as_deref().unwrap_or(words.perfect);
            let half = vec2(
                self.measure(text, size_px, true) * 0.61 + 4.,
                size_px * 0.57,
            );
            let drift = ((p.x - mid) / 75.).clamp(-1., 1.);
            if damage.is_some() {
                p.x += drift * (9. + 19. * t);
            }
            p.y -= 13. + 14. * (1. - kick);
            let target = place(p, half, size, &avoid) - p;
            let (then, offset) = self.label_offsets.entry(n.id).or_insert((n.time, target));
            let dt = n.time - *then;
            // Start at the requested offset after a seek or a hidden HUD.
            *offset = if (0.0..=0.11).contains(&dt) {
                offset.lerp(target, 1. - (-dt * 21.).exp())
            } else {
                target
            };
            *then = n.time;
            let center = p + *offset;
            avoid.push(Area { center, half });
            self.text(
                text,
                center.x,
                center.y,
                height,
                n.color,
                0.5,
                true,
                ((1. - t) * 3.1).min(1.),
            );
        }
        if g.banner > 0. && g.started {
            let name = match g.wave {
                1 => words.meadow,
                2 => words.horde,
                _ => words.awaken,
            };
            let alpha = (g.banner * 2.1).min(1.);
            let offset = self.measure(name, 31., false) * 0.5 + 19.;
            for dir in [-1., 1.] {
                let p = vec2(mid + dir * offset, label_y);
                self.diamond(p, 4.8, GOLD, alpha);
                self.line(
                    p + Vec2::X * dir * 8.,
                    p + Vec2::X * dir * 48.,
                    1.4,
                    GOLD,
                    alpha,
                );
            }
            self.text(name, mid, label_y - 1., 31., SNOW, 0.5, false, alpha);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn simultaneous_numbers_search_for_clear_space() {
        let screen = vec2(1600., 900.);
        let anchor = screen * 0.5;
        let half = vec2(28., 16.);
        let mut occupied = vec![Area {
            center: anchor,
            half: vec2(36., 51.),
        }];
        for _ in 0..6 {
            let center = place(anchor, half, screen, &occupied);
            let area = Area { center, half };
            assert!(occupied.iter().all(|&other| area.collision(other) == 0.));
            occupied.push(area);
        }
    }
}
