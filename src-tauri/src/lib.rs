mod native;

use std::path::{Path, PathBuf};
use std::sync::Mutex;
use tauri::{Emitter, Manager, State};

#[derive(Default)]
struct PendingOpenFiles(Mutex<Vec<String>>);

fn collect_supported_paths<I>(args: I, cwd: &Path) -> Vec<String>
where
    I: IntoIterator<Item = String>,
{
    const SUPPORTED: &[&str] = &[
        "pdf", "doc", "docx", "xls", "xlsx",
        "ppt", "pptx", "txt", "jpg", "jpeg", "png",
    ];

    args.into_iter()
        .filter_map(|arg| {
            let candidate = PathBuf::from(arg);
            let extension = candidate.extension()?.to_str()?.to_ascii_lowercase();

            if !SUPPORTED.contains(&extension.as_str()) {
                return None;
            }

            let resolved = if candidate.is_absolute() {
                candidate
            } else {
                cwd.join(candidate)
            };

            Some(resolved.to_string_lossy().into_owned())
        })
        .collect()
}

#[tauri::command]
fn take_pending_open_files(state: State<'_, PendingOpenFiles>) -> Vec<String> {
    let mut pending = state.0.lock().unwrap_or_else(|error| error.into_inner());
    std::mem::take(&mut *pending)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .manage(PendingOpenFiles::default())
        .plugin(tauri_plugin_single_instance::init(|app, argv, cwd| {
            let paths = collect_supported_paths(
                argv.into_iter().skip(1),
                Path::new(&cwd),
            );

            if !paths.is_empty() {
                let pending = app.state::<PendingOpenFiles>();
                let mut queue = pending.0.lock()
                    .unwrap_or_else(|error| error.into_inner());

                queue.extend(paths);
                drop(queue);

                let _ = app.emit("fileorbit://open-files", ());
            }
        }))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let cwd = std::env::current_dir()
                .unwrap_or_else(|_| PathBuf::from("."));

            let initial_args = std::env::args_os()
                .skip(1)
                .filter_map(|arg| arg.into_string().ok());

            let paths = collect_supported_paths(initial_args, &cwd);

            if !paths.is_empty() {
                let pending = app.state::<PendingOpenFiles>();
                pending.0.lock()
                    .unwrap_or_else(|error| error.into_inner())
                    .extend(paths);
            }

            native::start_global_mouse_hook(app.handle().clone())
                .map_err(std::io::Error::other)?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            native::inspect_file,
            native::convert_file,
            native::compress_pdf,
            native::compress_image,
            native::get_active_file,
            native::get_mouse_position,
            native::position_overlay,
            native::show_overlay,
            native::get_file_bounds,
            native::close_overlay,
            native::minimize_overlay,
            take_pending_open_files
        ])
        .build(tauri::generate_context!())
        .expect("error while building FileOrbit");

    app.run(|_, event| {
        if let tauri::RunEvent::Exit = event {
            native::stop_global_mouse_hook();
        }
    });
}