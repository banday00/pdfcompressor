import { useCallback, useEffect, useRef } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { listen, UnlistenFn } from '@tauri-apps/api/event'
import { useCompressStore } from '../store/useCompressStore'
import { CompressResult, ErrorPayload, ProgressPayload } from '../types'

export function useCompress() {
  const {
    files,
    settings,
    isProcessing,
    setIsProcessing,
    updateFileProgress,
    updateFileDone,
    updateFileError,
  } = useCompressStore()

  const unlistenRefs = useRef<UnlistenFn[]>([])

  // Cleanup listeners on unmount
  useEffect(() => {
    return () => {
      unlistenRefs.current.forEach((fn) => fn())
    }
  }, [])

  const startCompress = useCallback(async () => {
    const waitingFiles = files.filter((f) => f.status === 'waiting')
    if (waitingFiles.length === 0 || isProcessing) return

    setIsProcessing(true)

    // Set up event listeners
    const unProgress = await listen<ProgressPayload>('compress:progress', (event) => {
      updateFileProgress(event.payload.file_id, event.payload.percent)
    })

    const unDone = await listen<CompressResult>('compress:done', (event) => {
      updateFileDone(event.payload.file_id, event.payload)
    })

    const unError = await listen<ErrorPayload>('compress:error', (event) => {
      updateFileError(event.payload.file_id, event.payload.message)
    })

    unlistenRefs.current = [unProgress, unDone, unError]

    try {
      // Process files SEQUENTIALLY to avoid GS overload
      for (const file of waitingFiles) {
        try {
          await invoke('compress_pdf', {
            fileId: file.id,
            inputPath: file.path,
            outputPath: '',
            preset: settings.preset,
            customDpi: settings.preset === 'custom' ? settings.customDpi : null,
            customQuality: settings.preset === 'custom' ? settings.customQuality : null,
            outputDir: settings.outputDir || null,
            suffix: settings.suffix || '_compressed',
          })
        } catch (err) {
          // Individual file error — continue to next
          updateFileError(file.id, String(err))
        }
      }
    } finally {
      setIsProcessing(false)
      // Cleanup listeners
      unlistenRefs.current.forEach((fn) => fn())
      unlistenRefs.current = []
    }
  }, [files, settings, isProcessing, setIsProcessing, updateFileProgress, updateFileDone, updateFileError])

  return { startCompress, isProcessing }
}
