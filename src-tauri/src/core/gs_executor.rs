use tauri::Manager;

/// Resolve Ghostscript executable path:
/// 1. GHOSTSCRIPT_PATH env variable
/// 2. Bundled resource in app's resource dir
/// 3. System PATH fallback
pub fn get_gs_path(app: &tauri::AppHandle) -> String {
    let gs_binary = if cfg!(target_os = "windows") {
        "ghostscript/gswin64c.exe"
    } else {
        "ghostscript/gs"
    };

    if let Ok(resource_dir) = app.path().resource_dir() {
        let bundled = resource_dir.join(gs_binary);
        if bundled.exists() {
            return bundled.to_string_lossy().to_string();
        }
    }

    // Return default path so spawn() shows correct expected location if not found
    gs_binary.to_string()
}

use crate::core::mode_config::CompressionPreset;

pub async fn run_ghostscript(
    app: tauri::AppHandle,
    input_path: &str,
    output_path: &str,
    preset: &CompressionPreset,
    on_progress: impl Fn(u8) + Send + 'static,
) -> Result<u64, String> {
    let gs_path = get_gs_path(&app);

    let mut args: Vec<String> = vec![
        "-sDEVICE=pdfwrite".to_string(),
        "-dEmbedAllFonts=true".to_string(),
        "-dSubsetFonts=true".to_string(),
    ];

    // Add preset-specific args
    args.extend(preset.to_gs_args());

    // Output path (quoted for spaces on Windows)
    args.push(format!("-sOutputFile={}", output_path));
    // Input file
    args.push(input_path.to_string());

    let mut cmd = std::process::Command::new(&gs_path);
    cmd.args(&args)
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped());

    // Hide console window on Windows
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x08000000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }

    let mut child = cmd.spawn()
        .map_err(|e| {
            if e.kind() == std::io::ErrorKind::NotFound {
                format!(
                    "Ghostscript tidak ditemukan di path: {}\n\nInstall Ghostscript dari https://ghostscript.com/releases/gsdnld.html lalu restart aplikasi.",
                    gs_path
                )
            } else {
                format!("Gagal menjalankan Ghostscript: {}", e)
            }
        })?;

    // Read stderr for progress (GS outputs Page N to stderr)
    let stderr = child.stderr.take();
    let progress_fn = std::sync::Arc::new(std::sync::Mutex::new(on_progress));

    if let Some(stderr) = stderr {
        use std::io::BufRead;
        let reader = std::io::BufReader::new(stderr);
        let pfn = progress_fn.clone();
        std::thread::spawn(move || {
            for line in reader.lines().flatten() {
                // GS outputs "Page N" for each page processed
                if line.contains("Page") {
                    if let Some(num_str) = line.trim().split_whitespace().last() {
                        if let Ok(n) = num_str.parse::<u8>() {
                            // Estimate progress: cap at 95% until done
                            let pct = n.saturating_mul(5).min(95);
                            if let Ok(f) = pfn.lock() {
                                f(pct);
                            }
                        }
                    }
                }
            }
        });
    }

    let status = child.wait().map_err(|e| format!("GS process error: {}", e))?;

    if !status.success() {
        return Err(format!(
            "Ghostscript gagal dengan exit code: {}",
            status.code().unwrap_or(-1)
        ));
    }

    // Emit 100% progress
    if let Ok(f) = progress_fn.lock() {
        f(100);
    }

    // Return output file size
    let metadata = std::fs::metadata(output_path)
        .map_err(|e| format!("Tidak dapat membaca file output: {}", e))?;

    Ok(metadata.len())
}
