import { FileText, X, AlertTriangle, CheckCircle, FolderOpen, Loader2 } from 'lucide-react'
import { useCompressStore } from '../store/useCompressStore'
import { formatBytes, truncateFilename, getReductionBgClass } from '../lib/utils'

export function FileQueue() {
  const { files, removeFile } = useCompressStore()

  const openFolder = async (outputPath: string) => {
    try {
      const { revealItemInDir } = await import('@tauri-apps/plugin-opener')
      await revealItemInDir(outputPath)
    } catch (e) {
      console.error('Cannot open folder:', e)
    }
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <FileText size={36} className="text-slate-700 mb-3" />
        <p className="text-sm text-slate-600">Belum ada file di antrian</p>
        <p className="text-xs text-slate-700 mt-1">Tambahkan PDF via drag & drop di atas</p>
      </div>
    )
  }

  return (
    <div className="space-y-2 overflow-y-auto max-h-full pr-1 scrollbar-thin">
      {files.map((file) => (
        <div
          key={file.id}
          className="group relative flex flex-col gap-2 p-3 rounded-xl bg-slate-800/60 border border-slate-700/50
            hover:border-slate-600/70 transition-all duration-150"
        >
          {/* Row 1: Icon + Name + Status + Delete */}
          <div className="flex items-center gap-3">
            {/* File icon with status indicator */}
            <div className="relative flex-shrink-0">
              <div className={`
                w-9 h-9 rounded-lg flex items-center justify-center
                ${file.status === 'done' ? 'bg-emerald-500/15' :
                  file.status === 'error' ? 'bg-rose-500/15' :
                  file.status === 'compressing' ? 'bg-indigo-500/15' :
                  'bg-slate-700/60'}
              `}>
                {file.status === 'compressing'
                  ? <Loader2 size={18} className="text-indigo-400 animate-spin" />
                  : file.status === 'done'
                    ? <CheckCircle size={18} className="text-emerald-400" />
                    : file.status === 'error'
                      ? <AlertTriangle size={18} className="text-rose-400" />
                      : <FileText size={18} className="text-slate-400" />
                }
              </div>
            </div>

            {/* Filename + size */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate leading-tight">
                {truncateFilename(file.name, 34)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {file.size > 0 ? formatBytes(file.size) : '—'}
                {file.status === 'done' && file.outputSize !== undefined && (
                  <> → <span className="text-slate-400">{formatBytes(file.outputSize)}</span></>
                )}
              </p>
            </div>

            {/* Reduction badge */}
            {file.status === 'done' && file.reductionPercent !== undefined && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${getReductionBgClass(file.reductionPercent)}`}>
                −{file.reductionPercent.toFixed(1)}%
              </span>
            )}

            {/* Action buttons */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {file.status === 'done' && file.outputPath && (
                <button
                  onClick={() => openFolder(file.outputPath!)}
                  title="Buka folder output"
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                >
                  <FolderOpen size={14} />
                </button>
              )}
              <button
                onClick={() => removeFile(file.id)}
                disabled={file.status === 'compressing'}
                title="Hapus dari antrian"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Progress bar */}
          {file.status === 'compressing' && (
            <div className="relative h-1 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-full transition-all duration-300"
                style={{ width: `${file.progress}%` }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
            </div>
          )}

          {/* Done: full green bar */}
          {file.status === 'done' && (
            <div className="h-0.5 bg-emerald-500/40 rounded-full" />
          )}

          {/* Error message */}
          {file.status === 'error' && file.errorMessage && (
            <p className="text-xs text-rose-400 leading-snug bg-rose-500/10 rounded-lg px-2 py-1.5">
              {file.errorMessage.length > 120
                ? file.errorMessage.slice(0, 120) + '…'
                : file.errorMessage}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
