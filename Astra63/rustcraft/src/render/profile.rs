//! Optional per-pass GPU timestamps for capture builds. A normal game launch
//! neither requires the timestamp feature nor creates any query objects.
use super::Renderer;
use crate::{capture::preset, game::Game, gpu::Gpu};
use anyhow::{Result, ensure};
use std::{fs, io::Write, path::Path, time::Instant};
use wgpu::*;

const NAMES: [&str; 16] = [
    "near",
    "far",
    "beacon",
    "reflection",
    "terrain",
    "water",
    "rain",
    "scatter",
    "glow_1",
    "glow_2",
    "glow_3",
    "output",
    "clouds",
    "under_mirror",
    "caustics",
    "denoise",
];
const N: usize = NAMES.len();

pub(super) struct Timer {
    queries: QuerySet,
    storage: Buffer,
    readable: Buffer,
    order: Vec<usize>,
}

impl Timer {
    fn new(gpu: &Gpu) -> Self {
        let count = 2 * N as u32;
        let make = |label, usage| {
            gpu.device.create_buffer(&BufferDescriptor {
                label: Some(label),
                size: u64::from(count * QUERY_SIZE),
                usage,
                mapped_at_creation: false,
            })
        };
        Self {
            queries: gpu.device.create_query_set(&QuerySetDescriptor {
                label: Some("GPU timings"),
                ty: QueryType::Timestamp,
                count,
            }),
            storage: make(
                "GPU timestamp storage",
                BufferUsages::QUERY_RESOLVE | BufferUsages::COPY_SRC,
            ),
            readable: make(
                "CPU timing results",
                BufferUsages::MAP_READ | BufferUsages::COPY_DST,
            ),
            order: Vec::with_capacity(N),
        }
    }

    // Resolve only consecutive entries that were actually written. Some
    // passes are optional (e.g. the light at noon or rain in clear weather).
    pub(super) fn resolve(&self, encoder: &mut CommandEncoder) {
        let count = (self.order.len() * 2) as u32;
        encoder.resolve_query_set(&self.queries, 0..count, &self.storage, 0);
        encoder.copy_buffer_to_buffer(
            &self.storage,
            0,
            &self.readable,
            0,
            u64::from(count * QUERY_SIZE),
        );
    }

    fn read(&mut self, gpu: &Gpu) -> Result<[f64; N + 1]> {
        let mut row = [0.; N + 1];
        let range = self.readable.slice(..);
        let (tx, rx) = std::sync::mpsc::sync_channel(1);
        range.map_async(MapMode::Read, move |status| {
            let _ = tx.send(status);
        });
        gpu.device.poll(PollType::wait_indefinitely())?;
        rx.recv()??;
        {
            let data = range.get_mapped_range()?;
            let stamps: &[u64] = bytemuck::cast_slice(&data);
            let period = f64::from(gpu.queue.get_timestamp_period()) * 1e-6;
            let delta = |i: usize, j: usize| stamps[j].saturating_sub(stamps[i]) as f64 * period;
            for (i, &key) in self.order.iter().enumerate() {
                row[key] = delta(2 * i, 2 * i + 1);
            }
            row[N] = delta(0, self.order.len() * 2 - 1);
        }
        self.readable.unmap();
        self.order.clear();
        Ok(row)
    }
}

pub(super) fn stamp(
    timer: &mut Option<Timer>,
    key: usize,
) -> Option<RenderPassTimestampWrites<'_>> {
    let t = timer.as_mut()?;
    let base = (t.order.len() * 2) as u32;
    t.order.push(key);
    Some(RenderPassTimestampWrites {
        query_set: &t.queries,
        beginning_of_pass_write_index: Some(base),
        end_of_pass_write_index: Some(base + 1),
    })
}

pub fn run(
    dir: &Path,
    gpu: &Gpu,
    renderer: &mut Renderer,
    game: &mut Game,
    samples: usize,
) -> Result<()> {
    ensure!(
        (10..=2400).contains(&samples),
        "choose 10 to 2400 samples per scene"
    );
    fs::create_dir_all(dir)?;
    let mut f = fs::File::create(dir.join("gpu.csv"))?;
    writeln!(
        f,
        "view,backend,width,height,percent,samples,{},frame_p50,frame_p95,host_p50,host_p95",
        NAMES.join(",")
    )?;
    let size = renderer.output().texture.size();
    let info = gpu.adapter.get_info();
    renderer.timer = Some(Timer::new(gpu));
    for percent in [100, 75, 50] {
        renderer.resize(gpu, size.width, size.height, percent);
        for (label, name, time, rain) in [
            ("vista", "start", 0.715, 0.),
            ("lighthouse", "night", 0.83, 0.),
            ("ocean", "cove", 0.56, 0.),
            ("storm", "cove", 0.56, 1.),
            ("underwater", "lagoon", 0.49, 0.),
            ("cave", "grotto", 0.715, 0.),
        ] {
            let mut cam = preset(name, game)?;
            cam.studio.time = time;
            cam.studio.rain = rain;
            let mut passes: [Vec<f64>; N + 1] =
                std::array::from_fn(|_| Vec::with_capacity(samples));
            let mut host = Vec::with_capacity(samples);
            for i in 0..(samples + 18) {
                let now = Instant::now();
                let mut enc = gpu.encoder();
                cam.seconds = 7. + i as f32 / 60.;
                renderer.render(gpu, &mut game.world, cam, &Default::default(), &mut enc);
                gpu.queue.submit([enc.finish()]);
                let row = renderer.timer.as_mut().unwrap().read(gpu)?;
                let elapsed = now.elapsed().as_secs_f64() * 1000.;
                if i >= 18 {
                    host.push(elapsed);
                    for (list, value) in passes.iter_mut().zip(row) {
                        list.push(value);
                    }
                }
            }
            let q = |list: &[f64], p: usize| list[(samples - 1) * p / 100];
            write!(
                f,
                "{label},{:?},{},{},{percent},{samples}",
                info.backend, size.width, size.height
            )?;
            for list in &mut passes {
                list.sort_unstable_by(f64::total_cmp);
                write!(f, ",{:.4}", q(list, 50))?;
            }
            host.sort_unstable_by(f64::total_cmp);
            writeln!(
                f,
                ",{:.4},{:.4},{:.4}",
                q(&passes[N], 95),
                q(&host, 50),
                q(&host, 95)
            )?;
            f.flush()?;
            println!(
                "{label} {percent}% · GPU p50 {:.3} ms, p95 {:.3} ms",
                q(&passes[N], 50),
                q(&passes[N], 95)
            );
        }
    }
    renderer.timer = None;
    Ok(())
}
