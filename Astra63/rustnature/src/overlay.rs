//! Flat captions and navigation drawn over the same GPU target for interactive
//! use and PNG output. Windows fonts are opened locally, never redistributed.
use crate::{
    catalog::{MODES, PAGE, TABS},
    gallery::{Action, Gallery, Layout, stages},
};
mod browser;
mod theme;
mod title;
use egui::{
    Align2, Color32 as Color, FontData, FontDefinitions, FontFamily, FontId, Painter, Pos2, Rect,
    Shape, Stroke, StrokeKind, pos2, vec2,
};
use egui_wgpu::ScreenDescriptor;
use std::path::PathBuf;
pub use title::Title;
use wgpu::{CommandEncoder, Device, Queue, TextureFormat, TextureView};

pub struct Overlay {
    ctx: egui::Context,
    gpu: egui_wgpu::Renderer,
}

pub struct Info<'a> {
    pub name: &'a str,
    pub triangles: u32,
    pub materials: u32,
    pub size: glam::Vec3,
    pub interaction: Option<[&'static str; 2]>,
}
pub struct Labels<'a> {
    pub g: &'a Gallery,
    pub l: &'a Layout,
    pub mouse: Option<Pos2>,
    pub info: &'a [Info<'a>],
    pub total: usize,
}

impl Overlay {
    pub fn new(d: &Device, format: TextureFormat) -> Self {
        let ctx = egui::Context::default();
        let mut fonts = FontDefinitions::default();
        let dir = PathBuf::from(std::env::var_os("WINDIR").unwrap_or_else(|| "C:/Windows".into()))
            .join("Fonts");
        // Fall back to a local system font for Hangul without changing Latin metrics.
        if let Ok(bytes) = std::fs::read(dir.join("malgun.ttf")) {
            fonts
                .font_data
                .insert("hangul".into(), FontData::from_owned(bytes).into());
            fonts
                .families
                .get_mut(&FontFamily::Proportional)
                .unwrap()
                .push("hangul".into());
        }
        for (name, file) in [
            ("book", "georgia.ttf"),
            ("italic", "georgiai.ttf"),
            ("sans", "segoeui.ttf"),
            ("bold", "seguisb.ttf"),
        ] {
            let mut keys = fonts.families[&FontFamily::Proportional].clone();
            if let Ok(bytes) = std::fs::read(dir.join(file)) {
                fonts
                    .font_data
                    .insert(name.into(), FontData::from_owned(bytes).into());
                keys.insert(0, name.into());
            }
            fonts.families.insert(FontFamily::Name(name.into()), keys);
        }
        ctx.set_fonts(fonts);
        Self {
            ctx,
            gpu: egui_wgpu::Renderer::new(d, format, Default::default()),
        }
    }
    pub fn draw(
        &mut self,
        d: &Device,
        q: &Queue,
        enc: &mut CommandEncoder,
        target: &TextureView,
        labels: Labels<'_>,
    ) {
        let size = labels.l.size;
        let raw = egui::RawInput {
            screen_rect: Some(Rect::from_min_size(Pos2::ZERO, size)),
            ..Default::default()
        };
        let out = self.ctx.run_ui(raw, |ui| labels.paint(ui.painter()));
        let sd = ScreenDescriptor {
            size_in_pixels: [size.x as u32, size.y as u32],
            pixels_per_point: out.pixels_per_point,
        };
        let jobs = self.ctx.tessellate(out.shapes, out.pixels_per_point);
        for (id, updates) in &out.textures_delta.set {
            for delta in updates {
                self.gpu.update_texture(d, q, *id, delta);
            }
        }
        let commands = self.gpu.update_buffers(d, q, enc, &jobs, &sd);
        debug_assert!(commands.is_empty());
        {
            let pass = enc.begin_render_pass(&wgpu::RenderPassDescriptor {
                label: Some("Field guide type"),
                color_attachments: &[Some(wgpu::RenderPassColorAttachment {
                    view: target,
                    depth_slice: None,
                    resolve_target: None,
                    ops: wgpu::Operations {
                        load: wgpu::LoadOp::Load,
                        store: wgpu::StoreOp::Store,
                    },
                })],
                ..Default::default()
            });
            self.gpu.render(&mut pass.forget_lifetime(), &jobs, &sd);
        }
        for id in &out.textures_delta.free {
            self.gpu.free_texture(id);
        }
    }
}

const INK: Color = Color::from_rgb(33, 58, 47);
const MUTED: Color = Color::from_rgb(89, 101, 88);
const COPPER: Color = Color::from_rgb(165, 83, 40);
const RULE: Color = Color::from_rgb(189, 193, 173);
const GOLD: Color = Color::from_rgb(204, 130, 44);
const PAPER: Color = Color::from_rgb(246, 244, 237);
const LEFT: Align2 = Align2::LEFT_CENTER;
const CENTER: Align2 = Align2::CENTER_CENTER;
fn font(name: &'static str, px: f32) -> FontId {
    FontId::new(px, FontFamily::Name(name.into()))
}

fn mark(p: &Painter, base: Pos2, u: f32, style: theme::Theme) {
    let point = |x: f32, y: f32| base + vec2(x, y) * u;
    let line = Stroke::new(1.7 * u, style.ink);
    p.add(Shape::line(
        vec![
            point(4., 18.),
            point(12., 5.),
            point(18., -3.),
            point(25., -11.),
        ],
        line,
    ));
    for (x, y, dx, dy, r, c) in [
        (11., 6., -8., -21., 5.4, style.ink),
        (16., 0., 3., -19., 5.4, style.leaf),
        (18., -2., 18., -12., 5.2, style.ink),
        (13., 4., 22., -1., 5.6, style.tip),
        (8., 11., 17., 5., 4.5, style.ink),
    ] {
        let stem = point(x, y);
        let tip = point(x + dx, y + dy);
        let side = vec2(-dy, dx).normalized() * r * u;
        p.add(Shape::convex_polygon(
            vec![
                stem,
                stem.lerp(tip, 0.33) + side * 0.85,
                stem.lerp(tip, 0.55) + side,
                tip,
                stem.lerp(tip, 0.57) - side * 0.77,
                stem.lerp(tip, 0.33) - side * 0.68,
            ],
            c,
            Stroke::NONE,
        ));
        p.line_segment(
            [stem, stem.lerp(tip, 0.65)],
            Stroke::new(0.75 * u, style.paper.gamma_multiply(0.7)),
        );
    }
    p.circle_filled(point(32., -22.), 3.45 * u, style.gold);
}

fn arrow(p: &Painter, at: Pos2, dir: f32, u: f32, color: Color) {
    let end = vec2(dir * 5.0, 0.) * u;
    let up = vec2(0., 7.0) * u;
    p.add(Shape::line(
        vec![at - end * 0.66 - up, at + end * 0.76, at - end * 0.66 + up],
        Stroke::new(1.9 * u, color),
    ));
}

fn grouped(n: u32) -> String {
    if n >= 1000 {
        format!("{},{:03}", grouped(n / 1000), n % 1000)
    } else {
        n.to_string()
    }
}

impl Labels<'_> {
    fn paint(&self, p: &Painter) {
        let l = self.l;
        let g = self.g;
        let style = theme::Theme::get(g.light.active(g.mode));
        if let Some(title) = g.title {
            title.paint(p, self, style);
            return;
        }
        let u = l.unit;
        let mid = l.top * 0.5;
        let x = l.inset;
        let w = l.size.x;
        let y = (l.bottom + l.size.y) * 0.5;
        let at = |action| l.center(action);
        let over = self.mouse.and_then(|m| l.hit(m));
        let color = |a: Action| {
            if over == Some(a) {
                style.copper
            } else {
                style.ink
            }
        };
        let line = Stroke::new((0.94 * u).max(1.), style.rule);
        for y in [l.top, l.bottom] {
            p.line_segment([pos2(x, y), pos2(w - x, y)], line);
        }
        mark(p, pos2(x, mid + u), u, style);
        p.text(
            pos2(x + 50. * u, mid - u),
            LEFT,
            "Rust Nature",
            font("book", 32. * u),
            color(Action::Tour(crate::tour::Program::Classic)),
        );
        let cue = pos2(x + 242. * u, mid + u);
        let c = if over == Some(Action::Tour(crate::tour::Program::Classic)) {
            style.copper
        } else {
            style.leaf
        };
        p.add(Shape::convex_polygon(
            [vec2(-4., -6.5), vec2(6., 0.), vec2(-4., 6.5)]
                .map(|v| cue + v * u)
                .to_vec(),
            c,
            Stroke::NONE,
        ));
        if over == Some(Action::Tour(crate::tour::Program::Classic)) {
            p.text(
                pos2(x + 50. * u, mid + 30. * u),
                LEFT,
                "D  Classic    E  Encore    G  Fields",
                font("bold", 13. * u),
                style.copper,
            );
        }
        browser::header(p, l, over, style);
        for &(a, r) in &l.buttons {
            let Action::Tab(i) = a else {
                continue;
            };
            let label = TABS[i];
            let pos = r.center();
            let c = if i == g.tab {
                style.ink
            } else if over == Some(a) {
                style.copper
            } else {
                style.muted
            };
            let r = p.text(pos, CENTER, label, font("bold", 16.5 * u), c);
            if i == g.tab {
                p.line_segment(
                    [
                        pos2(r.left() - 4. * u, l.top - u),
                        pos2(r.right() + 4. * u, l.top - u),
                    ],
                    Stroke::new(3. * u, style.ink),
                );
            }
        }
        let a = Action::Mode;
        let pos = at(a);
        let sun = pos - vec2(53., 0.) * u;
        for i in 0..8 {
            let v = egui::Vec2::angled(i as f32 * std::f32::consts::FRAC_PI_4) * u;
            p.line_segment(
                [sun + v * 8., sun + v * 11.],
                Stroke::new(1.68 * u, style.gold),
            );
        }
        p.circle_filled(sun, 5.7 * u, style.gold);
        p.text(
            pos - vec2(33., 0.) * u,
            LEFT,
            MODES[g.mode],
            font("bold", 15.6 * u),
            color(a),
        );
        let key = pos + vec2(59., 0.) * u;
        p.rect_stroke(
            Rect::from_center_size(key, vec2(20., 22.) * u),
            4. * u,
            line,
            StrokeKind::Inside,
        );
        p.text(key, CENTER, "F", font("bold", 12.6 * u), style.muted);
        let a = Action::Pause;
        let pause = at(a);
        p.circle_filled(pause, 18. * u, color(a));
        if g.paused {
            p.add(Shape::convex_polygon(
                [(-4., -6.), (6., 0.), (-4., 6.)]
                    .map(|(x, y)| pause + vec2(x, y) * u)
                    .to_vec(),
                style.paper,
                Stroke::NONE,
            ));
        } else {
            for dx in [-3., 3.] {
                p.rect_filled(
                    Rect::from_center_size(pause + vec2(dx, 0.) * u, vec2(3.16, 12.5) * u),
                    u,
                    style.paper,
                );
            }
        }
        if let Some(i) = g.focus {
            let info = &self.info[0];
            let pos = at(Action::Return);
            let c = color(Action::Return);
            arrow(p, pos - vec2(55., 0.) * u, -1., u, c);
            p.text(
                pos - vec2(37., 0.) * u,
                LEFT,
                "Collection",
                font("bold", 16. * u),
                c,
            );
            let base = l.top + u * 122.;
            p.text(
                pos2(x, base),
                LEFT,
                format!("Fig. {:02}", i + 1),
                font("italic", 19. * u),
                style.copper,
            );
            p.text(
                pos2(x, base + 38. * u),
                LEFT,
                info.name,
                font(
                    "book",
                    if g.comparing() {
                        (491. / info.name.len() as f32).min(32.) * u
                    } else {
                        34. * u
                    },
                ),
                style.ink,
            );
            let s = info.size;
            let stats = [
                format!("{} triangles", grouped(info.triangles)),
                format!("{} materials", info.materials),
                format!("{:.2} × {:.2} × {:.2} m", s.x, s.y, s.z),
            ];
            for (j, t) in stats.iter().enumerate() {
                p.text(
                    pos2(x, base + (88. + j as f32 * 25.) * u),
                    LEFT,
                    t,
                    font("sans", 16. * u),
                    style.muted,
                );
            }
            if let Some(labels) = info.interaction {
                let center = at(Action::Interact);
                let ink = color(Action::Interact);
                let r = Rect::from_center_size(center, vec2(148., 41.) * u);
                p.rect_filled(r, 5. * u, ink);
                let key = center - vec2(51., 0.) * u;
                p.rect_stroke(
                    Rect::from_center_size(key, vec2(20., 22.) * u),
                    4. * u,
                    Stroke::new(1., style.rule),
                    StrokeKind::Inside,
                );
                p.text(key, CENTER, "O", font("bold", 12. * u), style.paper);
                p.text(
                    center + vec2(14., 0.) * u,
                    CENTER,
                    labels[g.opened as usize],
                    font("bold", 15.4 * u),
                    style.paper,
                );
                if let Some((start, end)) = l.track() {
                    let cursor = start + (end - start) * g.pose;
                    let ink = if over == Some(Action::Scrub) || g.holding_pose {
                        style.copper
                    } else {
                        style.leaf
                    };
                    p.line_segment([start, end], Stroke::new(3. * u, style.rule));
                    p.line_segment([start, cursor], Stroke::new(3. * u, ink));
                    for i in 0..=4 {
                        let at = start + (end - start) * (i as f32 * 0.25);
                        p.circle_filled(
                            at,
                            2.4 * u,
                            if i as f32 * 0.25 <= g.pose {
                                ink
                            } else {
                                style.muted
                            },
                        );
                    }
                    p.circle_filled(cursor, 7. * u, style.paper);
                    p.circle_filled(cursor, 5.3 * u, ink);
                    p.text(
                        end + vec2(17., -0.5) * u,
                        LEFT,
                        format!("{:.0}%", g.pose * 100.),
                        font("bold", 14.1 * u),
                        ink,
                    );
                }
            }
            style.comparison(p, self, over);
            if g.tab == 0 {
                for &(a, r) in &l.buttons {
                    if let Action::Jump(t, _) = a {
                        let pos = pos2(x, r.center().y);
                        let rect = p.text(
                            pos,
                            LEFT,
                            format!("View in {}", TABS[t]),
                            font("bold", 15.7 * u),
                            color(a),
                        );
                        arrow(
                            p,
                            rect.right_center() + vec2(15., 0.) * u,
                            1.,
                            u * 0.78,
                            color(a),
                        );
                    }
                }
            }
            if !stages(g.tab).is_empty() {
                let seam = at(Action::Page(0)).y - 29. * u;
                p.line_segment([pos2(x, seam), pos2(x + 208. * u, seam)], line);
                for (which, label) in stages(g.tab).iter().enumerate() {
                    let action = Action::Page(which);
                    let pos = at(action);
                    let active = g.page == which;
                    let ink = if active || over == Some(action) {
                        style.copper
                    } else {
                        style.muted
                    };
                    let r = p.text(pos, CENTER, label, font("bold", 15.4 * u), ink);
                    if active {
                        p.line_segment(
                            [
                                pos2(r.left(), r.bottom() + 4. * u),
                                pos2(r.right(), r.bottom() + 4. * u),
                            ],
                            Stroke::new(2. * u, ink),
                        );
                    }
                }
            }
        } else {
            for (s, info) in l.slots.iter().zip(self.info) {
                let highlight = over == Some(Action::Inspect(s.index));
                let center = pos2(s.rect.center().x, s.rect.bottom() + 18. * u);
                let c = if highlight { style.copper } else { style.ink };
                let num = p.layout_no_wrap(
                    format!("Fig. {:02}", s.index + 1),
                    font("italic", 15. * u),
                    style.copper,
                );
                let name = p.layout_no_wrap(info.name.to_owned(), font("book", 20.5 * u), c);
                let gap = 12. * u;
                let width = num.size().x + gap + name.size().x;
                let a = center - vec2(0.5 * width, 0.);
                let b = a + vec2(num.size().x + gap, 0.);
                p.galley(
                    a - vec2(0., num.size().y * 0.5 - 1.1 * u),
                    num,
                    style.copper,
                );
                p.galley(b - vec2(0., name.size().y * 0.5), name, c);
                if highlight {
                    p.line_segment(
                        [b + vec2(0., 17. * u), a + vec2(width, 17. * u)],
                        Stroke::new(u, style.copper),
                    );
                }
            }
        }
        // Small drawn icons keep labels independent of platform emoji fonts.
        let single = g.focus.is_some();
        let hints = [
            (
                0.,
                if single {
                    "Right drag to pan"
                } else {
                    "Click to inspect"
                },
            ),
            (177., "Drag to orbit"),
            (338., "Scroll to zoom"),
        ];
        for (i, (dx, hint)) in hints.into_iter().enumerate() {
            let pos = pos2(x + dx * u, y);
            let mouse = pos + vec2(8., 0.) * u;
            let rect = Rect::from_center_size(mouse, vec2(15., 22.) * u);
            p.rect_stroke(
                rect,
                7. * u,
                Stroke::new(1.5 * u, style.muted),
                StrokeKind::Inside,
            );
            if i == 0 {
                let off = if single { 2.9 } else { -2.9 };
                p.rect_filled(
                    Rect::from_center_size(mouse + vec2(off, -4.8) * u, vec2(4., 7.) * u),
                    2. * u,
                    style.muted,
                );
            } else if i == 1 {
                p.line_segment(
                    [mouse - vec2(0., 9.) * u, mouse - vec2(0., 2.) * u],
                    Stroke::new(1.4 * u, style.muted),
                );
            } else {
                p.rect_filled(
                    Rect::from_center_size(mouse - vec2(0., 4.3) * u, vec2(2.5, 6.) * u),
                    u,
                    style.muted,
                );
            }
            p.text(
                pos + vec2(25., 0.) * u,
                LEFT,
                hint,
                font("sans", 14.8 * u),
                style.muted,
            );
        }
        for (a, key, name) in [
            (Action::Spin, "A", "Turntable"),
            (Action::Reset, "R", "Reset"),
        ] {
            let pos = at(a);
            let key_pos = pos - vec2(if key == "A" { 43. } else { 31. }, 0.) * u;
            let rect = Rect::from_center_size(key_pos, vec2(22., 22.) * u);
            let on = g.spinning && a == Action::Spin;
            if on {
                p.rect_filled(rect, 4. * u, style.ink);
            } else {
                p.rect_stroke(rect, 4. * u, line, StrokeKind::Inside);
            }
            p.text(
                key_pos,
                CENTER,
                key,
                font("bold", 13. * u),
                if on { style.paper } else { style.muted },
            );
            p.text(
                key_pos + vec2(20., 0.) * u,
                LEFT,
                name,
                font("sans", 14.8 * u),
                color(a),
            );
        }
        style.lighting(p, self, over);
        let (i, n, k) = if let Some(i) = g.focus {
            (i, self.total, "Model")
        } else if let Some(label) = stages(g.tab).get(g.page) {
            (g.page, stages(g.tab).len(), *label)
        } else if self.total > PAGE {
            (g.page, self.total.div_ceil(PAGE), "Page")
        } else {
            (g.tab, TABS.len(), "Collection")
        };
        let a = at(Action::Prev);
        let b = at(Action::Next);
        p.text(
            a - vec2(32., 0.) * u,
            Align2::RIGHT_CENTER,
            k,
            font("sans", 15. * u),
            style.muted,
        );
        p.text(
            a.lerp(b, 0.5),
            CENTER,
            format!("{:02} / {:02}", i + 1, n),
            font("bold", 15. * u),
            style.ink,
        );
        for (key, d) in [(Action::Prev, -1.), (Action::Next, 1.)] {
            arrow(p, at(key), d, u, color(key));
        }
        if let (Some(idx), Some(panel)) = (&g.index, &l.index) {
            browser::panel(p, l, idx, panel, over);
        }
    }
}
