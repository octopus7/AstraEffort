//! Guard against black output, missing light uploads, frozen water and shader
//! regressions without requiring a bit-identical image across graphics drivers.
use anyhow::{Result, ensure};
use std::{fs::File, io::Write, path::Path};

pub(super) fn verify(dir: &Path) -> Result<()> {
    let mut stats = File::create(dir.join("probes.csv"))?;
    writeln!(
        stats,
        "reference,candidate,x0,y0,x1,y1,mean_abs_diff,red_delta,green_delta,blue_delta,changed_pixels"
    )?;
    for (a, b, [x0, y0, x1, y1], threshold) in [
        ("01-deck", "02-lamp", [400, 240, 1040, 740], 4.),
        ("04-spring", "05-flow", [280, 220, 1160, 750], 2.),
        ("07-dam", "08-released", [180, 25, 1260, 720], 0.75),
        ("09-before", "10-splash", [520, 210, 960, 550], 1.),
        ("10-splash", "11-rings", [350, 180, 1110, 670], 1.),
        ("14-off", "13-gold", [140, 180, 740, 320], 2.),
        ("14-off", "15-blue", [140, 180, 740, 320], 2.),
        ("14-off", "16-blocked", [140, 180, 740, 320], 0.),
        ("17-unlit", "18-carried-lamp", [250, 320, 1190, 780], 5.),
        ("17-unlit", "19-carried-crystal", [250, 320, 1190, 780], 5.),
        ("20-sun", "21-rain", [100, 100, 1340, 750], 3.),
        ("21-rain", "22-rain-later", [100, 100, 1340, 750], 0.6),
        ("23-above", "24-below", [100, 70, 1340, 770], 2.),
        ("25-surfaced", "27-dry", [0, 0, 1440, 810], 0.12),
        ("26-drying", "27-dry", [0, 0, 1440, 810], 0.015),
        ("25-surfaced", "27-dry", [616, 306, 824, 504], 0.),
        (
            "28-still-night",
            "29-night-rings",
            [360, 190, 1080, 681],
            1.0,
        ),
        (
            "32-sheet-close",
            "33-sheet-later",
            [480, 460, 980, 695],
            0.35,
        ),
        ("32-sheet-close", "34-sheet-lamp", [610, 490, 850, 670], 2.0),
        (
            "32-sheet-close",
            "35-sheet-drained",
            [480, 460, 980, 695],
            1.5,
        ),
    ] {
        let [old, new] = [a, b].map(|s| dir.join(format!("{s}.png")));
        let old = image::open(old)?.into_rgb8();
        let new = image::open(new)?.into_rgb8();
        ensure!(old.dimensions() == (1440, 810) && new.dimensions() == old.dimensions());
        let mut abs_delta = 0.;
        let mut channel = [0.; 3];
        let mut changed = 0;
        for y in y0..y1 {
            for x in x0..x1 {
                let p = old.get_pixel(x, y);
                let q = new.get_pixel(x, y);
                let mut highest = 0u8;
                for i in 0..3 {
                    channel[i] += f64::from(q[i]) - f64::from(p[i]);
                    let delta = p[i].abs_diff(q[i]);
                    abs_delta += f64::from(delta);
                    highest = highest.max(delta);
                }
                if highest > 4 {
                    changed += 1;
                }
            }
        }
        let n = f64::from((x1 - x0) * (y1 - y0));
        let diff = abs_delta / (n * 3.);
        let [r, g, bch] = channel.map(|c| c / n);
        writeln!(
            stats,
            "{a},{b},{x0},{y0},{x1},{y1},{diff:.4},{r:.4},{g:.4},{bch:.4},{changed}"
        )?;
        ensure!(
            diff >= threshold,
            "insufficient difference between {a} and {b}: {diff}"
        );
        if b == "16-blocked" {
            ensure!(diff < 1.5, "the shutter still admits light ({diff})");
        }
        if b == "27-dry" && x0 > 0 {
            ensure!(
                diff < 0.015,
                "drops crossed the center of the screen ({diff})"
            );
        }
        if matches!(b, "13-gold" | "18-carried-lamp" | "34-sheet-lamp") {
            ensure!(r > bch, "expected amber in {b}");
        }
        if b == "15-blue" || b == "19-carried-crystal" {
            ensure!(bch > r, "expected cyan in {b}");
        }
        if b == "29-night-rings" {
            ensure!(g > r + 1. && bch > r + 1., "no blue-green wake in {b}");
        }
    }
    println!("PASS 20 image comparisons");
    Ok(())
}
