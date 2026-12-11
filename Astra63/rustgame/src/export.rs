use crate::{camera::*, render::*};
use std::{
    io::Write,
    path::Path,
    process::{Command, Stdio},
    time::Instant,
};
use wgpu::*;
struct Studio {
    r: Renderer,
    tex: Texture,
    view: TextureView,
    output: Buffer,
    w: u32,
    h: u32,
    pitch: u32,
}
impl Studio {
    fn new(w: u32, h: u32, s: u32, sheet: bool) -> Self {
        let inst = Instance::default();
        let format = TextureFormat::Rgba8Unorm;
        let r = Renderer::new(adapter(&inst, None), w, h, s, format, sheet);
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
        }
    }
    fn capture(&self, c: Camera, time: f32, mode: u32) -> (Vec<u8>, u32) {
        let mut encoder = self.r.d.create_command_encoder(&Default::default());
        let calls = self.r.frame(
            &mut encoder,
            &self.view,
            c,
            time,
            mode,
            self.w as f32 / self.h as f32,
        );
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
        (result, calls)
    }
    fn still(&self, folder: &Path, name: &str, cam: Camera, t: f32, mode: u32) {
        let start = Instant::now();
        let (bytes, calls) = self.capture(cam, t, mode);
        println!(
            "{name} {calls} draws, {:.1} ms to RAM",
            start.elapsed().as_secs_f32() * 1000.
        );
        image::save_buffer(
            folder.join(format!("{name}.png")),
            &bytes,
            self.w,
            self.h,
            image::ColorType::Rgba8,
        )
        .unwrap();
    }
    fn movie(&self, out: &Path, proof: bool) {
        let mut cmd = Command::new("ffmpeg");
        let fps = if proof { 24 } else { 60 };
        cmd.args([
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pixel_format",
            "rgba",
            "-video_size",
            &format!("{}x{}", self.w, self.h),
            "-framerate",
            &fps.to_string(),
            "-i",
            "pipe:0",
        ]);
        if !proof {
            cmd.args([
                "-i",
                "assets/audio/film.wav",
                "-map",
                "0:v",
                "-map",
                "1:a",
                "-c:a",
                "aac",
                "-b:a",
                "256k",
            ]);
        }
        let mut child = cmd
            .args([
                "-vf",
                "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
                "-colorspace",
                "bt709",
                "-color_primaries",
                "bt709",
                "-color_trc",
                "bt709",
                "-c:v",
                "libx264",
                "-preset",
                "fast",
                "-crf",
                "16",
                "-maxrate",
                "16M",
                "-bufsize",
                "28M",
                "-threads",
                "6",
                "-movflags",
                "+faststart",
            ])
            .arg(out)
            .stdin(Stdio::piped())
            .spawn()
            .unwrap();
        let mut stream = child.stdin.take().unwrap();
        let clock = Instant::now();
        let count = if proof { 288 } else { FRAMES };
        for i in 0..count {
            let (cam, t) = if proof {
                (
                    preset([8, 16, 7, 17][i as usize / 72]),
                    (i % 72) as f32 / 24.,
                )
            } else {
                let t = i as f32 / 60.;
                (film(t), t)
            };
            let (frame, _) = self.capture(cam, t, 0);
            stream.write_all(&frame).unwrap();
            if i % 120 == 0 {
                println!(
                    "Frame {i}/{count}, {:.3} s elapsed",
                    clock.elapsed().as_secs_f32()
                );
            }
        }
        drop(stream);
        assert!(child.wait().unwrap().success());
        println!(
            "Encoded {count} frames in {:.2} seconds",
            clock.elapsed().as_secs_f32()
        );
    }
}
pub fn run() {
    let args: Vec<_> = std::env::args().collect();
    let option = |x: &str| {
        args.iter()
            .position(|a| a == x)
            .and_then(|i| args.get(i + 1))
            .map(|s| s.as_str())
    };
    let number = |k: &str, default: u32| option(k).map_or(default, |q| q.parse::<u32>().unwrap());
    let action = args.get(1).map(String::as_str).unwrap_or("--views");
    let arg = args.get(2).map_or("target/test", String::as_str);
    if action == "--cube" {
        crate::palette::save_cube(arg);
        return;
    }
    let dir = Path::new(arg);
    let (w, h) = match action {
        "--film" => (1920, 1080),
        "--preview" => (800, 450),
        "--design" => (2880, 1440),
        "--models" => (2720, 1530),
        _ => (1200, 800),
    };
    let studio = Studio::new(
        number("--width", w),
        number("--height", h),
        number("--scale", 1),
        action == "--models",
    );
    if action == "--film" || action == "--motion" {
        studio.movie(dir, action == "--motion");
        return;
    }
    std::fs::create_dir_all(dir).unwrap();
    match action {
        "--preview" => {
            for (i, shot) in SHOTS.windows(2).enumerate() {
                for (j, k) in [0.03, 0.5, 0.96].into_iter().enumerate() {
                    let t = shot[0] + (shot[1] - shot[0]) * k;
                    let mut cam = film(t);
                    cam.fade = 1.;
                    studio.still(dir, &format!("cut-{}-{j}", i + 1), cam, t, 0);
                }
            }
        }
        "--design" => studio.still(dir, "village", preset(13), 2., 0),
        "--models" => studio.still(dir, "architecture", crate::buildings::study_camera(), 0., 8),
        "--passes" => {
            for (i, name) in [
                "final",
                "wire",
                "clay",
                "uv",
                "albedo",
                "light",
                "ao",
                "sky-visibility",
            ]
            .iter()
            .enumerate()
            {
                studio.still(
                    dir,
                    name,
                    preset(number("--camera", 8) as usize),
                    1.333333,
                    i as u32,
                );
            }
        }
        "--bench" => {
            let count = number("--count", 120);
            studio.capture(preset(8), 1., 0);
            let clock = Instant::now();
            for i in 0..count {
                let t = i as f32 * 45. / count as f32;
                studio.capture(film(t), t, 0);
            }
            let secs = clock.elapsed().as_secs_f32();
            println!(
                "{count} frames GPU + readback {secs:.3} s, {:.2} frames/s",
                count as f32 / secs
            );
        }
        "--views" => {
            for (i, name) in NAMES.iter().enumerate() {
                if let Some(s) = option("--only")
                    && !s.split(',').any(|n| n == *name)
                {
                    continue;
                }
                let t = option("--time").map_or(if i % 2 == 0 { 16. / 12. } else { 3. }, |s| {
                    s.parse().unwrap()
                });
                studio.still(dir, name, preset(i), t, number("--mode", 0));
            }
        }
        _ => panic!("See README for capture options."),
    }
}
