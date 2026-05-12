import { Monitor, BookOpen, Printer, Award, Sliders } from 'lucide-react'
import { useCompressStore } from '../store/useCompressStore'
import { CompressPreset } from '../types'


interface PresetCard {
  id: CompressPreset
  label: string
  description: string
  dpi: string
  icon: React.ReactNode
  color: string
}

const PRESETS: PresetCard[] = [
  {
    id: 'screen',
    label: 'Screen',
    description: 'Untuk layar & web',
    dpi: '72 DPI',
    icon: <Monitor size={20} />,
    color: 'cyan',
  },
  {
    id: 'ebook',
    label: 'eBook',
    description: 'Dokumen digital',
    dpi: '150 DPI',
    icon: <BookOpen size={20} />,
    color: 'indigo',
  },
  {
    id: 'printer',
    label: 'Printer',
    description: 'Kualitas cetak',
    dpi: '300 DPI',
    icon: <Printer size={20} />,
    color: 'violet',
  },
  {
    id: 'prepress',
    label: 'Prepress',
    description: 'Cetak profesional',
    dpi: '300 DPI+',
    icon: <Award size={20} />,
    color: 'amber',
  },
]

const COLOR_MAP: Record<string, { bg: string; border: string; text: string; icon: string }> = {
  cyan:   { bg: 'bg-cyan-500/10',   border: 'border-cyan-500/60',   text: 'text-cyan-300',   icon: 'text-cyan-400' },
  indigo: { bg: 'bg-indigo-500/10', border: 'border-indigo-500/60', text: 'text-indigo-300', icon: 'text-indigo-400' },
  violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/60', text: 'text-violet-300', icon: 'text-violet-400' },
  amber:  { bg: 'bg-amber-500/10',  border: 'border-amber-500/60',  text: 'text-amber-300',  icon: 'text-amber-400' },
}

export function ModeSelector() {
  const { settings, updateSettings, isProcessing } = useCompressStore()

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Mode Kompresi
      </h3>

      {/* Preset Cards Grid */}
      <div className="grid grid-cols-2 gap-2">
        {PRESETS.map((preset) => {
          const isActive = settings.preset === preset.id
          const c = COLOR_MAP[preset.color]
          return (
            <button
              key={preset.id}
              onClick={() => !isProcessing && updateSettings({ preset: preset.id })}
              disabled={isProcessing}
              className={`
                relative flex flex-col gap-2 p-3 rounded-xl border text-left
                transition-all duration-200 cursor-pointer
                disabled:opacity-50 disabled:cursor-not-allowed
                ${isActive
                  ? `${c.bg} ${c.border} shadow-sm`
                  : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600 hover:bg-slate-800'
                }
              `}
            >
              {isActive && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-current opacity-80 animate-pulse" style={{ color: 'inherit' }} />
              )}
              <span className={isActive ? c.icon : 'text-slate-500'}>
                {preset.icon}
              </span>
              <div>
                <p className={`text-sm font-semibold ${isActive ? c.text : 'text-slate-300'}`}>
                  {preset.label}
                </p>
                <p className="text-xs text-slate-500">{preset.description}</p>
                <p className={`text-xs font-mono mt-0.5 ${isActive ? c.icon : 'text-slate-600'}`}>
                  {preset.dpi}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Custom Card */}
      <button
        onClick={() => !isProcessing && updateSettings({ preset: 'custom' })}
        disabled={isProcessing}
        className={`
          w-full flex items-center gap-3 p-3 rounded-xl border text-left
          transition-all duration-200 cursor-pointer
          disabled:opacity-50 disabled:cursor-not-allowed
          ${settings.preset === 'custom'
            ? 'bg-rose-500/10 border-rose-500/50'
            : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600'
          }
        `}
      >
        <Sliders size={18} className={settings.preset === 'custom' ? 'text-rose-400' : 'text-slate-500'} />
        <span className={`text-sm font-semibold ${settings.preset === 'custom' ? 'text-rose-300' : 'text-slate-300'}`}>
          Custom
        </span>
      </button>

      {/* Custom Controls */}
      {settings.preset === 'custom' && (
        <div className="space-y-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 animate-fadeIn">
          {/* DPI Slider */}
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs text-slate-400">Resolusi (DPI)</label>
              <span className="text-xs font-mono text-rose-400">{settings.customDpi}</span>
            </div>
            <input
              type="range"
              min={0}
              max={600}
              step={1}
              value={settings.customDpi}
              disabled={isProcessing}
              onChange={(e) => updateSettings({ customDpi: Number(e.target.value) })}
              className="w-full h-1.5 accent-rose-500 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-600 mt-0.5">
              <span>0</span><span>600</span>
            </div>
          </div>

          {/* Quality Slider */}
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs text-slate-400">Kualitas JPEG</label>
              <span className="text-xs font-mono text-rose-400">{settings.customQuality}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={settings.customQuality}
              disabled={isProcessing}
              onChange={(e) => updateSettings({ customQuality: Number(e.target.value) })}
              className="w-full h-1.5 accent-rose-500 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-600 mt-0.5">
              <span>0%</span><span>100%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
