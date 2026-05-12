import { useState } from 'react'
import { History, Settings, Trash2 } from 'lucide-react'
import { DropZone } from './components/DropZone'
import { ModeSelector } from './components/ModeSelector'
import { FileQueue } from './components/FileQueue'
import { PreviewPanel } from './components/PreviewPanel'
import { HistoryDrawer } from './components/HistoryDrawer'
import { SettingsModal } from './components/SettingsModal'
import { useCompressStore } from './store/useCompressStore'

function App() {
  const [historyOpen, setHistoryOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { files, clearQueue, isProcessing } = useCompressStore()

  const waitingCount = files.filter((f) => f.status === 'waiting').length
  const doneCount = files.filter((f) => f.status === 'done').length

  return (
    <div className="flex flex-col h-screen bg-app text-slate-200 overflow-hidden select-none">
      {/* ── Top Bar ─────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-slate-800/80 bg-surface/60 backdrop-blur-sm flex-shrink-0">
        {/* Logo + Title */}
        <div className="flex items-center gap-3">
          <img
            src="/kim.png"
            alt="Logo"
            className="w-8 h-8 rounded-xl object-cover shadow-lg"
          />
          <div>
            <h1 className="text-sm font-bold text-slate-100 leading-none">Compress PDF suka-suka kalian</h1>

          </div>
        </div>

        {/* Status pill */}
        {files.length > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/50">
            <span className="text-xs text-slate-400">
              {doneCount > 0 ? (
                <><span className="text-emerald-400 font-semibold">{doneCount}</span> selesai</>
              ) : (
                <><span className="text-indigo-400 font-semibold">{waitingCount}</span> menunggu</>
              )}
            </span>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-1.5">
          {files.length > 0 && !isProcessing && (
            <button
              onClick={clearQueue}
              title="Bersihkan antrian"
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 px-2.5 py-1.5 rounded-lg transition-colors"
            >
              <Trash2 size={13} />
              <span>Bersihkan</span>
            </button>
          )}
          <button
            onClick={() => setHistoryOpen(true)}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            <History size={14} />
            <span>Riwayat</span>
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            <Settings size={14} />
            <span>Pengaturan</span>
          </button>
        </div>
      </header>

      {/* ── Main Content ────────────────────────────────────── */}
      <main className="flex flex-1 overflow-hidden">
        {/* Left Panel — 60% */}
        <section className="flex flex-col flex-[6] gap-3 p-4 overflow-hidden border-r border-slate-800/60">
          {/* DropZone */}
          <DropZone />

          {/* File Queue */}
          <div className="flex-1 overflow-hidden flex flex-col gap-2">
            {files.length > 0 && (
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-0.5">
                Antrian File ({files.length})
              </p>
            )}
            <div className="flex-1 overflow-y-auto pr-0.5">
              <FileQueue />
            </div>
          </div>
        </section>

        {/* Right Sidebar — 40% */}
        <aside className="flex flex-col flex-[4] p-4 gap-4 overflow-y-auto scrollbar-thin bg-slate-900/20">
          <ModeSelector />
          <div className="h-px bg-slate-800/60" />
          <PreviewPanel />
        </aside>
      </main>

      {/* ── Drawers / Modals ────────────────────────────────── */}
      <HistoryDrawer open={historyOpen} onClose={() => setHistoryOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}

export default App
