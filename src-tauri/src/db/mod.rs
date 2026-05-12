pub mod schema;

use rusqlite::Connection;
use std::sync::Mutex;
use tauri::Manager;

pub struct DbState(pub Mutex<Connection>);

pub fn init_db(app: &tauri::AppHandle) -> Result<DbState, String> {
    let app_data = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Cannot get app data dir: {}", e))?;

    std::fs::create_dir_all(&app_data)
        .map_err(|e| format!("Cannot create app data dir: {}", e))?;

    let db_path = app_data.join("pdfcompressor.db");

    let conn = Connection::open(&db_path)
        .map_err(|e| format!("Cannot open database: {}", e))?;

    // Enable WAL mode for better performance
    conn.execute_batch("PRAGMA journal_mode=WAL;")
        .map_err(|e| format!("Cannot set WAL mode: {}", e))?;

    schema::initialize_db(&conn)
        .map_err(|e| format!("Cannot initialize schema: {}", e))?;

    Ok(DbState(Mutex::new(conn)))
}
