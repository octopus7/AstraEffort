use super::*;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum RosterAction {
    Select(Role),
    Show(Demo),
    Reset,
    Begin,
    Language,
    Back,
}

const TILE: f32 = 116.;
const ACCENT: u32 = 0x8bf4ce;

fn tile(size: Vec2, role: Role) -> Vec2 {
    vec2(
        size.x * 0.5 + if role == Role::Knight { -80. } else { 80. },
        size.y - 112.,
    )
}

fn details(size: Vec2) -> Vec2 {
    vec2(
        (size.x * 0.5 + 454.).min(size.x - 322.),
        size.y * 0.5 - 203.,
    )
}
fn row(size: Vec2, i: usize) -> Vec2 {
    details(size) + vec2(137., 181. + i as f32 * 55.)
}

fn begin(size: Vec2) -> Vec2 {
    vec2(size.x - 192., size.y - 94.)
}

impl Hud {
    pub fn roster_at(cursor: Vec2, w: u32, h: u32) -> Option<RosterAction> {
        if w == 0 || h == 0 {
            return None;
        }
        let size = Self::canvas(w, h);
        let p = cursor * size / vec2(w as f32, h as f32);
        let over = |center: Vec2, half: Vec2| (p - center).abs().cmple(half).all();
        for role in [Role::Knight, Role::Elf] {
            if over(tile(size, role) + vec2(0., 13.), vec2(66., 79.)) {
                return Some(RosterAction::Select(role));
            }
        }
        for (i, action) in Demo::ALL.into_iter().enumerate() {
            if over(row(size, i), vec2(139., 23.)) {
                return Some(RosterAction::Show(action));
            }
        }
        if over(vec2(296., size.y - 95.), vec2(81., 19.)) {
            Some(RosterAction::Reset)
        } else if over(begin(size), vec2(138., 34.)) {
            Some(RosterAction::Begin)
        } else if over(vec2(size.x - 122., 62.), vec2(78., 23.)) {
            Some(RosterAction::Language)
        } else if over(vec2(113., size.y - 60.), vec2(65., 21.)) {
            Some(RosterAction::Back)
        } else {
            None
        }
    }

    fn portrait(&mut self, p: Vec2, role: Role, active: bool) {
        let hover = self.roster_hover == Some(RosterAction::Select(role));
        let accent = if active {
            GOLD
        } else if hover {
            SKY
        } else {
            0x96acbc
        };
        let r = TILE * 0.5;
        let at = |x, y| p + vec2(x, y);
        self.rect(
            p.x - r - 5.,
            p.y - r - 5.,
            TILE + 10.,
            TILE + 10.,
            INK,
            0.95,
        );
        let pad = if active { 4. } else { 1.5 };
        self.rect(
            p.x - r - pad,
            p.y - r - pad,
            TILE + 2. * pad,
            TILE + 2. * pad,
            accent,
            1.,
        );
        let index = if role == Role::Knight { 0. } else { 1. };
        let corner = |x: f32, y: f32| Ink {
            p: at((x - 0.5) * TILE, (y - 0.5) * TILE).extend(0.).into(),
            uv: [
                4. + (index * 384. + 0.5 + x * 383.) / 768.,
                (0.5 + y * 383.) / 384.,
            ],
            color: color(if active || hover { 0xffffff } else { 0xb4c2d6 }, 1.),
        };
        quad(
            &mut self.ink,
            corner(0., 0.),
            corner(1., 0.),
            corner(1., 1.),
            corner(0., 1.),
        );
        if active {
            for s in [-1., 1.] {
                self.diamond(at(s * (r + 3.), 0.), 6., GOLD, 1.);
            }
            self.diamond(at(0., -r - 7.), 10., GOLD, 1.);
            self.diamond(at(0., -r - 7.), 5., INK, 1.);
        }
        let key = at(2. - r, 2. - r);
        self.diamond(key, 16., INK, 1.);
        self.diamond(key, 14., accent, 1.);
        self.diamond(key, 12., INK, 1.);
        self.text(
            if role == Role::Knight { "1" } else { "2" },
            key.x,
            key.y - 1.,
            15.,
            SNOW,
            0.5,
            true,
            1.,
        );
        let t = self.language.strings();
        self.label(
            if role == Role::Knight {
                t.knight
            } else {
                t.elf
            },
            p.x,
            p.y + 82.,
            18.,
            if active { GOLD } else { SNOW },
        );
    }

    pub(super) fn roster(&mut self, g: &Game, size: Vec2) {
        let t = self.language.strings();
        let center = size * 0.5;
        let (w, h) = (size.x, size.y);
        let elf = g.hero.role == Role::Elf;
        let accent = if elf { ACCENT } else { SKY };
        // Edge gradients leave the live model and its contact shadow unobstructed.
        let shade = |x, y, alpha| pixel(vec2(x, y), color(0x061a32, alpha));
        quad(
            &mut self.ink,
            shade(0., 0., 0.93),
            shade(w, 0., 0.93),
            shade(w, 194., 0.),
            shade(0., 194., 0.),
        );
        quad(
            &mut self.ink,
            shade(0., h - 276., 0.),
            shade(w, h - 276., 0.),
            shade(w, h - 120., 0.90),
            shade(0., h - 120., 0.90),
        );
        quad(
            &mut self.ink,
            shade(0., h - 120., 0.90),
            shade(w, h - 120., 0.90),
            shade(w, h, 0.99),
            shade(0., h, 0.99),
        );
        let side = (w * 0.82).min(center.x + 474.);
        quad(
            &mut self.ink,
            shade(center.x + 182., 0., 0.),
            shade(side, 0., 0.53),
            shade(side, h, 0.53),
            shade(center.x + 182., h, 0.),
        );
        self.rect(side, 0., w - side, h, 0x061a32, 0.53);
        let mark = vec2(67., 63.);
        for sign in [-1., 1.] {
            let end = mark + vec2(sign * 20., -12.);
            self.tri(
                mark + vec2(0., 9.),
                end,
                mark + vec2(sign * 6., -7.),
                accent,
                1.,
            );
            self.tri(
                mark + vec2(0., 9.),
                end,
                mark + vec2(sign * 13., 6.),
                0x468db9,
                1.,
            );
        }
        self.diamond(mark - Vec2::Y * 9., 4.8, GOLD, 1.);
        self.text("Azureleaf", 97., 61., 28., GOLD, 0., true, 1.);
        let title = self.measure(t.choose_hero, 34., true);
        for s in [-1., 1.] {
            let p = vec2(center.x + s * (title * 0.5 + 25.), 63.);
            self.diamond(p, 5., GOLD, 1.);
            self.line(p, p + Vec2::X * s * 83., 1.3, GOLD, 0.83);
        }
        self.text(t.choose_hero, center.x, 61., 34., SNOW, 0.5, true, 1.);
        let lang = vec2(w - 122., 62.);
        self.pill(
            lang,
            156.,
            44.,
            if self.roster_hover == Some(RosterAction::Language) {
                0x245c76
            } else {
                INK
            },
            0.85,
        );
        self.label("F7", lang.x - 47., lang.y - 1., 16., GOLD);
        self.label(self.language.native(), lang.x + 17., lang.y - 1., 18., SNOW);
        let Vec2 { x, y } = details(size);
        self.diamond(vec2(x + 6., y), 6., accent, 1.);
        self.text(
            if elf { t.ranged } else { t.melee },
            x + 23.,
            y - 1.,
            19.,
            accent,
            0.,
            false,
            1.,
        );
        let name = if elf { t.elf } else { t.knight };
        let title_size = 44. * ((w - x - 34.) / self.measure(name, 44., true)).min(1.);
        self.text(name, x, y + 57., title_size, SNOW, 0., true, 1.);
        self.rect(x, y + 99., 272., 1.5, GOLD, 0.82);
        self.diamond(vec2(x + 274., y + 99.), 4., GOLD, 1.);
        self.text(t.try_action, x, y + 132., 17., GOLD, 0., false, 1.);
        let moves = [
            ("J", if elf { t.spirit } else { t.slashes }),
            ("K", t.guard),
            ("E", if elf { t.volley } else { t.burst }),
        ];
        for (i, (key, desc)) in moves.into_iter().enumerate() {
            let p = row(size, i);
            let action = Demo::ALL[i];
            let selected = g.showcase.action == Some(action);
            let hover = self.roster_hover == Some(RosterAction::Show(action));
            let edge = if selected {
                accent
            } else if hover {
                GOLD
            } else {
                0x9abfd3
            };
            self.pill(
                p,
                278.,
                46.,
                edge,
                if hover || selected { 1. } else { 0.38 },
            );
            self.pill(
                p,
                275.,
                43.,
                if selected {
                    0x205c6f
                } else if hover {
                    0x245373
                } else {
                    0x102a42
                },
                0.95,
            );
            self.circle(
                p - Vec2::X * 114.,
                15.5,
                if selected { 0x12354c } else { 0x35546b },
                1.,
            );
            self.label(key, p.x - 114., p.y - 1., 17., GOLD);
            self.text(desc, p.x - 85., p.y - 1., 18., SNOW, 0., false, 1.);
            let icon = p + Vec2::X * 112.;
            if selected {
                for i in -1..=1 {
                    let d = vec2(4.4 * i as f32, 0.);
                    let h = Vec2::Y * (5.5 + 3.5 * (g.time * 17. + i as f32 * 1.8).sin());
                    self.line(icon + d - h, icon + d + h, 2.3, accent, 1.);
                }
            } else {
                self.tri(
                    icon + vec2(-4., -6.),
                    icon + vec2(6., 0.),
                    icon + vec2(-4., 6.),
                    edge,
                    1.,
                );
            }
        }
        for role in [Role::Knight, Role::Elf] {
            self.portrait(tile(size, role), role, g.hero.role == role);
        }
        self.text(t.pick_hint, 54., h - 132., 18., SNOW, 0., false, 1.);
        self.text(t.zoom_hint, 54., h - 96., 17., 0xc3e3ee, 0., false, 1.);
        self.label(
            t.reset_view,
            296.,
            h - 96.,
            16.,
            if self.roster_hover == Some(RosterAction::Reset) {
                GOLD
            } else {
                SKY
            },
        );
        self.text(
            if self.returning { t.back } else { t.quit },
            54.,
            h - 62.,
            17.,
            if self.roster_hover == Some(RosterAction::Back) {
                GOLD
            } else {
                0xbdd6e6
            },
            0.,
            false,
            1.,
        );
        let button = begin(size);
        self.pill(button, 276., 68., GOLD, 1.);
        self.pill(
            button,
            272.,
            64.,
            if self.roster_hover == Some(RosterAction::Begin) {
                0x287d90
            } else {
                0x144968
            },
            1.,
        );
        self.diamond(button - Vec2::X * 108., 5.4, GOLD, 1.);
        self.label(
            if self.returning { t.new_run } else { t.begin },
            button.x - 23.,
            button.y - 2.,
            23.,
            SNOW,
        );
        self.label("Enter", button.x + 79., button.y - 1., 16., GOLD);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn portraits_and_play_button_match_after_resize() {
        for (w, h) in [(1440, 810), (960, 540), (960, 1180), (2400, 900)] {
            let size = Hud::canvas(w, h);
            let at = |point: Vec2| Hud::roster_at(point * vec2(w as f32, h as f32) / size, w, h);
            for role in [Role::Knight, Role::Elf] {
                assert_eq!(at(tile(size, role)), Some(RosterAction::Select(role)));
            }
            assert_eq!(at(begin(size)), Some(RosterAction::Begin));
            assert_eq!(at(size * 0.5), None);
            for (i, action) in Demo::ALL.into_iter().enumerate() {
                assert_eq!(at(row(size, i)), Some(RosterAction::Show(action)));
            }
            assert_eq!(at(vec2(296., size.y - 95.)), Some(RosterAction::Reset));
        }
    }
}
