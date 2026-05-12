import { create } from 'zustand'
import { FileItem, CompressSettings, CompressResult } from '../types'

const MAX_QUEUE = 50

interface CompressStore {
  files: FileItem[]
  settings: CompressSettings
  isProcessing: boolean

  // File queue actions
  addFiles: (paths: string[]) => void
  removeFile: (id: string) => void
  clearQueue: () => void
  updateFileProgress: (id: string, percent: number) => void
  updateFileDone: (id: string, result: CompressResult) => void
  updateFileError: (id: string, message: string) => void

  // Settings actions
  updateSettings: (partial: Partial<CompressSettings>) => void
  setIsProcessing: (val: boolean) => void
}

const defaultSettings: CompressSettings = {
  preset: 'ebook',
  customDpi: 150,
  customQuality: 80,
  outputDir: '',
  suffix: '_compressed',
}

export const useCompressStore = create<CompressStore>((set, get) => ({
  files: [],
  settings: defaultSettings,
  isProcessing: false,

  addFiles: (paths: string[]) => {
    set((state) => {
      const existingPaths = new Set(state.files.map((f) => f.path))
      const newFiles: FileItem[] = []

      for (const path of paths) {
        if (existingPaths.has(path)) continue
        if (state.files.length + newFiles.length >= MAX_QUEUE) break

        const name = path.split(/[\\/]/).pop() || path

        // We'll get size asynchronously — start with 0 and update
        newFiles.push({
          id: crypto.randomUUID(),
          name,
          path,
          size: 0,
          status: 'waiting',
          progress: 0,
        })
      }

      return { files: [...state.files, ...newFiles] }
    })

    // Fetch file sizes asynchronously
    const state = get()
    const justAdded = state.files.filter((f) => f.size === 0 && paths.includes(f.path))
    justAdded.forEach(async (file) => {
      try {
        const { stat } = await import('@tauri-apps/plugin-fs')
        const info = await stat(file.path)
        set((s) => ({
          files: s.files.map((f) =>
            f.id === file.id ? { ...f, size: info.size ?? 0 } : f
          ),
        }))
      } catch {
        // ignore stat errors
      }
    })
  },

  removeFile: (id: string) => {
    set((state) => ({
      files: state.files.filter((f) => f.id !== id),
    }))
  },

  clearQueue: () => set({ files: [] }),

  updateFileProgress: (id: string, percent: number) => {
    set((state) => ({
      files: state.files.map((f) =>
        f.id === id ? { ...f, progress: percent, status: 'compressing' } : f
      ),
    }))
  },

  updateFileDone: (id: string, result: CompressResult) => {
    set((state) => ({
      files: state.files.map((f) =>
        f.id === id
          ? {
              ...f,
              status: 'done',
              progress: 100,
              outputSize: result.output_size,
              reductionPercent: result.reduction_percent,
              outputPath: result.output_path,
            }
          : f
      ),
    }))
  },

  updateFileError: (id: string, message: string) => {
    set((state) => ({
      files: state.files.map((f) =>
        f.id === id ? { ...f, status: 'error', errorMessage: message } : f
      ),
    }))
  },

  updateSettings: (partial: Partial<CompressSettings>) => {
    set((state) => ({ settings: { ...state.settings, ...partial } }))
  },

  setIsProcessing: (val: boolean) => set({ isProcessing: val }),
}))
