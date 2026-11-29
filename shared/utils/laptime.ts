/** Tempos são armazenados em milissegundos. */

/** "1:02.345" | "62.345" | "62" → 62345 */
export function parseLapTime(input: string): number | null {
  const s = input.trim().replace(',', '.')
  const m = s.match(/^(?:(\d+):)?(\d{1,2}|\d+)(?:\.(\d{1,3}))?$/)
  if (!m) return null
  const minutes = Number(m[1] ?? 0)
  const seconds = Number(m[2])
  if (m[1] && seconds >= 60) return null
  const ms = Number((m[3] ?? '0').padEnd(3, '0'))
  return minutes * 60_000 + seconds * 1000 + ms
}

/** 62345 → "1:02.345" */
export function formatLapTime(ms: unknown): string {
  if (typeof ms !== 'number' || !Number.isFinite(ms)) return '—'
  const minutes = Math.floor(ms / 60_000)
  const seconds = Math.floor((ms % 60_000) / 1000)
  const millis = Math.round(ms % 1000)
  const sec = String(seconds).padStart(minutes ? 2 : 1, '0')
  return `${minutes ? `${minutes}:` : ''}${sec}.${String(millis).padStart(3, '0')}`
}

/** Diferença para o líder: "+0.412" */
export function formatGap(ms: number): string {
  if (!ms) return 'LÍDER'
  return `+${formatLapTime(ms)}`
}

/** Velocidade média em km/h a partir da extensão (m) e do tempo (ms) */
export function averageSpeed(lengthM: unknown, timeMs: unknown): number | null {
  if (typeof lengthM !== 'number' || typeof timeMs !== 'number' || !lengthM || !timeMs) return null
  return (lengthM / (timeMs / 1000)) * 3.6
}
