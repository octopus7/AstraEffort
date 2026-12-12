//! Keyboard-first collection browser. Search results refer to the original
//! collection and ordinal, so selecting a result preserves page navigation.
use crate::{
    catalog::{Catalog, PAGE, TABS},
    gallery::{Action, stages},
};
use egui::{Pos2, Rect, Vec2, pos2, vec2};
use winit::keyboard::KeyCode as Key;

mod korean;
pub const PROGRAMS: [crate::tour::Program; 3] = [
    crate::tour::Program::Classic,
    crate::tour::Program::Encore,
    crate::tour::Program::Fields,
];

pub const PER_PAGE: usize = 12;
const ROWS: usize = PER_PAGE / 2;
pub struct Entry {
    pub tab: usize,
    pub model: Option<usize>,
    pub label: String,
    pub note: String,
}
pub struct Index {
    pub query: String,
    pub entries: Vec<Entry>,
    pub cursor: usize,
    pub total: usize,
    pub interactive: usize,
    composing_from: Option<usize>,
}

impl Index {
    pub fn new(c: &Catalog, tab: usize) -> Self {
        let mut index = Self {
            query: String::new(),
            entries: Vec::new(),
            cursor: 0,
            total: c.models.len(),
            interactive: c.models.iter().filter(|m| m.interaction.is_some()).count(),
            composing_from: None,
        };
        index.refresh(c);
        index.cursor = tab;
        index
    }
    fn refresh(&mut self, c: &Catalog) {
        self.entries.clear();
        self.cursor = 0;
        let query = self.query.trim().to_ascii_lowercase();
        let localized = query.chars().any(|c| matches!(c,'가'..='힣'|'ㄱ'..='ㅣ'));
        let include = |text: &str| {
            let text = text.to_ascii_lowercase();
            query.split_whitespace().all(|q| text.contains(q))
        };
        for (tab, label) in TABS.iter().enumerate() {
            let names = korean::COLLECTIONS[tab];
            if include(&format!("{label} {names}")) {
                let note = if tab == 0 {
                    "Featured".into()
                } else {
                    format!("{} models", c.groups[tab].len())
                };
                self.entries.push(Entry {
                    tab,
                    model: None,
                    label: if localized {
                        format!("{}  ·  {label}", names.split_whitespace().next().unwrap())
                    } else {
                        (*label).to_owned()
                    },
                    note,
                });
            }
        }
        if query.is_empty() {
            return;
        }
        // Selection reuses the models' canonical entries.
        for (tab, &collection) in TABS.iter().enumerate().skip(1) {
            for (ordinal, id) in c.groups[tab].iter().copied().enumerate() {
                let model = &c.models[id];
                let note = if let Some(stage) = stages(tab).get(ordinal / PAGE) {
                    format!("{collection} / {stage}")
                } else {
                    collection.to_owned()
                };
                let flags = if model.interaction.is_some() {
                    "interactive 조작 작동"
                } else {
                    ""
                };
                let aliases = korean::aliases(&model.name);
                let stage = match stages(tab).get(ordinal / PAGE).copied() {
                    Some("Field") => "밭",
                    Some("Cluster") => "군락",
                    Some("Plant") => "한포기 개체",
                    Some("Plot") => "재배지 밭",
                    Some("Picked") => "수확",
                    _ => "",
                };
                let target = format!(
                    "{} {note} {flags} {} {aliases} {stage}",
                    model.name,
                    korean::COLLECTIONS[tab]
                );
                if include(&target) {
                    self.entries.push(Entry {
                        tab,
                        model: Some(ordinal),
                        label: model.name.clone(),
                        note: if localized {
                            let alias = aliases.split_whitespace().next().unwrap_or(collection);
                            format!("{collection} / {alias}")
                        } else {
                            note
                        },
                    });
                }
            }
        }
        self.entries.sort_by_key(|entry| {
            let name = entry.label.to_ascii_lowercase();
            if name == query {
                0
            } else if name.starts_with(&query) {
                1
            } else if name.contains(&query) {
                2
            } else {
                3
            }
        });
    }
    /// Winit replaces the pending syllable on every preedit. Keep the
    /// byte boundary so a commit never repeats part of the previous syllable.
    pub fn preedit(&mut self, c: &Catalog, text: &str) {
        let start = self.composing_from.unwrap_or(self.query.len());
        self.type_text(c, text);
        self.composing_from = (self.query.len() > start).then_some(start);
    }
    pub fn composing(&self) -> bool {
        self.composing_from.is_some()
    }
    pub fn type_text(&mut self, c: &Catalog, text: &str) {
        if let Some(start) = self.composing_from.take() {
            self.query.truncate(start);
        }
        for ch in text.chars() {
            if self.query.chars().count() >= 32 {
                break;
            }
            if !ch.is_control() && (!self.query.is_empty() || !ch.is_whitespace()) {
                self.query.push(ch);
            }
        }
        self.refresh(c);
    }
    pub fn clear(&mut self, c: &Catalog) {
        self.composing_from = None;
        self.query.clear();
        self.refresh(c);
    }
    pub fn page(&self) -> usize {
        self.cursor / PER_PAGE
    }
    pub fn pages(&self) -> usize {
        self.entries.len().div_ceil(PER_PAGE).max(1)
    }
    pub fn scroll(&mut self, step: isize) {
        if self.entries.is_empty() {
            return;
        }
        self.cursor =
            (self.cursor as isize + step).rem_euclid(self.entries.len() as isize) as usize;
    }
    pub fn goto_page(&mut self, step: isize) {
        let page = (self.page() as isize + step).rem_euclid(self.pages() as isize) as usize;
        self.cursor = page * PER_PAGE;
    }
    pub fn key(&mut self, c: &Catalog, k: Key) -> Option<Action> {
        if self.composing() {
            return None;
        }
        match k {
            Key::Escape => return Some(Action::CloseIndex),
            Key::Enter | Key::NumpadEnter => return Some(Action::Pick(self.cursor)),
            Key::Backspace => {
                self.query.pop();
                self.refresh(c);
            }
            Key::Delete => self.clear(c),
            Key::PageUp => self.goto_page(-1),
            Key::PageDown => self.goto_page(1),
            Key::ArrowUp => self.scroll(-1),
            Key::ArrowDown | Key::Tab => self.scroll(1),
            Key::ArrowLeft | Key::ArrowRight => {
                let dir = if k == Key::ArrowLeft { -1 } else { 1 };
                let i = self.cursor.checked_add_signed(dir * ROWS as isize);
                if let Some(i) = i.filter(|&i| i < self.entries.len()) {
                    self.cursor = i;
                } else if dir > 0 && self.cursor + ROWS >= self.entries.len() {
                    self.cursor = self.entries.len().saturating_sub(1);
                } else {
                    self.cursor = 0;
                }
            }
            Key::Home => self.cursor = 0,
            Key::End => self.cursor = self.entries.len().saturating_sub(1),
            _ => {}
        }
        None
    }
}

/// One layout for pointer picking and painting, including empty searches.
pub struct Panel {
    pub rect: Rect,
    pub input: Rect,
    pub rows: Vec<(usize, Rect)>,
    pub buttons: Vec<(Action, Rect)>,
}
impl Panel {
    pub fn new(size: Vec2, u: f32, idx: &Index) -> Self {
        let rect = Rect::from_center_size(pos2(size.x * 0.5, size.y * 0.5), vec2(900., 574.) * u);
        let at = |x, y| rect.min + vec2(x, y) * u;
        let input = Rect::from_min_max(at(36., 96.), at(864., 149.));
        let mut buttons = vec![(
            Action::CloseIndex,
            Rect::from_center_size(at(838., 50.), vec2(57., 45.) * u),
        )];
        for (i, program) in PROGRAMS.into_iter().enumerate() {
            buttons.push((
                Action::Tour(program),
                Rect::from_center_size(at(482. + 114. * i as f32, 53.), vec2(108., 38.) * u),
            ));
        }
        buttons.push((
            Action::FilterActions,
            Rect::from_center_size(at(620., 534.), vec2(156., 35.) * u),
        ));
        if !idx.query.is_empty() {
            buttons.push((
                Action::ClearSearch,
                Rect::from_center_size(at(837., 123.), vec2(46., 43.) * u),
            ));
        }
        if idx.pages() > 1 {
            for dir in [-1, 1] {
                buttons.push((
                    Action::Browse(dir),
                    Rect::from_center_size(at(800. + dir as f32 * 49., 534.), vec2(32., 40.) * u),
                ));
            }
        }
        let rows = (idx.page() * PER_PAGE..idx.entries.len())
            .take(PER_PAGE)
            .enumerate()
            .map(|(i, slot)| {
                let x = 36. + (i / ROWS) as f32 * 431.;
                let y = 178. + (i % ROWS) as f32 * 52.;
                let r = Rect::from_min_size(at(x, y), vec2(397., 48.) * u);
                buttons.push((Action::Pick(slot), r));
                (slot, r)
            })
            .collect();
        Self {
            rect,
            input,
            rows,
            buttons,
        }
    }
    pub fn hit(&self, p: Pos2) -> Option<Action> {
        if !self.rect.contains(p) {
            return Some(Action::CloseIndex);
        }
        self.buttons
            .iter()
            .find(|(_, r)| r.contains(p))
            .map(|(a, _)| *a)
    }
}

/// Keep the active collection visible as more shelves are added. Widths use
/// the number of letters with extra room for wide capitals and the hit area.
pub fn header(active: usize, width: f32, u: f32) -> Vec<(Action, Rect)> {
    let mid = 45.5 * u;
    let mut items = vec![];
    let mut button = |a, x, w| {
        items.push((
            a,
            Rect::from_center_size(pos2(x * u, mid), vec2(w * u, 52. * u)),
        ))
    };
    let units = width / u;
    let max = (units - 746.).min(896.);
    let tab_width = |i: usize| {
        TABS[i]
            .chars()
            .map(|c| match c {
                'l' | 'i' | 'r' | 't' => 5.3,
                'W' | 'm' | 'M' => 14.,
                _ => 9.2,
            })
            .sum::<f32>()
            + 32.
    };
    let mut lo = active;
    let mut hi = active;
    let mut used = tab_width(active);
    // Keep the extremes steady when selecting a tab near either end.
    loop {
        let before = (lo > 0).then(|| lo - 1);
        let after = (hi + 1 < TABS.len()).then_some(hi + 1);
        let a = if active - lo <= hi - active {
            before.or(after)
        } else {
            after.or(before)
        };
        let Some(i) = a else {
            break;
        };
        if used + tab_width(i) > max {
            break;
        }
        used += tab_width(i);
        lo = lo.min(i);
        hi = hi.max(i);
    }
    // The arrows stay put while the visible labels change width.
    let start = (units - 126. - max) * 0.5;
    button(Action::Index, start + 53., 106.);
    button(
        Action::MoreTabs(-1, (lo + TABS.len() - 1) % TABS.len()),
        start + 126.,
        28.,
    );
    let mut x = start + 140. + (max - used) * 0.5;
    for i in lo..=hi {
        let w = tab_width(i);
        button(Action::Tab(i), x + w * 0.5, w);
        x += w;
    }
    button(
        Action::MoreTabs(1, (hi + 1) % TABS.len()),
        start + 154. + max,
        28.,
    );
    items
}
#[cfg(test)]
mod tests {
    use super::*;
    use crate::gallery::{Gallery, Layout};
    #[test]
    fn every_tab_is_visible_and_clear_of_the_wordmark_and_mode_selector() {
        for units in [1440., 1480., 1560., 1800., 2250., 3400.] {
            for tab in 0..TABS.len() {
                let buttons = header(tab, units, 1.);
                assert!(buttons.iter().any(|(a, _)| *a == Action::Tab(tab)));
                assert!(buttons[0].1.left() > 283.);
                assert!(buttons.last().unwrap().1.right() < units - 244.);
                for pair in buttons.windows(2) {
                    assert!(pair[0].1.right() <= pair[1].1.left() + 1e-3);
                }
            }
        }
    }

    #[test]
    fn filtered_items_jump_to_the_correct_page_and_do_not_duplicate_selection() {
        let c = Catalog::new();
        let mut g = Gallery::new();
        for name in [
            "River oak",
            "Tea blossom",
            "Pocket compass",
            "Map journal",
            "Orchard apple",
        ] {
            g.key(&c, Key::Slash);
            g.index.as_mut().unwrap().type_text(&c, name);
            let list = g.index.as_ref().unwrap();
            let exact = list.entries.iter().filter(|e| e.label == name).count();
            assert_eq!(exact, 1, "{name}");
            assert_eq!(list.entries[0].label, name);
            let (tab, model) = (list.entries[0].tab, list.entries[0].model.unwrap());
            assert_ne!(tab, 0);
            let l = Layout::new(&c, &g, 1440, 900);
            assert_eq!(l.hit(l.center(Action::Pick(0))), Some(Action::Pick(0)));
            assert_eq!(l.hit(Pos2::ZERO), Some(Action::CloseIndex));
            g.key(&c, Key::Enter);
            assert!(g.index.is_none());
            assert_eq!((g.tab, g.focus, g.page), (tab, Some(model), model / PAGE));
            assert_eq!(c.models[c.groups[g.tab][model]].name, name);
        }
        g.key(&c, Key::KeyI);
        g.index.as_mut().unwrap().type_text(&c, "teA CLUSTER");
        g.key(&c, Key::Enter);
        assert_eq!(g.tab, crate::gallery::CROP_TAB);
        assert_eq!(g.focus, Some(PAGE + 1));
        g.key(&c, Key::Slash);
        g.index.as_mut().unwrap().type_text(&c, "nothing like this");
        g.key(&c, Key::Enter);
        assert!(g.index.is_some());
        g.key(&c, Key::Delete);
        assert_eq!(g.index.as_ref().unwrap().entries.len(), TABS.len());
        assert!(!g.key(&c, Key::Escape));
        assert!(g.index.is_none());
        assert_eq!(g.focus, Some(PAGE + 1));
    }

    #[test]
    fn korean_aliases_and_composing_syllables_select_real_models() {
        let c = Catalog::new();
        for model in &c.models {
            assert!(!korean::aliases(&model.name).is_empty(), "{}", model.name);
        }
        let mut i = Index::new(&c, 0);
        i.preedit(&c, "ㄴ");
        i.preedit(&c, "노");
        i.preedit(&c, "녹");
        i.preedit(&c, "");
        i.type_text(&c, "녹");
        i.preedit(&c, "차");
        assert_eq!(i.query, "녹차");
        assert_eq!(i.entries.len(), 3);
        i.type_text(&c, "차");
        assert!(!i.composing());
        assert_eq!(i.query, "녹차");
        i.type_text(&c, "밭");
        assert_eq!(i.entries[0].label, "Tea terraces");
        i.key(&c, Key::Backspace);
        assert_eq!(i.query, "녹차");
        for (query, name) in [
            ("양귀비 밭", "Poppy field"),
            ("인형 뽑기", "Claw machine"),
            ("교통수단 스쿠터", "Postal scooter"),
            ("자작나무", "Silver birch"),
            ("Crops 녹차 군락", "Tea bush"),
        ] {
            i.clear(&c);
            i.type_text(&c, query);
            assert_eq!(i.entries.len(), 1, "{query}");
            assert_eq!(i.entries[0].label, name);
        }
        i.clear(&c);
        i.type_text(&c, "조작");
        assert_eq!(i.entries.len(), i.interactive);
    }
    #[test]
    fn film_and_interaction_controls_in_the_index_are_clickable() {
        let c = Catalog::new();
        let mut g = Gallery::new();
        for program in PROGRAMS {
            g.act(&c, Action::Index);
            for action in [Action::FilterActions, Action::Tour(program)] {
                let layout = Layout::new(&c, &g, 1280, 720);
                let center = layout.center(action);
                assert_eq!(layout.hit(center), Some(action));
                g.act(&c, action);
            }
            assert!(g.index.is_none());
            assert_eq!(g.tour.as_ref().unwrap().program, program);
            g.key(&c, Key::Escape);
        }
    }

    #[test]
    fn paging_and_clicks_reach_every_result() {
        let c = Catalog::new();
        let mut idx = Index::new(&c, 0);
        idx.type_text(&c, "trees");
        assert!(idx.pages() >= 4);
        let count = idx.entries.len();
        let mut seen = 0;
        for page in 0..idx.pages() {
            assert_eq!(page, idx.page());
            let panel = Panel::new(vec2(1440., 900.), 1., &idx);
            for (slot, r) in &panel.rows {
                assert_eq!(*slot, seen);
                assert_eq!(panel.hit(r.center()), Some(Action::Pick(*slot)));
                seen += 1;
            }
            idx.goto_page(1);
        }
        assert_eq!(seen, count);
        assert_eq!(idx.cursor, 0);
        idx.scroll(-1);
        assert_eq!(idx.cursor, count - 1);
        idx.key(&c, Key::Home);
        idx.key(&c, Key::ArrowRight);
        assert_eq!(idx.cursor, ROWS);
    }
}
