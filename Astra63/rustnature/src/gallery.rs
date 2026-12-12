//! The same layout drives the camera viewports, captions and hit testing.
use crate::catalog::{Catalog, MODES, PAGE, TABS};
use crate::index::{Index, Panel, header};
use crate::lighting::Light;
use egui::{Pos2, Rect, pos2, vec2};
use winit::keyboard::KeyCode as Key;

pub const CROP_TAB: usize = 7;
/// Related specimens occupy the same slot on each page of a study.
pub fn stages(tab: usize) -> &'static [&'static str] {
    match TABS[tab] {
        "Crops" => &["Field", "Cluster", "Plant"],
        "Harvest" => &["Plot", "Picked"],
        _ => &[],
    }
}

#[derive(Default)]
pub struct Gallery {
    pub index: Option<Index>,
    pub tab: usize,
    pub page: usize,
    pub focus: Option<usize>, // ordinal in this collection
    pub mode: usize,
    pub light: Light,
    pub compare: bool,
    pub azimuth: f32,
    pub time: f32,
    pub opened: bool,
    pub pose: f32,
    pub holding_pose: bool,
    /// An irreversible sequence (pouring, dispensing) resets on a second
    /// activation instead of playing the liquid backwards.
    pub cycle_seconds: Option<f32>,
    pub paused: bool,
    pub spinning: bool,
    pub hidden: bool,
    pub tour: Option<crate::tour::Tour>,
    pub title: Option<crate::overlay::Title>,
    /// Capture PNGs with straight alpha. Never set on the window surface.
    pub transparent: bool,
    pub yaw: f32,
    pub pitch: f32,
    pub zoom: f32,
    pub pan: egui::Vec2,
}

#[derive(PartialEq, Clone, Copy, Debug)]
pub enum Action {
    Tab(usize),
    Inspect(usize),
    Page(usize),
    Interact,
    Scrub,
    Tour(crate::tour::Program),
    Index,
    StepTab(isize),
    MoreTabs(isize, usize),
    Jump(usize, usize),
    CloseIndex,
    Pick(usize),
    Browse(isize),
    ClearSearch,
    FilterActions,
    Return,
    Prev,
    Next,
    Mode,
    Light,
    Relight(i8),
    Compare,
    ChooseLight(Light),
    Pause,
    Spin,
    Reset,
}

impl Gallery {
    pub fn new() -> Self {
        Self {
            zoom: 1.,
            ..Default::default()
        }
    }
    pub fn comparing(&self) -> bool {
        self.compare && self.focus.is_some()
    }
    pub fn slot_light(&self, slot: usize) -> Light {
        if self.comparing() {
            Light::ALL[slot]
        } else {
            self.light.active(self.mode)
        }
    }
    pub fn action_phase(&self) -> f32 {
        self.pose * self.pose * (3. - 2. * self.pose)
    }
    /// Store the raw timeline fraction, just like --pose. The GPU and
    /// joint clips apply their own easing once, when rendering the sample.
    pub fn seek(&mut self, t: f32) {
        self.pose = t.clamp(0., 1.);
        self.holding_pose = true;
        self.opened = self.pose == 1.;
    }
    pub fn needs_frame(&self) -> bool {
        if let Some(tour) = &self.tour {
            return !tour.paused;
        }
        // Interactions remain responsive while the ambient animation is paused.
        !self.paused
            || (!self.holding_pose
                && if self.opened {
                    self.pose < 1.
                } else {
                    self.pose > 0.
                })
    }
    pub fn advance(&mut self, dt: f32) {
        if let Some(tour) = &mut self.tour {
            tour.advance(dt);
            return;
        }
        let direction = if self.opened { 1. } else { -1. };
        let rate = self.cycle_seconds.map_or(1.64, |seconds| seconds.recip());
        if !self.holding_pose {
            self.pose = (self.pose + dt * direction * rate).clamp(0., 1.);
        }
        if !self.paused {
            self.time += dt;
            if self.spinning {
                self.yaw += dt * 0.36;
            }
        }
    }
    pub fn reset(&mut self) {
        self.yaw = 0.;
        self.pitch = 0.;
        self.pan = egui::Vec2::ZERO;
        self.zoom = 1.;
        self.spinning = false;
    }
    pub fn act(&mut self, c: &Catalog, a: Action) {
        let len = c.groups[self.tab].len();
        if matches!(
            a,
            Action::Inspect(_) | Action::Tab(_) | Action::Return | Action::Page(_)
        ) {
            self.opened = false;
            self.holding_pose = false;
            self.pose = 0.;
            self.cycle_seconds = None;
        }
        match a {
            Action::Tour(program) => {
                self.index = None;
                self.tour =
                    Some(crate::tour::Tour::new(c, false, program).expect("Validated tour"));
            }
            Action::Index => {
                self.index = Some(Index::new(c, self.tab));
                self.hidden = false;
            }
            Action::CloseIndex => self.index = None,
            Action::FilterActions => {
                if let Some(index) = &mut self.index {
                    let active = index.query.eq_ignore_ascii_case("interactive");
                    index.clear(c);
                    if !active {
                        index.type_text(c, "interactive");
                    }
                }
            }
            Action::ClearSearch => {
                if let Some(index) = &mut self.index {
                    index.clear(c);
                }
            }
            Action::Browse(dir) => {
                if let Some(index) = &mut self.index {
                    index.goto_page(dir);
                }
            }
            Action::Pick(n) => {
                if let Some(item) = self.index.as_ref().and_then(|i| i.entries.get(n)) {
                    let (tab, model) = (item.tab, item.model);
                    self.act(c, model.map_or(Action::Tab(tab), |i| Action::Jump(tab, i)));
                }
            }
            Action::MoreTabs(_, tab) => self.act(c, Action::Tab(tab)),
            Action::Jump(tab, ordinal) => {
                self.act(c, Action::Tab(tab));
                self.act(c, Action::Inspect(ordinal));
            }
            Action::StepTab(dir) => {
                let t = (self.tab as isize + dir).rem_euclid(TABS.len() as isize);
                self.act(c, Action::Tab(t as usize));
            }
            Action::Scrub => self.seek(self.pose),
            Action::Interact => {
                if let Some(i) = self.focus
                    && c.models[c.groups[self.tab][i]].interaction.is_some()
                {
                    self.cycle_seconds = c.models[c.groups[self.tab][i]].cycle_seconds;
                    self.holding_pose = false;
                    self.opened = !self.opened;
                    if self.cycle_seconds.is_some() && !self.opened {
                        self.pose = 0.;
                    }
                }
            }
            Action::Tab(t) => {
                self.index = None;
                self.tab = t;
                self.page = 0;
                self.focus = None;
                self.compare = false;
                self.reset();
            }
            Action::Inspect(i) => {
                self.focus = Some(i);
                self.page = i / PAGE;
                self.reset();
            }
            Action::Page(page) => {
                let first = PAGE * page;
                if first < len {
                    self.page = page;
                    if let Some(index) = self.focus {
                        self.focus = Some((first + index % PAGE).min(len - 1));
                    }
                    self.reset();
                }
            }
            Action::Return => {
                self.focus = None;
                self.compare = false;
                self.hidden = false;
                self.reset();
            }
            Action::Prev | Action::Next => {
                let step = if a == Action::Next { 1 } else { -1 };
                let cycle =
                    |i: usize, n: usize| (i as isize + step).rem_euclid(n as isize) as usize;
                if let Some(i) = self.focus {
                    self.act(c, Action::Inspect(cycle(i, len)));
                } else if len > PAGE {
                    self.act(c, Action::Page(cycle(self.page, len.div_ceil(PAGE))));
                } else {
                    self.act(c, Action::Tab(cycle(self.tab, TABS.len())));
                }
            }
            Action::Mode => {
                self.mode = if self.comparing() {
                    // Only the passes that include the light respond to a preset.
                    match self.mode {
                        0 => 2,
                        2 => 5,
                        _ => 0,
                    }
                } else {
                    (self.mode + 1) % MODES.len()
                };
            }
            Action::Compare => {
                if self.focus.is_some() {
                    self.compare = !self.compare;
                    if !matches!(self.mode, 0 | 2 | 5) {
                        self.mode = 0;
                    }
                }
            }
            Action::ChooseLight(preset) => {
                self.light = preset;
                self.compare = false;
            }
            Action::Light => {
                self.light = self.light.next();
                if !matches!(self.mode, 0 | 2 | 5) {
                    self.mode = 0;
                }
            }
            Action::Relight(step) => {
                if !matches!(self.mode, 0 | 2 | 5) {
                    self.mode = 0;
                }
                self.azimuth = (self.azimuth + step as f32 * 15. + 180.).rem_euclid(360.) - 180.;
            }
            Action::Pause => self.paused = !self.paused,
            Action::Spin => {
                self.spinning = !self.spinning;
                if self.spinning {
                    self.paused = false;
                }
            }
            Action::Reset => {
                self.reset();
                self.azimuth = 0.;
            }
        }
    }
    pub fn key(&mut self, c: &Catalog, k: Key) -> bool {
        if let Some(idx) = &mut self.index {
            if let Some(a) = idx.key(c, k) {
                self.act(c, a);
            }
            return false;
        }
        if let Some(tour) = &mut self.tour {
            match k {
                Key::Escape => self.tour = None,
                Key::KeyD | Key::KeyE | Key::KeyG => {
                    let program = match k {
                        Key::KeyE => crate::tour::Program::Encore,
                        Key::KeyG => crate::tour::Program::Fields,
                        _ => crate::tour::Program::Classic,
                    };
                    if tour.program == program {
                        self.tour = None;
                    } else {
                        self.act(c, Action::Tour(program));
                    }
                }
                Key::ArrowLeft | Key::PageUp => tour.step(-1),
                Key::ArrowRight | Key::PageDown => tour.step(1),
                Key::Space => tour.paused = !tour.paused,
                Key::Enter | Key::NumpadEnter => *self = tour.inspect(c),
                _ => {}
            }
            return false;
        }
        let digits = [
            Key::Digit1,
            Key::Digit2,
            Key::Digit3,
            Key::Digit4,
            Key::Digit5,
            Key::Digit6,
            Key::Digit7,
            Key::Digit8,
            Key::Digit9,
        ];
        let a = match k {
            Key::ArrowRight | Key::PageDown => Action::Next,
            Key::ArrowLeft | Key::PageUp => Action::Prev,
            Key::ArrowUp | Key::ArrowDown => {
                let pages = c.groups[self.tab].len().div_ceil(PAGE);
                if pages == 1 {
                    return false;
                }
                let delta = if k == Key::ArrowDown { 1 } else { pages - 1 };
                Action::Page((self.page + delta) % pages)
            }
            Key::KeyD => Action::Tour(crate::tour::Program::Classic),
            Key::KeyE => Action::Tour(crate::tour::Program::Encore),
            Key::KeyG => Action::Tour(crate::tour::Program::Fields),
            Key::KeyI | Key::Slash => Action::Index,
            Key::Tab | Key::BracketRight => Action::StepTab(1),
            Key::BracketLeft => Action::StepTab(-1),
            Key::Enter if self.focus.is_none() => Action::Inspect(self.page * PAGE),
            Key::Escape if self.hidden => {
                self.hidden = false;
                return false;
            }
            Key::Escape if self.comparing() => Action::Compare,
            Key::Escape if self.focus.is_none() => return true,
            Key::Escape | Key::Backspace | Key::Enter => Action::Return,
            Key::Space => Action::Pause,
            Key::KeyC => Action::Compare,
            Key::KeyF => Action::Mode,
            Key::KeyL => Action::Light,
            Key::Comma => Action::Relight(-1),
            Key::Period => Action::Relight(1),
            Key::KeyA => Action::Spin,
            Key::KeyO => Action::Interact,
            Key::Home | Key::KeyR => Action::Reset,
            Key::KeyH => {
                self.hidden = !self.hidden;
                return false;
            }
            key => match digits.iter().position(|k| *k == key) {
                Some(i) => Action::Tab(i),
                None => return false,
            },
        };
        self.act(c, a);
        false
    }
    pub fn wheel(&mut self, c: &Catalog, at: Option<Action>, lines: f32) {
        if self.tour.is_some() {
            return;
        }
        if let Some(idx) = &mut self.index {
            if lines.abs() > 0.001 {
                idx.scroll(if lines > 0. { -1 } else { 1 });
            }
            return;
        }
        if self.focus.is_none() {
            if let Some(Action::Inspect(i)) = at
                && lines > 0.
            {
                self.act(c, Action::Inspect(i));
            }
            return;
        }
        self.zoom = (self.zoom * (lines * 0.12).exp()).clamp(0.38, 7.);
    }
}

pub struct Slot {
    pub id: usize,
    pub index: usize,
    pub rect: Rect,
}

pub struct Layout {
    pub size: egui::Vec2,
    pub unit: f32,
    pub slots: Vec<Slot>,
    pub buttons: Vec<(Action, Rect)>,
    pub index: Option<Panel>,
    pub top: f32,
    pub bottom: f32,
    pub inset: f32,
}

impl Layout {
    pub fn new(c: &Catalog, g: &Gallery, w: u32, h: u32) -> Self {
        let size = vec2(w as f32, h as f32);
        let (w, h) = (size.x, size.y);
        let narrow = w / h < 1.15;
        let unit = (w / 1440.).min(h / 740.).max((w / 1800.).min(h / 840.));
        let u = unit;
        let inset = 52. * u;
        let top = if g.hidden { 0. } else { 91. * u };
        let bottom = h - if g.hidden { 0. } else { 69. * u };
        let mut buttons = if g.hidden {
            vec![]
        } else {
            header(g.tab, w, u)
        };
        let index = g.index.as_ref().map(|i| Panel::new(size, u, i));
        let mut slots = vec![];
        let mut btn = |action: Action, x, y, bw, bh| {
            buttons.push((action, Rect::from_center_size(pos2(x, y), vec2(bw, bh))))
        };
        let group = &c.groups[g.tab];
        if !g.hidden {
            let mid = top * 0.5;
            btn(
                Action::Tour(crate::tour::Program::Classic),
                inset + 124. * u,
                mid,
                248. * u,
                54. * u,
            );
            btn(Action::Mode, w - inset - 122. * u, mid, 133. * u, 40. * u);
            btn(Action::Pause, w - inset - 19. * u, mid, 39. * u, 40. * u);
            if let Some(index) = g.focus {
                if c.models[group[index]].interaction.is_some() {
                    btn(
                        Action::Interact,
                        inset + 74. * u,
                        top + 328. * u,
                        148. * u,
                        42. * u,
                    );
                    btn(
                        Action::Scrub,
                        inset + 74. * u,
                        top + 374. * u,
                        148. * u,
                        34. * u,
                    );
                }
                if g.tab == 0 {
                    let (tab, ordinal) = c.location(group[index]);
                    let y = if c.models[group[index]].interaction.is_some() {
                        427.
                    } else {
                        322.
                    };
                    btn(
                        Action::Jump(tab, ordinal),
                        inset + 88. * u,
                        top + y * u,
                        176. * u,
                        38. * u,
                    );
                }
                let y = if c.models[group[index]].interaction.is_some() {
                    432.
                } else {
                    326.
                };
                for i in 0..stages(g.tab).len() {
                    btn(
                        Action::Page(i),
                        inset + (32. + i as f32 * 71.) * u,
                        top + y * u,
                        69. * u,
                        35. * u,
                    );
                }
                let has_link = g.tab == 0 || !stages(g.tab).is_empty();
                btn(
                    Action::Compare,
                    inset + 95. * u,
                    top + (y + if has_link { 69. } else { 0. }) * u,
                    190. * u,
                    42. * u,
                );
                btn(
                    Action::Return,
                    inset + 62. * u,
                    top + 45. * u,
                    138. * u,
                    43. * u,
                );
            }
            let y = (bottom + h) * 0.5;
            btn(Action::Spin, inset + 572. * u, y, 126. * u, 39. * u);
            btn(Action::Reset, inset + 702. * u, y, 102. * u, 39. * u);
            btn(Action::Light, inset + 832. * u, y, 128. * u, 40. * u);
            for step in [-1, 1] {
                btn(
                    Action::Relight(step),
                    inset + (964. + 45. * step as f32) * u,
                    y,
                    31. * u,
                    39. * u,
                );
            }
            btn(Action::Prev, w - inset - 136. * u, y, 42. * u, 42. * u);
            btn(Action::Next, w - inset - 17. * u, y, 42. * u, 42. * u);
        }
        if let Some(i) = g.focus {
            let pad = if g.hidden { 0. } else { 12. * u };
            let rect = Rect::from_min_max(pos2(0., top + pad), pos2(w, bottom - pad));
            if g.comparing() {
                let start = if g.hidden {
                    pos2(0., 0.)
                } else {
                    pos2(366. * u, top + 22. * u)
                };
                let end = if g.hidden {
                    size.to_pos2()
                } else {
                    pos2(w - inset, bottom - 22. * u)
                };
                // Preserve half-pixels in unlabelled output so the last row and
                // column stay covered when the capture dimensions are odd.
                let half = (end - start) * 0.5;
                let cell = if g.hidden { half } else { half.floor() };
                let first = start.round();
                for (n, light) in Light::ALL.into_iter().enumerate() {
                    let offset = vec2((n % 2) as f32, (n / 2) as f32) * cell;
                    let rect = Rect::from_min_size(first + offset, cell);
                    slots.push(Slot {
                        id: group[i],
                        index: i,
                        rect,
                    });
                    if !g.hidden {
                        buttons.push((Action::ChooseLight(light), rect));
                    }
                }
            } else {
                slots.push(Slot {
                    id: group[i],
                    index: i,
                    rect,
                });
            }
        } else {
            let cols = if narrow { 2 } else { 4 };
            let rows = PAGE / cols;
            let pad = ((w - h * 2.4) * 0.5).max(26. * u);
            let dy = if g.hidden { 0. } else { 12. * u };
            let cell = vec2(
                (w - 2. * pad) / cols as f32,
                (bottom - top - 2. * dy) / rows as f32,
            );
            let caption = if g.hidden { 0. } else { 53. * u };
            for (i, &id) in group.iter().enumerate().skip(g.page * PAGE).take(PAGE) {
                let j = i % PAGE;
                let start = pos2(pad, top + dy) + cell * vec2((j % cols) as f32, (j / cols) as f32);
                let rect = Rect::from_min_size(start, cell - vec2(0., caption));
                slots.push(Slot { id, index: i, rect });
                buttons.push((Action::Inspect(i), Rect::from_min_size(start, cell)));
            }
        }
        Self {
            size,
            unit,
            slots,
            buttons,
            index,
            top,
            bottom,
            inset,
        }
    }
    pub fn track(&self) -> Option<(Pos2, Pos2)> {
        let (_, r) = self.buttons.iter().find(|(a, _)| *a == Action::Scrub)?;
        let margin = vec2(7. * self.unit, 0.);
        Some((r.left_center() + margin, r.right_center() - margin))
    }
    pub fn hit(&self, p: Pos2) -> Option<Action> {
        if let Some(index) = &self.index {
            return index.hit(p);
        }
        self.buttons
            .iter()
            .find(|(_, r)| r.contains(p))
            .map(|&(a, _)| a)
    }
    pub fn center(&self, a: Action) -> Pos2 {
        self.index
            .iter()
            .flat_map(|p| p.buttons.iter())
            .chain(self.buttons.iter())
            .find(|(k, _)| *k == a)
            .unwrap()
            .1
            .center()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_action_can_be_held_then_resumed_without_pausing_the_studio() {
        let c = Catalog::new();
        let mut gallery = Gallery::new();
        for (id, m) in c.models.iter().enumerate() {
            if m.interaction.is_none() {
                continue;
            }
            let (t, i) = c.location(id);
            gallery.act(&c, Action::Jump(t, i));
            let l = Layout::new(&c, &gallery, 1280, 720);
            let (a, b) = l.track().unwrap();
            for p in [a, b, l.center(Action::Scrub)] {
                assert_eq!(l.hit(p), Some(Action::Scrub));
            }
            let time = gallery.time;
            gallery.seek(0.375);
            gallery.advance(1.);
            assert!(gallery.time > time && gallery.pose == 0.375);
            gallery.paused = true;
            assert!(!gallery.needs_frame());
            gallery.act(&c, Action::Interact);
            gallery.advance(9.);
            assert!(gallery.opened && gallery.pose == 1.);
            gallery.seek(1.);
            gallery.act(&c, Action::Interact);
            gallery.advance(9.);
            assert_eq!(gallery.pose, 0.);
            gallery.paused = false;
            gallery.act(&c, Action::Return);
            assert!(!gallery.holding_pose);
        }
    }
    #[test]
    fn comparing_shares_the_subject_and_preserves_the_inspection() {
        let c = Catalog::new();
        let mut g = Gallery::new();
        g.key(&c, Key::KeyC);
        assert!(!g.comparing());
        g.act(&c, Action::Inspect(2));
        g.act(&c, Action::Interact);
        g.advance(0.18);
        let phase = g.pose;
        g.yaw = 0.91;
        g.mode = 4;
        g.key(&c, Key::KeyC);
        assert!(g.comparing() && g.mode == 0);
        for (w, h) in [(1280, 800), (335, 704), (1801, 643), (853, 633)] {
            let l = Layout::new(&c, &g, w, h);
            assert_eq!(l.slots.len(), 4);
            assert_eq!(l.hit(l.center(Action::Compare)), Some(Action::Compare));
            assert_eq!(l.hit(l.center(Action::Interact)), Some(Action::Interact));
            for (index, light) in Light::ALL.into_iter().enumerate() {
                let view = &l.slots[index];
                assert_eq!(view.id, c.groups[0][2]);
                assert_eq!(view.rect.size(), l.slots[0].rect.size());
                assert_eq!(g.slot_light(index), light);
                let button = Action::ChooseLight(light);
                assert_eq!(l.hit(view.rect.center()), Some(button));
            }
        }
        for i in [2, 5, 0] {
            g.key(&c, Key::KeyF);
            assert_eq!(g.mode, i);
        }
        g.act(&c, Action::ChooseLight(Light::Sunset));
        assert!(!g.comparing() && g.light == Light::Sunset);
        assert_eq!((g.focus, g.pose, g.yaw), (Some(2), phase, 0.91));
        g.key(&c, Key::KeyC);
        g.key(&c, Key::ArrowRight);
        assert!(g.comparing() && g.focus == Some(3));
        g.key(&c, Key::Escape);
        assert!(!g.comparing() && g.focus == Some(3));
        g.key(&c, Key::Escape);
        assert!(g.focus.is_none());
    }

    #[test]
    fn selection_link_reopens_the_same_model() {
        let c = Catalog::new();
        let mut g = Gallery::new();
        for (index, &id) in c.groups[0].iter().enumerate() {
            g.act(&c, Action::Tab(0));
            g.act(&c, Action::Inspect(index));
            let l = Layout::new(&c, &g, 860, 540);
            let (t, i) = c.location(id);
            let jump = Action::Jump(t, i);
            assert_eq!(l.hit(l.center(jump)), Some(jump));
            g.act(&c, jump);
            assert_eq!(g.tab, t);
            assert_eq!(g.focus, Some(i));
            assert_eq!(c.groups[g.tab][i], id);
        }
    }
    #[test]
    fn activity_tracks_only_the_selected_model() {
        let c = Catalog::new();
        let mut g = Gallery::new();
        let mut checked = 0;
        for tab in 0..TABS.len() {
            g.act(&c, Action::Tab(tab));
            g.key(&c, Key::KeyO);
            assert!(!g.opened);
            for (index, id) in c.groups[tab].iter().copied().enumerate() {
                g.act(&c, Action::Inspect(index));
                let l = Layout::new(&c, &g, 1440, 900);
                let action = c.models[id].interaction.is_some();
                assert_eq!(
                    l.buttons.iter().any(|(a, _)| *a == Action::Interact),
                    action
                );
                g.key(&c, Key::KeyO);
                assert_eq!(g.opened, action);
                if !action {
                    continue;
                }
                checked += 1;
                g.paused = true;
                assert!(g.needs_frame());
                g.advance(0.3);
                assert!((0. ..1.).contains(&g.action_phase()) && g.action_phase() > 0.);
                let button = l.center(Action::Interact);
                let hit = l.hit(button).unwrap();
                assert_eq!(hit, Action::Interact);
                g.act(&c, hit);
                g.advance(0.6);
                assert_eq!(g.pose, 0.);
                g.act(&c, hit);
                if let Some(duration) = c.models[id].cycle_seconds {
                    g.advance(duration * 0.5);
                    assert!((g.action_phase() - 0.5).abs() < 1e-5);
                    g.advance(duration * 0.501);
                } else {
                    g.advance(1.);
                }
                assert_eq!(g.pose, 1.);
                assert!(!g.needs_frame());
                g.act(&c, Action::Next);
                assert!(!g.opened && g.pose == 0.);
            }
        }
        assert!(checked >= 5);
    }
    #[test]
    fn navigation_and_hit_testing_agree() {
        let c = Catalog::new();
        let mut g = Gallery::new();
        for (t, name) in TABS.into_iter().enumerate() {
            g.act(&c, Action::Tab(t));
            let pages = c.groups[t].len().div_ceil(PAGE);
            for page in 0..pages {
                assert_eq!(g.page, page);
                for (w, h) in [(1440, 900), (860, 560), (1024, 1200), (2560, 900)] {
                    let l = Layout::new(&c, &g, w, h);
                    assert_eq!(l.slots.len(), PAGE.min(c.groups[t].len() - page * PAGE));
                    for slot in &l.slots {
                        assert!(slot.rect.is_positive());
                        assert_eq!(l.hit(slot.rect.center()), Some(Action::Inspect(slot.index)));
                        assert_eq!(c.groups[t][slot.index], slot.id);
                    }
                }
                if !stages(t).is_empty() {
                    assert_eq!(pages, stages(t).len(), "{name}");
                    for slot in 0..PAGE {
                        g.act(&c, Action::Inspect(page * PAGE + slot));
                        let l = Layout::new(&c, &g, 1440, 900);
                        for (k, _) in stages(t).iter().enumerate() {
                            let action = Action::Page(k);
                            let hit = l.hit(l.center(action)).unwrap();
                            assert_eq!(hit, action);
                            g.act(&c, hit);
                            assert_eq!(g.focus, Some(k * PAGE + slot));
                        }
                        assert!(!g.key(&c, Key::ArrowDown));
                        assert_eq!(g.focus, Some(slot));
                        assert!(!g.key(&c, Key::ArrowUp));
                        assert_eq!(g.focus, Some((pages - 1) * PAGE + slot));
                    }
                }
                g.act(&c, Action::Inspect(page * PAGE));
                g.act(&c, Action::Prev);
                g.act(&c, Action::Next);
                assert_eq!(g.focus, Some(page * PAGE));
                assert!(!g.key(&c, Key::Escape));
                assert_eq!(g.focus, None);
                assert_eq!(g.page, page);
                g.act(&c, Action::Next);
            }
        }
    }
}
