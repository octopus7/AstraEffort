//! Headless captures use the same passes and labels as the live viewer.
use crate::{
    catalog::{MODES, PAGE, TABS},
    gallery::{Gallery, Layout},
    render::*,
};
use std::path::Path;
mod args;
mod atlas;
pub mod reel;
#[cfg(test)]
mod tests;
use wgpu::*;
struct Studio {
    r: Renderer,
    tex: Texture,
    view: TextureView,
    output: Buffer,
    w: u32,
    h: u32,
    pitch: u32,
    // GPU tests each construct a complete catalog and atlas. Keep only one
    // device resident even when the Rust test harness uses many threads.
    #[cfg(test)]
    _device: std::sync::MutexGuard<'static, ()>,
}
impl Studio {
    #[cfg(test)]
    fn new(w: u32, h: u32) -> Self {
        Self::sampled(w, h, Sampling::default())
    }
    fn sampled(w: u32, h: u32, sampling: Sampling) -> Self {
        #[cfg(test)]
        let _device = {
            static GPU: std::sync::Mutex<()> = std::sync::Mutex::new(());
            GPU.lock().unwrap_or_else(|e| e.into_inner())
        };
        let inst = Instance::new(InstanceDescriptor::new_without_display_handle_from_env());
        let format = TextureFormat::Rgba8Unorm;
        let r = Renderer::new(adapter(&inst, None), w, h, format, sampling);
        let pitch = (w * 4).next_multiple_of(COPY_BYTES_PER_ROW_ALIGNMENT);
        let tex = r.d.create_texture(&TextureDescriptor {
            label: None,
            size: extent(w, h),
            format,
            dimension: TextureDimension::D2,
            mip_level_count: 1,
            sample_count: 1,
            usage: TextureUsages::RENDER_ATTACHMENT | TextureUsages::COPY_SRC,
            view_formats: &[],
        });
        let view = tex.create_view(&Default::default());
        let output = r.d.create_buffer(&BufferDescriptor {
            label: None,
            size: u64::from(pitch * h),
            usage: BufferUsages::MAP_READ | BufferUsages::COPY_DST,
            mapped_at_creation: false,
        });
        Self {
            r,
            tex,
            view,
            output,
            w,
            h,
            pitch,
            #[cfg(test)]
            _device,
        }
    }
    fn capture(&mut self, g: &Gallery) -> Vec<u8> {
        let mut encoder = self.r.d.create_command_encoder(&Default::default());
        let layout = Layout::new(&self.r.catalog, g, self.w, self.h);
        self.r.draw(&mut encoder, &self.view, g, &layout, None);
        encoder.copy_texture_to_buffer(
            self.tex.as_image_copy(),
            TexelCopyBufferInfo {
                buffer: &self.output,
                layout: TexelCopyBufferLayout {
                    offset: 0,
                    bytes_per_row: Some(self.pitch),
                    rows_per_image: Some(self.h),
                },
            },
            extent(self.w, self.h),
        );
        self.r.q.submit([encoder.finish()]);
        let slice = self.output.slice(..);
        slice.map_async(MapMode::Read, |r| r.unwrap());
        self.r.d.poll(PollType::wait_indefinitely()).unwrap();
        let mut result = Vec::with_capacity((self.w * self.h * 4) as usize);
        {
            let bytes = slice.get_mapped_range().unwrap();
            for row in bytes.chunks_exact(self.pitch as usize) {
                result.extend_from_slice(&row[..self.w as usize * 4]);
            }
        }
        self.output.unmap();
        result
    }

    fn still(&mut self, g: &Gallery, path: &Path) -> Result<(), String> {
        let bytes = self.capture(g);
        self.save(&bytes, path)
    }

    fn save(&self, bytes: &[u8], path: &Path) -> Result<(), String> {
        image::save_buffer(path, bytes, self.w, self.h, image::ColorType::Rgba8)
            .map_err(|e| format!("{}: {e}", path.display()))?;
        println!("Saved {}", path.display());
        Ok(())
    }
}

/// Render any collection with the same cameras and material passes as the
/// interactive viewer. Model numbers are one-based, matching their captions.
pub fn run(folder: &str, options: &[String]) -> Result<(), String> {
    let args::Options {
        orbit,
        tab_pick,
        index,
        inspect,
        all,
        every,
        atlas,
        sampling,
        size,
        mut g,
    } = args::parse(options)?;
    let dir = Path::new(folder);
    let mut studio = Studio::sampled(size.0, size.1, sampling);
    if let Some(tab) = tab_pick
        && inspect
            .iter()
            .any(|&i| i >= studio.r.catalog.groups[tab].len())
    {
        return Err(format!("Model number out of range for {}", TABS[tab]));
    }
    std::fs::create_dir_all(dir).map_err(|e| format!("{}: {e}", dir.display()))?;
    if let Some(query) = index {
        g.tab = tab_pick.unwrap_or(0);
        g.act(&studio.r.catalog, crate::gallery::Action::Index);
        if !query.is_empty() {
            g.index
                .as_mut()
                .unwrap()
                .type_text(&studio.r.catalog, &query);
        }
        return studio.still(&g, &dir.join("index.png"));
    }
    let mut sheets = atlas.then(|| atlas::Atlas::new(dir, studio.w));
    for (tab, name) in TABS.into_iter().enumerate() {
        if tab_pick.is_some_and(|pick| pick != tab)
            || (every && tab_pick.is_none() && tab == 0 && !all)
        {
            continue;
        }
        g.tab = tab;
        let count = studio.r.catalog.groups[tab].len().div_ceil(PAGE);
        // Selection reuses existing exhibits. Omit those duplicates from a
        // whole-catalog export unless the user chose Selection explicitly.
        let items = if every && (tab != 0 || tab_pick.is_some()) {
            (0..studio.r.catalog.groups[tab].len()).collect::<Vec<_>>()
        } else {
            inspect.clone()
        };
        for index in items {
            g.focus = Some(index);
            g.page = index / PAGE;
            let suffix = if g.comparing() { "-lights" } else { "" };
            let stem = format!(
                "{}-model-{:02}{suffix}",
                name.to_ascii_lowercase(),
                index + 1
            );
            if let Some(orbit) = orbit {
                let (yaw, time) = (g.yaw, g.time);
                for frame in 0..orbit.frames {
                    let (angle, elapsed) = orbit.offset(frame);
                    g.yaw = yaw + angle;
                    g.time = time + elapsed;
                    studio.still(&g, &dir.join(format!("{stem}-{frame:04}.png")))?;
                }
                return Ok(());
            }
            let file = format!("{stem}.png");
            if let Some(pack) = &mut sheets {
                let pixels = studio.capture(&g);
                let id = studio.r.catalog.groups[tab][index];
                pack.insert(&g, studio.r.info(id), &file, &pixels)?;
                studio.save(&pixels, &dir.join(file))?;
            } else {
                studio.still(&g, &dir.join(file))?;
            }
        }
        if (!inspect.is_empty() || every) && !all {
            continue;
        }
        g.focus = None;
        for page in 0..if all || tab_pick.is_some() { count } else { 1 } {
            g.page = page;
            let suffix = if page == 0 {
                String::new()
            } else {
                format!("-{}", page + 1)
            };
            studio.still(
                &g,
                &dir.join(format!("{}{suffix}.png", name.to_ascii_lowercase())),
            )?;
        }
    }
    if let Some(pack) = sheets {
        return pack.finish();
    }
    if tab_pick.is_some() || (every && !all) {
        return Ok(());
    }
    g.tab = 0;
    g.page = 0;
    for (model, stem) in [
        ("River oak", "oak"),
        ("Wild lupines", "lupines"),
        ("Cushion bush", "bush"),
        ("Cascade", "cascade"),
    ] {
        let id = studio
            .r
            .catalog
            .models
            .iter()
            .position(|m| m.name == model)
            .expect(model);
        let (tab, index) = studio.r.catalog.location(id);
        g.tab = tab;
        g.page = index / PAGE;
        g.focus = Some(index);
        studio.still(&g, &dir.join(format!("{stem}.png")))?;
    }
    if all {
        g.tab = 0;
        g.page = 0;
        g.focus = Some(0);
        for i in 1..MODES.len() {
            g.mode = i;
            studio.still(&g, &dir.join(format!("pass-{i}.png")))?;
        }
        g.mode = 0;
        g.time += 1.5;
        studio.still(&g, &dir.join("oak-later.png"))?;
        g.hidden = true;
        g.tab = 4;
        g.focus = Some(0);
        studio.still(&g, &dir.join("cottage-plain.png"))?;
    }
    Ok(())
}
