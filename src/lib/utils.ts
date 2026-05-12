/**
 * Format bytes to human-readable string
 */
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

/**
 * Truncate filename to maxLen characters with ellipsis in middle
 */
export function truncateFilename(name: string, maxLen = 30): string {
  if (name.length <= maxLen) return name
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.')) : ''
  const base = name.slice(0, name.length - ext.length)
  const half = Math.floor((maxLen - ext.length - 3) / 2)
  return `${base.slice(0, half)}…${base.slice(-half)}${ext}`
}

/**
 * Format ISO date string to locale display
 */
export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

/**
 * Get color class based on reduction percentage
 */
export function getReductionColor(percent: number): string {
  if (percent >= 30) return 'text-emerald-400'
  if (percent >= 10) return 'text-amber-400'
  return 'text-rose-400'
}

export function getReductionBgClass(percent: number): string {
  if (percent >= 30) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  if (percent >= 10) return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
  return 'bg-rose-500/20 text-rose-400 border-rose-500/30'
}

/**
 * Clamp a number between min and max
 */
export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max)
}
