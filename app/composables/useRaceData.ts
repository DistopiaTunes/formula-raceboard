import type { BaseItem, CollectionKey, RaceData } from '#shared/utils/collections'

export type SectorColor = 'purple' | 'green' | 'yellow' | null

export interface StandingRow {
  position: number
  lap: BaseItem
  pilot: BaseItem | undefined
  track: BaseItem | undefined
  time: number
  gap: number
  interval: number
  avgSpeed: number | null
  sectors: { time: number | null, color: SectorColor }[]
}

const emptyData = (): RaceData =>
  Object.fromEntries(COLLECTION_KEYS.map(k => [k, []])) as unknown as RaceData

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/**
 * Todos os cadastros, compartilhados entre componentes (uma única requisição).
 * Nas páginas, use `await useRaceData().ready` para o SSR já renderizar com dados.
 */
export function useRaceData() {
  const request = useFetch<RaceData>('/api/data', {
    key: 'race-data',
    default: emptyData,
  })
  const { data, pending, error, refresh } = request
  const ready = Promise.resolve(request).then(() => undefined)

  const all = computed<RaceData>(() => ({ ...emptyData(), ...(data.value ?? {}) }))

  const index = computed(() => {
    const map = {} as Record<CollectionKey, Map<string, BaseItem>>
    for (const key of COLLECTION_KEYS) map[key] = new Map(all.value[key].map(i => [i.id, i]))
    return map
  })

  const find = (collection: CollectionKey, id: unknown) =>
    typeof id === 'string' ? index.value[collection].get(id) : undefined

  /** Nome legível de um item (equipamentos ganham o nome da marca na frente). */
  function titleOf(collection: CollectionKey, id: unknown): string {
    const item = find(collection, id)
    if (!item) return '—'
    const def = getCollection(collection)
    const title = String(item[def.titleField] ?? '')
    if (['motors', 'wheels', 'bearings'].includes(collection)) {
      const brand = find('brands', item.brandId)
      return brand ? `${brand.name} ${title}` : title
    }
    return collection === 'laps' ? formatLapTime(item.time) : title
  }

  /** Classificação de uma pista: melhor volta de cada piloto, com gaps e setores. */
  function trackStandings(trackId: string): StandingRow[] {
    const track = find('tracks', trackId)
    const best = new Map<string, BaseItem>()
    for (const lap of all.value.laps) {
      if (lap.trackId !== trackId || num(lap.time) == null) continue
      const key = String(lap.pilotId)
      const current = best.get(key)
      if (!current || (lap.time as number) < (current.time as number)) best.set(key, lap)
    }
    const laps = [...best.values()].sort((a, b) => (a.time as number) - (b.time as number))

    // melhor setor absoluto (roxo) entre todas as voltas da pista
    const trackLaps = all.value.laps.filter(l => l.trackId === trackId)
    const bestSector = (['s1', 's2', 's3'] as const).map(s =>
      Math.min(...trackLaps.map(l => num(l[s]) ?? Infinity)))
    // melhor setor pessoal (verde)
    const personalSector = (pilotId: unknown, s: 's1' | 's2' | 's3') =>
      Math.min(...trackLaps.filter(l => l.pilotId === pilotId).map(l => num(l[s]) ?? Infinity))

    const leader = laps[0]?.time as number | undefined
    return laps.map((lap, i) => {
      const time = lap.time as number
      return {
        position: i + 1,
        lap,
        pilot: find('pilots', lap.pilotId),
        track,
        time,
        gap: leader ? time - leader : 0,
        interval: i ? time - (laps[i - 1]!.time as number) : 0,
        avgSpeed: averageSpeed(track?.length, time),
        sectors: (['s1', 's2', 's3'] as const).map((s, si) => {
          const t = num(lap[s])
          if (t == null) return { time: null, color: null }
          const color: SectorColor = t <= bestSector[si]! ? 'purple' : t <= personalSector(lap.pilotId, s) ? 'green' : 'yellow'
          return { time: t, color }
        }),
      }
    })
  }

  /** Recorde da pista: a melhor entre as voltas cadastradas e o recorde manual. */
  function trackRecord(track: BaseItem) {
    const top = trackStandings(track.id)[0]
    const manual = num(track.recordTime)
    if (top && (manual == null || top.time <= manual)) {
      return { time: top.time, pilot: top.pilot, date: top.lap.date as string | null }
    }
    if (manual != null) {
      return { time: manual, pilot: find('pilots', track.recordPilotId), date: track.recordDate as string | null }
    }
    return null
  }

  /** Melhor volta do piloto (cadastrada ou manual). */
  function pilotBest(pilot: BaseItem) {
    const laps = all.value.laps
      .filter(l => l.pilotId === pilot.id && num(l.time) != null)
      .sort((a, b) => (a.time as number) - (b.time as number))
    const lap = laps[0]
    const manual = num(pilot.bestLap)
    if (lap && (manual == null || (lap.time as number) <= manual)) {
      return { time: lap.time as number, track: find('tracks', lap.trackId) }
    }
    if (manual != null) return { time: manual, track: find('tracks', pilot.bestLapTrackId) }
    return null
  }

  /** Melhor volta do piloto em cada pista. */
  function pilotTrackBests(pilotId: string) {
    return all.value.tracks
      .map((track) => {
        const rows = trackStandings(track.id)
        const row = rows.find(r => r.lap.pilotId === pilotId)
        return row ? { ...row, of: rows.length } : null
      })
      .filter(Boolean) as (StandingRow & { of: number })[]
  }

  /**
   * Ranking global: compara pistas diferentes pela velocidade média da melhor volta
   * (extensão ÷ tempo). Considera a melhor média de cada piloto.
   */
  const globalRanking = computed(() => {
    const best = new Map<string, StandingRow>()
    for (const track of all.value.tracks) {
      for (const row of trackStandings(track.id)) {
        if (row.avgSpeed == null || !row.pilot) continue
        const current = best.get(row.pilot.id)
        if (!current || row.avgSpeed > (current.avgSpeed ?? 0)) best.set(row.pilot.id, row)
      }
    }
    const rows = [...best.values()].sort((a, b) => (b.avgSpeed ?? 0) - (a.avgSpeed ?? 0))
    return rows.map((r, i) => ({ ...r, position: i + 1 }))
  })

  /** Métricas de carreira derivadas (estilo F1). */
  function pilotStats(pilot: BaseItem) {
    const races = num(pilot.races) ?? 0
    const pct = (v: unknown) => (races ? ((num(v) ?? 0) / races) * 100 : null)
    const motor = find('motors', pilot.motorId)
    const weight = num(pilot.weight)
    const power = num(motor?.power)
    return {
      winRate: pct(pilot.wins),
      podiumRate: pct(pilot.podiums),
      poleRate: pct(pilot.poles),
      finishRate: races ? ((races - (num(pilot.dnf) ?? 0)) / races) * 100 : null,
      pointsPerRace: races ? (num(pilot.points) ?? 0) / races : null,
      powerToWeight: power && weight ? power / weight : null,
      lapsLogged: all.value.laps.filter(l => l.pilotId === pilot.id).length,
    }
  }

  /** Quantos pilotos usam cada equipamento. */
  function usageCount(field: 'brandId' | 'motorId' | 'wheelId' | 'bearingId', id: string) {
    return all.value.pilots.filter(p => p[field] === id).length
  }

  return {
    data: all, pending, error, refresh, ready,
    find, titleOf, trackStandings, trackRecord, pilotBest, pilotTrackBests, globalRanking, pilotStats, usageCount,
  }
}

export function pilotCode(pilot: BaseItem | undefined) {
  if (!pilot) return '---'
  const code = String(pilot.code ?? '').trim()
  if (code) return code.toUpperCase().slice(0, 3)
  const parts = String(pilot.name ?? '').trim().split(/\s+/)
  return (parts.at(-1) ?? '').slice(0, 3).toUpperCase() || '---'
}

export const fmt = (v: unknown, digits = 0) =>
  typeof v === 'number' && Number.isFinite(v)
    ? v.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })
    : '—'
