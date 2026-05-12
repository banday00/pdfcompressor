mod core;
mod db;
mod commands;

use commands::{
    compress::compress_pdf,
    history::{get_history, clear_history},
};
use core::file_manager::cleanup_temp_dir;
use db::init_db;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // Initialize database and register as managed state
            let db_state = init_db(app.handle()).expect("Failed to initialize database");
            app.manage(db_state);

            // Clean up leftover temp files from previous session
            cleanup_temp_dir(app.handle());

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            compress_pdf,
            get_history,
            clear_history,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
