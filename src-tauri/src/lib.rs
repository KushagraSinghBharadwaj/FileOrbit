mod native;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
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
            native::minimize_overlay
        ])
        .build(tauri::generate_context!())
        .expect("error while building FileOrbit");

    app.run(|_, event| {
        if let tauri::RunEvent::Exit = event {
            native::stop_global_mouse_hook();
        }
    });
}