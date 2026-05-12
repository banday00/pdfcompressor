import { useEffect, useState } from 'react'
import { open } from '@tauri-apps/plugin-dialog'
import { Store } from '@tauri-apps/plugin-store'
import { X, Settings, FolderOpen, Loader2, Save } from 'lucide-react'
import { useCompressStore } from '../store/useCompressStore'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

const STORE_FILE = 'settings.json'
const STORE_KEY = 'user_settings'

export function SettingsModal({ open: isOpen, onClose }: SettingsModalProps) {
  const { settings, updateSettings } = useCompressStore()
  const [localOutputDir, setLocalOutputDir] = useState(settings.outputDir)
  const [localSuffix, setLocalSuffix] = useState(settings.suffix)
  const [sameFolder, setSameFolder] = useState(settings.outputDir === '')
  const [saving, setSaving] = useState(false)

  // Load persisted settings on first mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const store = await Store.load(STORE_FILE)
        const saved = await store.get<{ outputDir: string; suffix: string }>(STORE_KEY)
        if (saved) {
          updateSettings({ outputDir: saved.outputDir, suffix: saved.suffix })
        }
      } catch {
        // First run, no saved settings — use defaults
      }
    }
    loadSettings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync local state when modal opens
  useEffect(() => {
    if (isOpen) {
      setLocalOutputDir(settings.outputDir)
      setLocalSuffix(settings.suffix)
      setSameFolder(settings.outputDir === '')
    }
  }, [isOpen, settings])

  const browseFolder = async () => {
    try {
      const selected = await open({ directory: true, multiple: false })
      if (selected && typeof selected === 'string') {
        setLocalOutputDir(selected)
        setSameFolder(false)
      }
    } catch (err) {
      console.error('Folder dialog error:', err)
    }
  }

  const handleSameFolder = (checked: boolean) => {
    setSameFolder(checked)
    if (checked) setLocalOutputDir('')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const finalDir = sameFolder ? '' : localOutputDir
      updateSettings({ outputDir: finalDir, suffix: localSuffix })

      // Persist to tauri-plugin-store
      const store = await Store.load(STORE_FILE)
      await store.set(STORE_KEY, { outputDir: finalDir, suffix: localSuffix })
      await store.save()

      onClose()
    } catch (err) {
      console.error('Save settings error:', err)
    } finally {
      setSaving(false)
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#1a1a2e] border border-slate-700/60 rounded-2xl shadow-2xl animate-scaleIn">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50">
            <div className="flex items-center gap-2.5">
              <Settings size={18} className="text-indigo-400" />
              <h2 className="text-base font-semibold text-slate-200">Pengaturan</h2>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-300 hover:bg-slate-700/50 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-5">
            {/* Same folder toggle */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-300">Simpan di folder yang sama</p>
                <p className="text-xs text-slate-500 mt-0.5">Output PDF disimpan di folder file asli</p>
              </div>
              <button
                onClick={() => handleSameFolder(!sameFolder)}
                className={`
                  relative w-10 h-6 rounded-full transition-colors duration-200 flex-shrink-0 cursor-pointer
                  ${sameFolder ? 'bg-indigo-600' : 'bg-slate-700'}
                `}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${sameFolder ? 'translate-x-5' : 'translate-x-1'}`} />
              </button>
            </div>

            {/* Output folder picker */}
            <div className={`space-y-2 transition-opacity duration-200 ${sameFolder ? 'opacity-40 pointer-events-none' : ''}`}>
              <label className="text-sm font-medium text-slate-300">Folder Output</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={localOutputDir}
                  onChange={(e) => setLocalOutputDir(e.target.value)}
                  placeholder="Pilih folder output…"
                  className="flex-1 bg-slate-800/80 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-colors"
                />
                <button
                  onClick={browseFolder}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-700/60 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-sm transition-colors"
                >
                  <FolderOpen size={14} />
                  Browse
                </button>
              </div>
            </div>

            {/* Suffix */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Suffix Nama File</label>
              <input
                type="text"
                value={localSuffix}
                onChange={(e) => setLocalSuffix(e.target.value)}
                placeholder="_compressed"
                className="w-full bg-slate-800/80 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-colors font-mono"
              />
              <p className="text-xs text-slate-600">
                Contoh: <span className="font-mono text-slate-500">dokumen{localSuffix || '_compressed'}.pdf</span>
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2.5 px-6 py-4 border-t border-slate-700/50">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 rounded-lg transition-colors"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors disabled:opacity-60"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Simpan
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
