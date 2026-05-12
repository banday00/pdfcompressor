use crate::db::DbState;
use serde::Serialize;
use tauri::State;

#[derive(Serialize, Clone)]
pub struct HistoryEntry {
    pub id: String,
    pub filename: String,
    pub input_size: i64,
    pub output_size: i64,
    pub reduction_percent: f64,
    pub preset: String,
    pub output_path: String,
    pub created_at: String,
}

#[tauri::command]
pub fn get_history(db: State<'_, DbState>) -> Result<Vec<HistoryEntry>, String> {
    let conn = db
        .0
        .lock()
        .map_err(|_| "Database lock poisoned".to_string())?;

    let mut stmt = conn
        .prepare(
            "SELECT id, filename, input_size, output_size, reduction_percent, preset, output_path, created_at
             FROM history
             ORDER BY created_at DESC
             LIMIT 50",
        )
        .map_err(|e| format!("Failed to prepare query: {}", e))?;

    let entries = stmt
        .query_map([], |row| {
            Ok(HistoryEntry {
                id: row.get(0)?,
                filename: row.get(1)?,
                input_size: row.get(2)?,
                output_size: row.get(3)?,
                reduction_percent: row.get(4)?,
                preset: row.get(5)?,
                output_path: row.get(6)?,
                created_at: row.get(7)?,
            })
        })
        .map_err(|e| format!("Failed to query history: {}", e))?
        .filter_map(|r| r.ok())
        .collect::<Vec<_>>();

    Ok(entries)
}

#[tauri::command]
pub fn clear_history(db: State<'_, DbState>) -> Result<(), String> {
    let conn = db
        .0
        .lock()
        .map_err(|_| "Database lock poisoned".to_string())?;

    conn.execute("DELETE FROM history", [])
        .map_err(|e| format!("Failed to clear history: {}", e))?;

    Ok(())
}
