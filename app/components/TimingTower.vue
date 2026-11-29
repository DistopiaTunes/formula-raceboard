<script setup lang="ts">
import type { StandingRow } from '~/composables/useRaceData'

const props = withDefaults(defineProps<{
  rows: StandingRow[]
  mode?: 'time' | 'speed'
  showTrack?: boolean
  showSectors?: boolean
  limit?: number
}>(), { mode: 'time', limit: 0 })

const visible = computed(() => (props.limit ? props.rows.slice(0, props.limit) : props.rows))
const leaderSpeed = computed(() => props.rows[0]?.avgSpeed ?? 0)

const gridVars = computed(() => {
  const cols = (sectors: boolean) => {
    const c = ['56px', 'minmax(0, 2.2fr)']
    if (props.showTrack) c.push('minmax(0, 1.4fr)')
    if (sectors && props.showSectors) c.push('minmax(0, 1fr)', 'minmax(0, 1fr)', 'minmax(0, 1fr)')
    c.push('minmax(0, 1.2fr)', 'minmax(0, 1fr)', 'minmax(0, 1fr)')
    return c.join(' ')
  }
  return { '--cols': cols(true), '--cols-md': cols(false) }
})
</script>

<template>
  <div class="tower" :style="gridVars" role="table" :aria-label="mode === 'speed' ? 'Ranking por velocidade média' : 'Classificação'">
    <div class="row head" role="row">
      <span>Pos</span>
      <span>Piloto</span>
      <span v-if="showTrack" class="hide-sm">Pista</span>
      <template v-if="showSectors">
        <span class="hide-md">S1</span><span class="hide-md">S2</span><span class="hide-md">S3</span>
      </template>
      <span class="r">{{ mode === 'speed' ? 'Vel. média' : 'Tempo' }}</span>
      <span class="r hide-sm">{{ mode === 'speed' ? 'Volta' : 'Gap' }}</span>
      <span class="r hide-sm">{{ mode === 'speed' ? 'Dif.' : 'Int.' }}</span>
    </div>

    <TransitionGroup name="tower" tag="div" appear>
      <NuxtLink
        v-for="(row, i) in visible" :key="row.lap.id" :to="row.pilot ? `/pilotos/${row.pilot.id}` : '/pilotos'"
        class="row" role="row" :style="{ '--i': i, '--team': (row.pilot?.color as string) || 'var(--red)' }"
      >
        <span class="pos mono" :class="{ p1: row.position === 1 }">{{ row.position }}</span>
        <span class="driver">
          <span class="team-bar" />
          <span class="code mono">{{ pilotCode(row.pilot) }}</span>
          <span class="name">{{ row.pilot?.name ?? 'Piloto removido' }}</span>
        </span>
        <span v-if="showTrack" class="hide-sm muted small ellipsis">{{ row.track?.name ?? '—' }}</span>
        <template v-if="showSectors">
          <span v-for="(s, si) in row.sectors" :key="si" class="mono hide-md small" :class="s.color ? `t-${s.color}` : 'muted'">
            {{ s.time != null ? formatLapTime(s.time) : '—' }}
          </span>
        </template>
        <template v-if="mode === 'speed'">
          <span class="r mono strong">{{ fmt(row.avgSpeed, 2) }} <small class="muted">km/h</small></span>
          <span class="r mono hide-sm muted">{{ formatLapTime(row.time) }}</span>
          <span class="r mono hide-sm muted">{{ row.position === 1 ? '—' : `−${fmt(leaderSpeed - (row.avgSpeed ?? 0), 2)}` }}</span>
        </template>
        <template v-else>
          <span class="r mono strong" :class="{ 't-purple': row.position === 1 }">{{ formatLapTime(row.time) }}</span>
          <span class="r mono hide-sm muted">{{ row.position === 1 ? 'LÍDER' : `+${formatLapTime(row.gap)}` }}</span>
          <span class="r mono hide-sm muted">{{ row.position === 1 ? '—' : `+${formatLapTime(row.interval)}` }}</span>
        </template>
      </NuxtLink>
    </TransitionGroup>

    <p v-if="!rows.length" class="empty muted">Nenhum tempo registrado ainda.</p>
  </div>
</template>

<style scoped>
.tower { background: var(--bg-2); border: 1px solid var(--line-soft); border-radius: var(--radius); overflow: hidden; }
.row {
  display: grid;
  grid-template-columns: var(--cols);
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--line-soft);
  position: relative;
}
.row:not(.head)::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgb(225 6 0 / 0.16), transparent 60%);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.45s var(--ease-race);
}
.row:not(.head):hover::before { transform: scaleX(1); }
.row > * { position: relative; }
.head {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--dim);
  background: var(--panel);
}
.r { text-align: right; }
.pos {
  display: grid;
  place-items: center;
  width: 32px;
  height: 28px;
  background: #fff;
  color: #0a0a0d;
  font-weight: 600;
  transform: skewX(var(--skew));
}
.pos.p1 { background: var(--red); color: #fff; }
.driver { display: flex; align-items: center; gap: 12px; min-width: 0; }
.team-bar { width: 4px; height: 22px; background: var(--team); flex: none; }
.code { font-weight: 600; letter-spacing: 0.06em; }
.name, .ellipsis { color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.92rem; }
.strong { font-weight: 600; }
.small, small { font-size: 0.8rem; }
.empty { padding: 28px 18px; margin: 0; text-align: center; }

.tower-enter-active { transition: opacity 0.5s var(--ease-out), transform 0.6s var(--ease-out); transition-delay: calc(var(--i) * 55ms); }
.tower-enter-from { opacity: 0; transform: translateX(40px); }
.tower-move { transition: transform 0.5s var(--ease-race); }

@media (max-width: 960px) {
  .hide-md { display: none; }
  .row { grid-template-columns: var(--cols-md); }
}
@media (max-width: 600px) {
  .hide-sm { display: none; }
  .row { grid-template-columns: 40px minmax(0, 1fr) auto; }
  .row { padding: 12px; gap: 10px; }
  .name { display: none; }
}
</style>
