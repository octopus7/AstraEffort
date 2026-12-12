//! Lossless sprite sheets and a companion table linking each icon to its
//! gallery entry. A sheet never exceeds 4096 pixels on either axis.
use super::*;
use crate::overlay::Info;
use std::fmt::Write;

const LIMIT: u32 = 4096;

struct Page {
    side: u32,
    tile: u32,
    count: u32,
    pixels: Vec<u8>,
}

impl Page {
    fn new(side: u32, tile: u32) -> Self {
        Self {
            side,
            tile,
            count: 0,
            pixels: vec![0; (side * side * 4) as usize],
        }
    }
    fn cols(&self) -> u32 {
        self.side / self.tile
    }
    fn full(&self) -> bool {
        self.count == self.cols().pow(2)
    }
    fn height(&self) -> u32 {
        self.count.div_ceil(self.cols()) * self.tile
    }
    fn insert(&mut self, rgba: &[u8]) -> (u32, u32) {
        assert!(!self.full());
        let n = self.tile;
        assert_eq!(rgba.len(), (4 * n * n) as usize);
        let x = (self.count % self.cols()) * n;
        let y = (self.count / self.cols()) * n;
        for (j, row) in rgba.chunks_exact((n * 4) as usize).enumerate() {
            let first = (4 * ((y + j as u32) * self.side + x)) as usize;
            self.pixels[first..first + row.len()].copy_from_slice(row);
        }
        self.count += 1;
        (x, y)
    }
    fn bytes(&self) -> &[u8] {
        &self.pixels[..(self.side * self.height() * 4) as usize]
    }
    fn clear(&mut self) {
        self.pixels.fill(0);
        self.count = 0;
    }
}

pub(super) struct Atlas<'a> {
    folder: &'a Path,
    page: Page,
    number: u32,
    manifest: String,
}

fn quoted(value: &str) -> String {
    format!("\"{}\"", value.replace('"', "\"\""))
}

impl<'a> Atlas<'a> {
    pub(super) fn new(folder: &'a Path, tile: u32) -> Self {
        let columns = concat!(
            "collection,figure,name,icon,atlas,left_px,top_px,width_px,height_px,",
            "rest_width_m,rest_height_m,rest_depth_m,triangles,materials,action\r\n"
        );
        Self {
            folder,
            page: Page::new(LIMIT, tile),
            number: 1,
            manifest: columns.into(),
        }
    }
    fn name(&self) -> String {
        format!("atlas-{:02}.png", self.number)
    }
    fn flush(&mut self) -> Result<(), String> {
        if self.page.count == 0 {
            return Ok(());
        }
        let path = self.folder.join(self.name());
        image::save_buffer(
            &path,
            self.page.bytes(),
            self.page.side,
            self.page.height(),
            image::ColorType::Rgba8,
        )
        .map_err(|e| format!("{}: {e}", path.display()))?;
        println!("Saved {}", path.display());
        self.page.clear();
        self.number += 1;
        Ok(())
    }
    pub(super) fn insert(
        &mut self,
        g: &Gallery,
        info: Info<'_>,
        file: &str,
        rgba: &[u8],
    ) -> Result<(), String> {
        if self.page.full() {
            self.flush()?
        }
        let (x, y) = self.page.insert(rgba);
        let n = self.page.tile;
        let sheet = self.name();
        let [w, h, d] = info.size.to_array();
        let action = info.interaction.map_or("", |s| s[0]);
        writeln!(
            self.manifest,
            "{},{},{},{file},{sheet},{x},{y},{n},{n},{w:.6},{h:.6},{d:.6},{},{},{}\r",
            TABS[g.tab],
            g.focus.unwrap() + 1,
            quoted(info.name),
            info.triangles,
            info.materials,
            quoted(action)
        )
        .unwrap();
        Ok(())
    }
    pub(super) fn finish(mut self) -> Result<(), String> {
        self.flush()?;
        let path = self.folder.join("catalog.csv");
        std::fs::write(&path, self.manifest).map_err(|e| format!("{}: {e}", path.display()))?;
        println!("Saved {}", path.display());
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn partial_pages_preserve_color_alpha_and_coordinates() {
        let mut page = Page::new(16, 4);
        for i in 0..16 {
            let tile = std::array::from_fn::<_, 64, _>(|k| (k + i * 7) as u8);
            let (x, y) = page.insert(&tile);
            assert_eq!((x, y), ((i % 4 * 4) as u32, (i / 4 * 4) as u32));
            for (j, row) in tile.as_chunks::<16>().0.iter().enumerate() {
                let start = 4 * ((y as usize + j) * 16 + x as usize);
                assert_eq!(&page.bytes()[start..start + 16], row);
            }
        }
        assert!(page.full());
        page.clear();
        assert_eq!(page.insert(&[239; 64]), (0, 0));
        assert_eq!(page.height(), 4);
        assert_eq!(page.bytes().len(), 4 * 16 * 4);
        assert_eq!(page.bytes().iter().filter(|&&v| v != 0).count(), 64);
        assert_eq!(quoted("Oak, \"B\""), "\"Oak, \"\"B\"\"\"");
    }

    #[test]
    fn atlas_is_a_square_cutout_export() {
        let o = args::parse(&["--atlas".into()]).unwrap();
        assert!(o.every && o.atlas && o.g.transparent && o.g.hidden);
        assert_eq!(o.size, (512, 512));
        for invalid in [
            "--compare",
            "--all",
            "--index",
            "--turntable 48",
            "--size 512x510",
            "--size 2048x2048",
            "--inspect 1",
        ] {
            let opts = format!("--atlas --tab Farm {invalid}");
            assert!(
                args::parse(
                    &opts
                        .split_whitespace()
                        .map(String::from)
                        .collect::<Vec<_>>()
                )
                .is_err()
            );
        }
    }
}
