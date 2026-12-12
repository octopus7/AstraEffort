//! Compare corresponding screenshots from two independent timed runs.
//! This reads the original PNGs without changing them. A moving scene does
//! not require pixel identity: the first frame after each cue can differ.
use anyhow::{Context, Result, bail, ensure};
use std::{fs, io::Write, path::Path};

fn files(root: &Path) -> Result<Vec<String>> {
    let mut items = vec![];
    for entry in fs::read_dir(root)? {
        let path = entry?.path();
        if path.extension().is_some_and(|v| v == "png") {
            items.push(path.file_name().unwrap().to_string_lossy().into_owned());
        }
    }
    items.sort();
    Ok(items)
}

#[derive(Default)]
struct Stats {
    sum: f64,
    bright: usize,
    dark: usize,
}

impl Stats {
    fn push(&mut self, p: &[u8; 3]) {
        let luma = 0.2126 * f64::from(p[0]) + 0.7152 * f64::from(p[1]) + 0.0722 * f64::from(p[2]);
        self.sum += luma;
        self.bright += usize::from(luma >= 253.);
        self.dark += usize::from(luma <= 2.);
    }
}

fn main() -> Result<()> {
    let args: Vec<_> = std::env::args_os().skip(1).collect();
    if args.len() != 3 {
        bail!("compare_tours FIRST_DIR SECOND_DIR REPORT.csv");
    }
    let first = Path::new(&args[0]);
    let second = Path::new(&args[1]);
    let names = files(first)?;
    ensure!(
        !names.is_empty() && names == files(second)?,
        "capture lists must be nonempty and identical"
    );
    let mut report = fs::File::create(&args[2])?;
    writeln!(
        report,
        "png,width,height,first_luma,second_luma,first_black_pct,second_black_pct,first_white_pct,second_white_pct,mean_abs_diff,over_24_pct"
    )?;
    let mut errors = vec![];
    let mut suspect = 0;
    for name in names {
        let read = |p: &Path| image::open(p.join(&name)).with_context(|| format!("read {name}"));
        let a = read(first)?.into_rgb8();
        let b = read(second)?.into_rgb8();
        let (w, h) = a.dimensions();
        ensure!((w, h) == b.dimensions(), "size mismatch for {name}");
        let n = (w * h) as f64;
        let mut aa = Stats::default();
        let mut bb = Stats::default();
        let mut absolute = 0u64;
        let mut large = 0usize;
        for (p, q) in a.pixels().zip(b.pixels()) {
            aa.push(&p.0);
            bb.push(&q.0);
            let diff: [u8; 3] = std::array::from_fn(|i| p[i].abs_diff(q[i]));
            absolute += diff.into_iter().map(u64::from).sum::<u64>();
            large += usize::from(diff.into_iter().any(|d| d > 24));
        }
        let mae = absolute as f64 / (n * 3.);
        let percent = |v: usize| 100. * v as f64 / n;
        let l = aa.sum / n;
        let r = bb.sum / n;
        writeln!(
            report,
            "{name},{w},{h},{l:.3},{r:.3},{:.4},{:.4},{:.4},{:.4},{mae:.4},{:.4}",
            percent(aa.dark),
            percent(bb.dark),
            percent(aa.bright),
            percent(bb.bright),
            percent(large)
        )?;
        errors.push((mae, name.clone()));
        if l.min(r) < 3. || l.max(r) > 252. || (l - r).abs() > 10. || mae > 12. {
            eprintln!("Review {name}: mean luma {l:.3}/{r:.3}, mean absolute error {mae:.3}");
            suspect += 1;
        }
    }
    errors.sort_unstable_by(|a, b| a.0.total_cmp(&b.0));
    let n = errors.len();
    let median = (errors[(n - 1) / 2].0 + errors[n / 2].0) * 0.5;
    let (worst, name) = &errors[n - 1];
    println!("{n} pairs, median MAE {median:.4}, max {worst:.4} ({name}), flagged {suspect}");
    ensure!(suspect == 0, "inspect flagged pairs");
    Ok(())
}
