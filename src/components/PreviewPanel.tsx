import { Loader2, Zap } from 'lucide-react'
import { useCompressStore } from '../store/useCompressStore'
import { useCompress } from '../hooks/useCompress'
import { formatBytes } from '../lib/utils'

const PRESET_ESTIMATE: Record<string, number> = {
  screen: 85,
  ebook: 70,
  printer: 50,
  prepress: 40,
  custom: 60,
}

export function PreviewPanel() {
  const { files, settings } = useCompressStore()
  const { startCompress, isProcessing } = useCompress()

  const waitingFiles = files.filter((f) => f.status === 'waiting')
  const doneFiles = files.filter((f) => f.status === 'done')

  const totalInputSize = files.reduce((acc, f) => acc + (f.size || 0), 0)
  const totalOutputSize = doneFiles.reduce((acc, f) => acc + (f.outputSize || 0), 0)
  const totalInputDone = doneFiles.reduce((acc, f) => acc + (f.size || 0), 0)

  const estimatedReduction = PRESET_ESTIMATE[settings.preset] ?? 60
  const estimatedOutput = totalInputSize * (1 - estimatedReduction / 100)

  const hasActualResult = doneFiles.length > 0
  const actualReduction =
    totalInputDone > 0
      ? ((totalInputDone - totalOutputSize) / totalInputDone) * 100
      : 0

  const canCompress = waitingFiles.length > 0

  return (
    <div className="space-y-4">
      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-2">
        <StatBox label="Total File" value={`${files.length}`} sub="/ 50 maks" />
        <StatBox
          label="Ukuran Asli"
          value={totalInputSize > 0 ? formatBytes(totalInputSize) : '—'}
          sub="total input"
        />
        <StatBox
          label={hasActualResult ? 'Ukuran Hasil' : 'Estimasi'}
          value={hasActualResult
            ? formatBytes(totalOutputSize)
            : totalInputSize > 0 ? formatBytes(estimatedOutput) : '—'
          }
          sub={hasActualResult ? `−${actualReduction.toFixed(1)}%` : `~−${estimatedReduction}%`}
          highlight={hasActualResult}
        />
      </div>

      {/* SVG Bar Chart */}
      {totalInputSize > 0 && (
        <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Perbandingan Ukuran
          </p>
          <div className="space-y-2.5">
            <BarRow
              label="Sebelum"
              percent={100}
              size={totalInputSize}
              color="bg-slate-600"
            />
            <BarRow
              label={hasActualResult ? 'Sesudah' : 'Estimasi'}
              percent={hasActualResult
                ? (totalOutputSize / totalInputDone) * 100
                : 100 - estimatedReduction
              }
              size={hasActualResult ? totalOutputSize : estimatedOutput}
              color={hasActualResult ? 'bg-gradient-to-r from-indigo-500 to-cyan-500' : 'bg-gradient-to-r from-indigo-500/60 to-cyan-500/60'}
              dashed={!hasActualResult}
            />
          </div>
        </div>
      )}

      {/* Compress All Button */}
      <button
        onClick={startCompress}
        disabled={!canCompress || isProcessing}
        className={`
          w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl
          font-semibold text-sm transition-all duration-200
          ${canCompress && !isProcessing
            ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 hover:scale-[1.02] active:scale-[0.98]'
            : 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
          }
        `}
      >
        {isProcessing ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Memproses…</span>
          </>
        ) : (
          <>
            <Zap size={16} />
            <span>
              Compress All
              {waitingFiles.length > 0 && (
                <span className="ml-1.5 opacity-70">({waitingFiles.length} file)</span>
              )}
            </span>
          </>
        )}
      </button>
    </div>
  )
}

function StatBox({ label, value, sub, highlight }: {
  label: string; value: string; sub?: string; highlight?: boolean
}) {
  return (
    <div className="flex flex-col gap-0.5 p-3 rounded-xl bg-slate-800/60 border border-slate-700/40">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-base font-bold truncate ${highlight ? 'text-emerald-400' : 'text-slate-200'}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-slate-600">{sub}</p>}
    </div>
  )
}

function BarRow({ label, percent, size, color, dashed }: {
  label: string; percent: number; size: number; color: string; dashed?: boolean
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className={dashed ? 'text-slate-500' : 'text-slate-400'}>{label}</span>
        <span className={dashed ? 'text-slate-600 italic' : 'text-slate-300 font-medium'}>
          {formatBytes(size)}
        </span>
      </div>
      <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${Math.max(3, percent)}%` }}
        />
      </div>
    </div>
  )
}
