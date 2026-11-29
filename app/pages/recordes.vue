<script setup lang="ts">
const { data, find, trackStandings, trackRecord, globalRanking, ready } = useRaceData()
await ready
useSeoMeta({ title: 'Recordes — Formula Raceboard' })

const tab = ref<string>('global')
const tabs = computed(() => [
  { id: 'global', label: 'Global' },
  ...data.value.tracks.map(t => ({ id: t.id, label: String(t.name) })),
])
const currentTrack = computed(() => data.value.tracks.find(t => t.id === tab.value))
const rows = computed(() => (currentTrack.value ? trackStandings(currentTrack.value.id) : globalRanking.value))
const record = computed(() => (currentTrack.value ? trackRecord(currentTrack.value) : null))

/** Últimas voltas registradas */
const recent = computed(() =>
  [...data.value.laps]
    .sort((a, b) => String(b.date ?? b.createdAt).localeCompare(String(a.date ?? a.createdAt)))
    .slice(0, 8))
</script>

<template>
  <div>
    <PageHero eyebrow="Live timing" title="Recordes" lead="Classificação por pista com gap, intervalo e setores — e o ranking global por velocidade média." />

    <div class="container">
      <div class="tabs" role="tablist">
        <button
          v-for="t in tabs" :key="t.id" role="tab" :aria-selected="tab === t.id"
          class="tab" :class="{ on: tab === t.id }" @click="tab = t.id"
        >
          {{ t.label }}
        </button>
      </div>

      <Transition name="swap" mode="out-in">
        <div :key="tab">
          <div v-if="currentTrack" class="track-head">
            <div>
              <p class="eyebrow">{{ currentTrack.location || 'Circuito' }}</p>
              <h2 class="display">{{ currentTrack.name }}</h2>
              <p class="mono muted">{{ fmt(currentTrack.length) }} m · {{ fmt(currentTrack.turns) }} curvas</p>
            </div>
            <div class="rec">
              <span class="label">Recorde</span>
              <span class="mono t-purple rec-time">{{ record ? formatLapTime(record.time) : '—' }}</span>
              <span class="muted">{{ record?.pilot?.name }}</span>
            </div>
          </div>
          <p v-else class="muted intro">
            Melhor velocidade média de cada piloto em qualquer pista (extensão ÷ tempo da volta).
          </p>

          <TimingTower :rows="rows" :mode="currentTrack ? 'time' : 'speed'" :show-sectors="!!currentTrack" :show-track="!currentTrack" />
        </div>
      </Transition>

      <section v-if="recent.length" class="recent">
        <SectionHeading eyebrow="Cronometragem" title="Últimas voltas" />
        <div class="recent-list">
          <div v-for="(lap, i) in recent" :key="lap.id" v-reveal class="recent-row" :style="{ '--reveal-delay': `${i * 50}ms` }">
            <span class="mono muted">{{ lap.date ? new Date(lap.date + 'T12:00').toLocaleDateString('pt-BR') : '—' }}</span>
            <span class="strong">{{ find('pilots', lap.pilotId)?.name ?? '—' }}</span>
            <span class="muted">{{ find('tracks', lap.trackId)?.name ?? '—' }}</span>
            <span class="muted">{{ optionLabel(fieldOf('laps', 'session'), lap.session) }}</span>
            <span class="mono r">{{ formatLapTime(lap.time) }}</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tabs { display: flex; gap: 4px; margin: 48px 0 32px; overflow-x: auto; scrollbar-width: none; border-bottom: 1px solid var(--line); }
.tab {
  position: relative;
  flex: none;
  padding: 14px 20px;
  background: none;
  border: 0;
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
  cursor: pointer;
}
.tab::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 3px;
  background: var(--red);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.45s var(--ease-race);
}
.tab.on { color: var(--text); }
.tab.on::after { transform: scaleX(1); }

.track-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 20px; margin-bottom: 26px; }
.track-head h2 { font-size: 2.6rem; margin: 6px 0; }
.track-head p { margin: 0; }
.rec { display: flex; flex-direction: column; align-items: flex-end; }
.rec .label { margin: 0; }
.rec-time { font-size: 2.2rem; font-weight: 600; line-height: 1.1; }
.intro { margin: 0 0 24px; }

.swap-enter-active, .swap-leave-active { transition: opacity 0.3s, transform 0.4s var(--ease-race); }
.swap-enter-from { opacity: 0; transform: translateX(50px) skewX(-4deg); }
.swap-leave-to { opacity: 0; transform: translateX(-50px) skewX(-4deg); }

.recent { padding-top: 110px; }
.recent-list { border: 1px solid var(--line-soft); }
.recent-row {
  display: grid;
  grid-template-columns: 110px 1.5fr 1.5fr 1fr 110px;
  gap: 16px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--line-soft);
  font-size: 0.92rem;
}
.strong { font-weight: 700; }
.r { text-align: right; }
@media (max-width: 760px) {
  .recent-row { grid-template-columns: 1fr auto; }
  .recent-row > :nth-child(1), .recent-row > :nth-child(3), .recent-row > :nth-child(4) { display: none; }
}
</style>
