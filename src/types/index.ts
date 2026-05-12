export type CompressPreset = 'screen' | 'ebook' | 'printer' | 'prepress' | 'custom'

export interface FileItem {
  id: string
  name: string
  path: string
  size: number
  status: 'waiting' | 'compressing' | 'done' | 'error'
  progress: number
  outputSize?: number
  reductionPercent?: number
  outputPath?: string
  errorMessage?: string
}

export interface CompressSettings {
  preset: CompressPreset
  customDpi: number
  customQuality: number
  outputDir: string
  suffix: string
}

export interface HistoryEntry {
  id: string
  filename: string
  inputSize: number
  outputSize: number
  reductionPercent: number
  preset: string
  outputPath: string
  createdAt: string
}

export interface CompressResult {
  file_id: string
  input_size: number
  output_size: number
  reduction_percent: number
  output_path: string
}

export interface ProgressPayload {
  file_id: string
  percent: number
}

export interface ErrorPayload {
  file_id: string
  message: string
}
