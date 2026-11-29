<script setup lang="ts">
const route = useRoute()
const { find, trackStandings, trackRecord, ready } = useRaceData()
await ready

const track = computed(() => find('tracks', route.params.id))
const standings = computed(() => (track.value ? trackStandings(track.value.id) : []))
const record = computed(() => (track.value ? trackRecord(track.value) : null))

const opt = (key: string) => optionLabel(fieldOf('tracks', key), track.value?.[key])
const turnsPerKm = computed(() => {
  const l = Number(track.value?.length), t = Number(track.value?.turns)
  return l && t ? (t / l) * 1000 : null
})
const recordSpeed = computed(() => (record.value ? averageSpeed(track.value?.length, record.value.time) : null))
const topSpeed = computed(() => Math.max(0, ...standings.value.map(r => Number(r.lap.topSpeed) || 0)) || null)

if (!track.value) throw createError({ statusCode: 404, statusMessage: 'Pista não encontrada', fatal: true })
useSeoMeta({ title: () => `${track.value?.name ?? 'Pista'} — Formula Raceboard` })
</script>

<template>
  <div v-if="track">
    <PageHero :eyebrow="track.location as string || 'Circuito'" :title="track.name as string" :lead="track.description as string" :back="{ to: '/pistas', label: 'Todas as pistas' }">
      <div class="hero-meta">
        <DifficultyMeter :value="track.difficulty" />
        <img v-if="track.logo" :src="track.logo as string" alt="" class="logo">
      </div>
    </PageHero>

    <div class="container layout">
      <div v-reveal class="map panel cut">
        <img v-if="track.layout" :src="track.layout as string" :alt="`Traçado ${track.name}`">
        <p v-else class="muted no-map">Traçado ainda não enviado.</p>
      </div>

      <aside class="side">
        <div v-reveal class="record cut">
          <p class="eyebrow">Recorde da pista</p>
          <p class="record-time mono">{{ record ? formatLapTime(record.time) : '—:—.———' }}</p>
          <p v-if="record" class="record-by">
            <NuxtLink v-if="record.pilot" :to="`/pilotos/${record.pilot.id}`">{{ record.pilot.name }}</NuxtLink>
            <span v-if="record.date" class="muted mono"> · {{ new Date(record.date + 'T12:00').toLocaleDateString('pt-BR') }}</span>
          </p>
          <p v-if="recordSpeed" class="mono muted small">{{ fmt(recordSpeed, 2) }} km/h de média</p>
        </div>

        <div class="specs">
          <StatTile v-reveal:0 label="Extensão" :value="fmt(track.length)" unit="m" accent />
          <StatTile v-reveal:60 label="Curvas" :value="fmt(track.turns)" />
          <StatTile v-reveal:120 label="Curvas / km" :value="fmt(turnsPerKm, 1)" />
          <StatTile v-reveal:180 label="Maior reta" :value="fmt(track.longestStraight)" unit="m" />
          <StatTile v-reveal:240 label="Desnível" :value="fmt(track.elevation, 1)" unit="m" />
          <StatTile v-reveal:300 label="Largura" :value="fmt(track.width, 1)" unit="m" />
          <StatTile v-reveal:360 label="Piso" :value="opt('surface')" />
          <StatTile v-reveal:420 label="Sentido" :value="opt('direction')" />
          <StatTile v-reveal:480 label="Speed trap" :value="fmt(topSpeed, 1)" unit="km/h" />
          <StatTile v-reveal:540 label="Pilotos" :value="standings.length" />
        </div>
      </aside>
    </div>

    <section class="container section">
      <SectionHeading eyebrow="Classificação" title="Timing da pista" />
      <TimingTower :rows="standings" show-sectors />
      <p class="legend mono">
        <span class="t-purple">■ melhor setor geral</span>
        <span class="t-green">■ melhor setor pessoal</span>
        <span class="t-yellow">■ setor mais lento</span>
      </p>
    </section>
  </div>
</template>

<style scoped>
.hero-meta { display: flex; align-items: center; gap: 28px; margin-top: 28px; }
.logo { height: 56px; width: auto; border-radius: var(--radius); }
.layout { display: grid; grid-template-columns: 1.5fr 1fr; gap: 32px; margin-top: 56px; align-items: start; }
.map { display: grid; place-items: center; min-height: 420px; padding: 28px; }
.map img { max-height: 620px; width: 100%; object-fit: contain; }
.no-map { margin: 0; }
.side { display: flex; flex-direction: column; gap: 20px; }
.record {
  padding: 26px 28px;
  background: linear-gradient(120deg, rgb(177 76 255 / 0.22), var(--panel) 70%);
  border-left: 4px solid var(--purple);
}
.record-time { margin: 6px 0; font-size: clamp(2.4rem, 5vw, 3.4rem); font-weight: 600; color: var(--purple); line-height: 1; }
.record-by { margin: 0; font-weight: 700; }
.small { margin: 6px 0 0; font-size: 0.8rem; }
.specs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.section { padding-top: 100px; }
.legend { display: flex; flex-wrap: wrap; gap: 22px; margin-top: 16px; font-size: 0.75rem; }
@media (max-width: 960px) { .layout { grid-template-columns: 1fr; } }
</style>
