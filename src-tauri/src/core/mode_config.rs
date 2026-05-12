use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum CompressionPreset {
    Screen,
    Ebook,
    Printer,
    Prepress,
    Custom { dpi: u32, quality: u8 },
}

impl CompressionPreset {
    pub fn to_gs_args(&self) -> Vec<String> {
        let mut args = vec![
            "-dNOPAUSE".to_string(),
            "-dBATCH".to_string(),
            "-dCompatibilityLevel=1.4".to_string(),
        ];

        match self {
            CompressionPreset::Screen => {
                args.extend([
                    "-dPDFSETTINGS=/screen".to_string(),
                    // Force image downsampling for aggressive compression
                    "-dDownsampleColorImages=true".to_string(),
                    "-dDownsampleGrayImages=true".to_string(),
                    "-dDownsampleMonoImages=true".to_string(),
                    "-dColorImageResolution=72".to_string(),
                    "-dGrayImageResolution=72".to_string(),
                    "-dMonoImageResolution=72".to_string(),
                    "-dColorImageDownsampleType=/Bicubic".to_string(),
                    "-dGrayImageDownsampleType=/Bicubic".to_string(),
                ]);
            }
            CompressionPreset::Ebook => {
                args.extend([
                    "-dPDFSETTINGS=/ebook".to_string(),
                    "-dDownsampleColorImages=true".to_string(),
                    "-dDownsampleGrayImages=true".to_string(),
                    "-dDownsampleMonoImages=true".to_string(),
                    "-dColorImageResolution=150".to_string(),
                    "-dGrayImageResolution=150".to_string(),
                    "-dMonoImageResolution=150".to_string(),
                    "-dColorImageDownsampleType=/Bicubic".to_string(),
                    "-dGrayImageDownsampleType=/Bicubic".to_string(),
                ]);
            }
            CompressionPreset::Printer => {
                args.extend([
                    "-dPDFSETTINGS=/printer".to_string(),
                    "-dDownsampleColorImages=true".to_string(),
                    "-dDownsampleGrayImages=true".to_string(),
                    "-dDownsampleMonoImages=true".to_string(),
                    "-dColorImageResolution=300".to_string(),
                    "-dGrayImageResolution=300".to_string(),
                    "-dMonoImageResolution=300".to_string(),
                    "-dColorImageDownsampleType=/Bicubic".to_string(),
                    "-dGrayImageDownsampleType=/Bicubic".to_string(),
                ]);
            }
            CompressionPreset::Prepress => {
                args.extend([
                    "-dPDFSETTINGS=/prepress".to_string(),
                    "-dDownsampleColorImages=true".to_string(),
                    "-dDownsampleGrayImages=true".to_string(),
                    "-dColorImageResolution=300".to_string(),
                    "-dGrayImageResolution=300".to_string(),
                    "-dMonoImageResolution=1200".to_string(),
                    "-dColorImageDownsampleType=/Bicubic".to_string(),
                    "-dGrayImageDownsampleType=/Bicubic".to_string(),
                ]);
            }
            CompressionPreset::Custom { dpi, quality } => {
                args.extend([
                    "-dPDFSETTINGS=/ebook".to_string(),
                    format!("-dDownsampleColorImages=true"),
                    format!("-dDownsampleGrayImages=true"),
                    format!("-dDownsampleMonoImages=true"),
                    format!("-dColorImageResolution={}", dpi),
                    format!("-dGrayImageResolution={}", dpi),
                    format!("-dMonoImageResolution={}", dpi),
                    "-dColorImageDownsampleType=/Bicubic".to_string(),
                    "-dGrayImageDownsampleType=/Bicubic".to_string(),
                    format!("-dJPEGQ={}", quality),
                    "-dAutoFilterColorImages=false".to_string(),
                    "-dAutoFilterGrayImages=false".to_string(),
                    "-dColorImageFilter=/DCTEncode".to_string(),
                    "-dGrayImageFilter=/DCTEncode".to_string(),
                ]);
            }
        }

        // NOTE: Do NOT add -dQUIET — we need stderr output for progress parsing
        args
    }

    pub fn from_str(s: &str, custom_dpi: Option<u32>, custom_quality: Option<u8>) -> Self {
        match s.to_lowercase().as_str() {
            "screen" => CompressionPreset::Screen,
            "ebook" => CompressionPreset::Ebook,
            "printer" => CompressionPreset::Printer,
            "prepress" => CompressionPreset::Prepress,
            "custom" => CompressionPreset::Custom {
                dpi: custom_dpi.unwrap_or(150),
                quality: custom_quality.unwrap_or(80),
            },
            _ => CompressionPreset::Ebook,
        }
    }

    pub fn label(&self) -> &str {
        match self {
            CompressionPreset::Screen => "screen",
            CompressionPreset::Ebook => "ebook",
            CompressionPreset::Printer => "printer",
            CompressionPreset::Prepress => "prepress",
            CompressionPreset::Custom { .. } => "custom",
        }
    }
}
