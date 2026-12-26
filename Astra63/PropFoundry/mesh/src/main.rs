mod bake;
fn main() -> anyhow::Result<()> {
    let path = std::env::args_os()
        .nth(1)
        .ok_or_else(|| anyhow::anyhow!("Expected job folder"))?;
    bake::convert(std::path::Path::new(&path))
}

mod charts;
mod glb;
