use serde::Serialize;
use tauri::Emitter;

#[derive(Serialize, Clone)]
pub struct ProgressPayload {
    pub file_id: String,
    pub percent: u8,
}

#[derive(Serialize, Clone)]
pub struct CompressResult {
    pub file_id: String,
    pub input_size: u64,
    pub output_size: u64,
    pub reduction_percent: f64,
    pub output_path: String,
}

#[derive(Serialize, Clone)]
pub struct ErrorPayload {
    pub file_id: String,
    pub message: String,
}

pub fn emit_progress(app: &tauri::AppHandle, file_id: &str, percent: u8) {
    let _ = app.emit(
        "compress:progress",
        ProgressPayload {
            file_id: file_id.to_string(),
            percent,
        },
    );
}

pub fn emit_done(app: &tauri::AppHandle, result: CompressResult) {
    let _ = app.emit("compress:done", result);
}

pub fn emit_error(app: &tauri::AppHandle, file_id: &str, message: &str) {
    let _ = app.emit(
        "compress:error",
        ErrorPayload {
            file_id: file_id.to_string(),
            message: message.to_string(),
        },
    );
}
