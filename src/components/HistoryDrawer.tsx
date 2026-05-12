import { useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { X, History, Trash2, FolderOpen, ArrowRight, Loader2 } from 'lucide-react'
import { HistoryEntry } from '../types'
import { formatBytes, formatDate, getReductionBgClass } from '../lib/utils'

interface HistoryDrawerProps {
  open: boolean
  onClose: () => void
}

export function HistoryDrawer({ open, onClose }: HistoryDrawerProps) {
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [clearing, setClearing] = useState(false)

  useEffect(() => {
    if (open) fetchHistory()
  }, [open])

  const fetchHistory = async () => {
    setLoading(true)
    try {
      const data = await invoke<HistoryEntry[]>('get_history')
      // Convert snake_case from Rust to camelCase
      const mapped = (data as any[]).map((d) => ({
        id: d.id,
        filename: d.filename,
        inputSize: d.input_size,
        outputSize: d.output_size,
        reductionPercent: d.reduction_percent,
        preset: d.preset,
        outputPath: d.output_path,
        createdAt: d.created_at,
      })) as HistoryEntry[]
      setEntries(mapped)
    } catch (err) {
      console.error('Failed to load history:', err)
    } finally {
      setLoading(false)
    }
  }

  const clearHistory = async () => {
    if (!confirm('Hapus semua riwayat kompresi?')) return
    setClearing(true)
    try {
      await invoke('clear_history')
      setEntries([])
    } catch (err) {
      console.error('Failed to clear history:', err)
    } finally {
      setClearing(false)
    }
  }

  const openFileLocation = async (outputPath: string) => {
    try {
      const { revealItemInDir } = await import('@tauri-apps/plugin-opener')
      await revealItemInDir(outputPath)
    } catch (e) {
      console.error('Cannot open folder:', e)
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div className={`
        fixed top-0 right-0 h-full w-[480px] z-50 flex flex-col
        bg-[#141420] border-l border-slate-700/60 shadow-2xl
        transition-transform duration-300 ease-out
        ${open ? 'translate-x-0' : 'translate-x-full'}
      `}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2.5">
            <History size={18} className="text-indigo-400" />
            <h2 className="text-base font-semibold text-slate-200">Riwayat Kompresi</h2>
            {entries.length > 0 && (
              <span className="text-xs bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-full px-2 py-0.5">
                {entries.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {entries.length > 0 && (
              <button
                onClick={clearHistory}
                disabled={clearing}
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                {clearing ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                Hapus Semua
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-slate-700/50 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 scrollbar-thin">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-40 gap-3">
              <Loader2 size={24} className="text-indigo-400 animate-spin" />
              <p className="text-sm text-slate-500">Memuat riwayat…</p>
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2 text-center">
              <History size={32} className="text-slate-700" />
              <p className="text-sm text-slate-600">Belum ada riwayat</p>
              <p className="text-xs text-slate-700">Riwayat akan muncul setelah kompresi berhasil</p>
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="group p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/50 hover:border-slate-600/60 transition-all duration-150"
              >
                {/* Filename + date */}
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{entry.filename}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{formatDate(entry.createdAt)}</p>
                  </div>
                  <span className="text-xs text-slate-600 bg-slate-700/50 px-2 py-0.5 rounded-full capitalize flex-shrink-0">
                    {entry.preset}
                  </span>
                </div>

                {/* Size comparison row */}
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-sm font-mono text-slate-400">{formatBytes(entry.inputSize)}</span>
                  <ArrowRight size={14} className="text-slate-600 flex-shrink-0" />
                  <span className="text-sm font-mono text-slate-300">{formatBytes(entry.outputSize)}</span>
                  <span className={`ml-auto text-xs px-2 py-0.5 rounded-full border font-semibold ${getReductionBgClass(entry.reductionPercent)}`}>
                    −{entry.reductionPercent.toFixed(1)}%
                  </span>
                </div>

                {/* Open folder button */}
                <button
                  onClick={() => openFileLocation(entry.outputPath)}
                  className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-indigo-400 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <FolderOpen size={12} />
                  Buka lokasi file
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  )
}
