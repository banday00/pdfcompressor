use crate::core::{
    emitter::{emit_done, emit_error, emit_progress, CompressResult},
    file_manager::{build_output_path, get_temp_output_path, move_temp_to_output},
    gs_executor::run_ghostscript,
    mode_config::CompressionPreset,
};
use crate::db::DbState;
use chrono::Utc;
use serde::Serialize;
use tauri::State;
use uuid::Uuid;

#[derive(Serialize, Clone)]
pub struct CompressResponse {
    pub file_id: String,
    pub input_size: u64,
    pub output_size: u64,
    pub reduction_percent: f64,
    pub output_path: String,
}

#[tauri::command]
pub async fn compress_pdf(
    app: tauri::AppHandle,
    db: State<'_, DbState>,
    file_id: String,
    input_path: String,
    output_path: String,
    preset: String,
    custom_dpi: Option<u32>,
    custom_quality: Option<u8>,
    output_dir: Option<String>,
    suffix: Option<String>,
) -> Result<CompressResponse, String> {
    // Get input file size
    let input_size = std::fs::metadata(&input_path)
        .map_err(|e| format!("Cannot read input file: {}", e))?
        .len();

    // Build preset
    let compress_preset = CompressionPreset::from_str(&preset, custom_dpi, custom_quality);

    // Determine final output path
    let final_output_path = if output_path.is_empty() {
        let dir = output_dir.as_deref().unwrap_or("");
        let sfx = suffix.as_deref().unwrap_or("_compressed");
        build_output_path(&input_path, dir, sfx)?
    } else {
        std::path::PathBuf::from(&output_path)
    };

    // Build temp path for GS to write to
    let temp_path = get_temp_output_path(&app)?;
    let temp_path_str = temp_path.to_string_lossy().to_string();

    // Emit initial progress
    emit_progress(&app, &file_id, 0);

    let app_clone = app.clone();
    let file_id_clone = file_id.clone();

    // Run Ghostscript
    let output_size = run_ghostscript(
        app.clone(),
        &input_path,
        &temp_path_str,
        &compress_preset,
        move |percent| {
            emit_progress(&app_clone, &file_id_clone, percent);
        },
    )
    .await
    .map_err(|e| {
        emit_error(&app, &file_id, &e);
        e
    })?;

    // Move temp → final output
    move_temp_to_output(&temp_path, &final_output_path).map_err(|e| {
        emit_error(&app, &file_id, &e);
        e
    })?;

    let output_path_str = final_output_path.to_string_lossy().to_string();

    // Calculate reduction
    let reduction_percent = if input_size > 0 {
        ((input_size as f64 - output_size as f64) / input_size as f64) * 100.0
    } else {
        0.0
    };

    // Save to history
    let history_id = Uuid::new_v4().to_string();
    let filename = std::path::Path::new(&input_path)
        .file_name()
        .unwrap_or_default()
        .to_string_lossy()
        .to_string();
    let created_at = Utc::now().to_rfc3339();

    {
        let conn = db
            .0
            .lock()
            .map_err(|_| "Database lock poisoned".to_string())?;
        conn.execute(
            "INSERT INTO history (id, filename, input_size, output_size, reduction_percent, preset, output_path, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
            rusqlite::params![
                history_id,
                filename,
                input_size as i64,
                output_size as i64,
                reduction_percent,
                compress_preset.label(),
                output_path_str,
                created_at
            ],
        )
        .map_err(|e| format!("Failed to save history: {}", e))?;
    }

    let result = CompressResult {
        file_id: file_id.clone(),
        input_size,
        output_size,
        reduction_percent,
        output_path: output_path_str.clone(),
    };

    emit_done(&app, result);

    Ok(CompressResponse {
        file_id,
        input_size,
        output_size,
        reduction_percent,
        output_path: output_path_str,
    })
}
