#![cfg_attr(
    all(windows, feature = "desktop", not(test)),
    windows_subsystem = "windows"
)]

#[cfg(not(windows))]
compile_error!("rustcraft targets Windows. Use the x86_64-pc-windows-msvc toolchain.");

mod ambience;
mod art;
mod audio;
mod block;
mod capture;
mod desktop;
mod effects;
mod film;
mod game;
mod gpu;
mod hud;
mod lighting;
mod mesh;
mod render;
mod scenario;
mod session;
mod settings;
mod studio;
mod weather;
mod wildlife;
mod world;

fn main() -> anyhow::Result<()> {
    #[cfg(all(windows, feature = "desktop"))]
    if std::env::args_os().len() == 1 {
        std::panic::set_hook(Box::new(|info| {
            if std::thread::current().name() == Some("main") {
                report_error(&info.to_string());
            }
        }));
        return desktop::run(None).inspect_err(|e| report_error(&format!("{e:#}")));
    }
    let mut args = std::env::args().skip(1);
    match args.next().as_deref() {
        Some(mode @ ("--film" | "--storyboard" | "--demo" | "--demo-board")) => {
            let output = args
                .next()
                .ok_or_else(|| anyhow::anyhow!("expected a new output folder"))?;
            let reel = if matches!(mode, "--demo" | "--demo-board") {
                film::Reel::Fieldwork
            } else {
                film::Reel::Islands
            };
            film::run(std::path::Path::new(&output), mode.ends_with("board"), reel)
        }
        Some("--capture") if args.len() > 0 => capture::run(),
        Some("--playtest") => scenario::run(std::path::Path::new(
            &args
                .next()
                .ok_or_else(|| anyhow::anyhow!("expected test folder"))?,
        )),
        Some("--window-test") => desktop::run(Some(
            args.next()
                .ok_or_else(|| anyhow::anyhow!("expected test folder"))?
                .into(),
        )),
        None => desktop::run(None),
        _ => anyhow::bail!(
            "Usage: rustcraft [--capture folder [--views start,cove,night] | --playtest folder | --window-test folder | --storyboard folder | --film folder | --demo-board folder | --demo folder]"
        ),
    }
}

#[cfg(all(windows, feature = "desktop"))]
fn report_error(message: &str) {
    use windows_sys::Win32::UI::WindowsAndMessaging::{MB_ICONERROR, MB_OK, MessageBoxW};
    let log = game::save_path().with_file_name("crash.log");
    let _ = std::fs::create_dir_all(log.parent().unwrap());
    let detail = if std::fs::write(&log, message).is_ok() {
        format!(
            "{}\n\n{}",
            message.chars().take(780).collect::<String>(),
            log.display()
        )
    } else {
        message.to_owned()
    };
    let text: Vec<_> = format!("게임을 계속할 수 없습니다.\n\n{detail}")
        .encode_utf16()
        .chain([0])
        .collect();
    let title: Vec<_> = "rustcraft · Tideglass Islands"
        .encode_utf16()
        .chain([0])
        .collect();
    // SAFETY: Both UTF-16 buffers remain alive and NUL-terminated until
    // the synchronous dialog returns. This dialog has no owner window.
    unsafe {
        MessageBoxW(
            std::ptr::null_mut(),
            text.as_ptr(),
            title.as_ptr(),
            MB_ICONERROR | MB_OK,
        );
    }
}
