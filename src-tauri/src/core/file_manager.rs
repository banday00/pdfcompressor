use std::path::{Path, PathBuf};
use tauri::Manager;
use uuid::Uuid;

/// Get the temp directory for intermediate GS output
pub fn get_temp_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let app_data = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Tidak bisa mendapatkan app data dir: {}", e))?;
    let temp_dir = app_data.join("temp");
    std::fs::create_dir_all(&temp_dir)
        .map_err(|e| format!("Gagal membuat temp dir: {}", e))?;
    Ok(temp_dir)
}

/// Generate a unique temp output path
pub fn get_temp_output_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let temp_dir = get_temp_dir(app)?;
    let filename = format!("{}.pdf", Uuid::new_v4());
    Ok(temp_dir.join(filename))
}

/// Build the final output path based on settings
/// - If output_dir is empty, use same dir as input
/// - Append suffix before .pdf extension
pub fn build_output_path(
    input_path: &str,
    output_dir: &str,
    suffix: &str,
) -> Result<PathBuf, String> {
    let input = Path::new(input_path);

    let stem = input
        .file_stem()
        .ok_or_else(|| "Invalid input filename".to_string())?
        .to_string_lossy();

    let output_filename = format!("{}{}.pdf", stem, suffix);

    let dir = if output_dir.is_empty() {
        input
            .parent()
            .ok_or_else(|| "Cannot determine input directory".to_string())?
            .to_path_buf()
    } else {
        PathBuf::from(output_dir)
    };

    Ok(dir.join(output_filename))
}

/// Move temp file to final output path
pub fn move_temp_to_output(temp_path: &Path, output_path: &Path) -> Result<(), String> {
    // Ensure output directory exists
    if let Some(parent) = output_path.parent() {
        std::fs::create_dir_all(parent)
            .map_err(|e| format!("Gagal membuat output dir: {}", e))?;
    }

    std::fs::rename(temp_path, output_path)
        .map_err(|e| {
            // rename can fail across volumes; try copy + delete
            let copy_result = std::fs::copy(temp_path, output_path)
                .map_err(|ce| format!("Gagal memindahkan file output: {} / {}", e, ce));
            if copy_result.is_ok() {
                let _ = std::fs::remove_file(temp_path);
            }
            copy_result.err().unwrap_or_else(|| "".to_string())
        })
        .or_else(|e| if e.is_empty() { Ok(()) } else { Err(e) })
}

/// Clean up old temp files (on app start)
pub fn cleanup_temp_dir(app: &tauri::AppHandle) {
    if let Ok(temp_dir) = get_temp_dir(app) {
        if let Ok(entries) = std::fs::read_dir(&temp_dir) {
            for entry in entries.flatten() {
                let _ = std::fs::remove_file(entry.path());
            }
        }
    }
}
