import { useCallback, useState } from 'react'
import { open } from '@tauri-apps/plugin-dialog'
import { Upload, FileText } from 'lucide-react'
import { useCompressStore } from '../store/useCompressStore'

export function DropZone() {
  const { addFiles, isProcessing } = useCompressStore()
  const [isDragOver, setIsDragOver] = useState(false)

  const handleFilePick = useCallback(async () => {
    if (isProcessing) return
    try {
      const selected = await open({
        multiple: true,
        filters: [{ name: 'PDF Files', extensions: ['pdf'] }],
      })
      if (!selected) return
      const paths = Array.isArray(selected) ? selected : [selected]
      addFiles(paths)
    } catch (err) {
      console.error('File dialog error:', err)
    }
  }, [addFiles, isProcessing])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      if (isProcessing) return

      const paths: string[] = []
      Array.from(e.dataTransfer.files).forEach((file) => {
        if (file.name.toLowerCase().endsWith('.pdf')) {
          // In Tauri, we can use the file path from the drag event
          // @ts-ignore - Tauri provides path property
          const filePath = file.path || (file as any).webkitRelativePath || file.name
          paths.push(filePath)
        }
      })
      if (paths.length > 0) addFiles(paths)
    },
    [addFiles, isProcessing]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback(() => setIsDragOver(false), [])

  return (
    <div
      onClick={handleFilePick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`
        relative flex flex-col items-center justify-center
        min-h-[160px] rounded-xl border-2 border-dashed
        transition-all duration-200 cursor-pointer select-none
        ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
        ${isDragOver
          ? 'border-indigo-400 bg-indigo-500/10 scale-[1.01]'
          : 'border-slate-600 bg-slate-800/40 hover:border-indigo-500/70 hover:bg-indigo-500/5'
        }
      `}
    >
      {/* Animated glow ring when dragging */}
      {isDragOver && (
        <div className="absolute inset-0 rounded-xl ring-2 ring-indigo-400/40 animate-pulse pointer-events-none" />
      )}

      <div className="flex flex-col items-center gap-3 px-6 py-6">
        <div className={`
          w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200
          ${isDragOver ? 'bg-indigo-500/30 scale-110' : 'bg-slate-700/60'}
        `}>
          {isDragOver
            ? <FileText size={26} className="text-indigo-400" />
            : <Upload size={26} className="text-slate-400" />
          }
        </div>

        <div className="text-center">
          <p className="text-sm font-medium text-slate-300">
            {isDragOver ? 'Lepaskan file PDF di sini' : 'Drag & drop file PDF'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            atau <span className="text-indigo-400 font-medium">klik untuk pilih file</span>
            {' '}· Maks 50 file
          </p>
        </div>
      </div>
    </div>
  )
}
