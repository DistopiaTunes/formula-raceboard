<script setup lang="ts">
const route = useRoute()
const { find, titleOf, pilotBest, pilotStats, pilotTrackBests, globalRanking, ready } = useRaceData()
await ready

const pilot = computed(() => find('pilots', route.params.id))
if (!pilot.value) throw createError({ statusCode: 404, statusMessage: 'Piloto não encontrado', fatal: true })

const best = computed(() => (pilot.value ? pilotBest(pilot.value) : null))
const stats = computed(() => (pilot.value ? pilotStats(pilot.value) : null))
const trackBests = computed(() => (pilot.value ? pilotTrackBests(pilot.value.id) : []))
const globalPos = computed(() => globalRanking.value.find(r => r.pilot?.id === pilot.value?.id))

const age = computed(() => {
  const d = pilot.value?.birthDate as string | undefined
  if (!d) return null
  const birth = new Date(`${d}T12:00`)
  const now = new Date()
  return now.getFullYear() - birth.getFullYear() - (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate()) ? 1 : 0)
})

const setup = computed(() => [
  { label: 'Skate', collection: 'brands' as const, id: pilot.value?.brandId },
  { label: 'Motor', collection: 'motors' as const, id: pilot.value?.motorId },
  { label: 'Rodas', collection: 'wheels' as const, id: pilot.value?.wheelId },
  { label: 'Rolamentos', collection: 'bearings' as const, id: pilot.value?.bearingId },
])
const motor = computed(() => find('motors', pilot.value?.motorId))

useSeoMeta({ title: () => `${pilot.value?.name ?? 'Piloto'} — Formula Raceboard` })
</script>

<template>
  <div v-if="pilot && stats" :style="{ '--team': (pilot.color as string) || 'var(--red)' }">
    <section class="hero">
      <span class="bignum display" aria-hidden="true">{{ pilot.number ?? '' }}</span>
      <div class="container hero-grid">
        <div class="hero-text">
          <NuxtLink to="/pilotos" class="back mono">← Grid</NuxtLink>
          <p class="eyebrow team">
            <span class="team-bar" />{{ pilot.team || 'Independente' }}
          </p>
          <h1 class="display name">
            <span v-for="(part, i) in String(pilot.name).split(' ')" :key="i" :style="{ animationDelay: `${i * 90}ms` }">{{ part }}</span>
          </h1>
          <p v-if="pilot.nickname" class="nick">“{{ pilot.nickname }}”</p>
          <div class="chips">
            <span class="tag tag-red mono">{{ pilotCode(pilot) }}</span>
            <span v-if="pilot.number != null" class="tag mono">#{{ pilot.number }}</span>
            <span v-if="pilot.city" class="tag">{{ pilot.city }}</span>
            <span v-if="pilot.stance" class="tag">{{ optionLabel(fieldOf('pilots', 'stance'), pilot.stance) }}</span>
            <span v-if="age" class="tag">{{ age }} anos</span>
          </div>
          <p v-if="pilot.bio" class="bio muted">{{ pilot.bio }}</p>
        </div>
        <div class="portrait">
          <img v-if="pilot.photo" :src="pilot.photo as string" :alt="pilot.name as string">
        </div>
      </div>
      <div class="kerb" />
    </section>

    <section class="container block">
      <div class="best cut" v-reveal>
        <div>
          <p class="eyebrow">Melhor volta</p>
          <p class="best-time mono">{{ best ? formatLapTime(best.time) : '—' }}</p>
          <p v-if="best?.track" class="muted">
            em <NuxtLink :to="`/pistas/${best.track.id}`" class="link">{{ best.track.name }}</NuxtLink>
          </p>
        </div>
        <div v-if="globalPos" class="global">
          <p class="eyebrow">Ranking global</p>
          <p class="global-pos display">P{{ globalPos.position }}</p>
          <p class="mono muted">{{ fmt(globalPos.avgSpeed, 2) }} km/h</p>
        </div>
      </div>

      <h2 class="sub display" v-reveal="'line'">Carreira</h2>
      <div class="stats">
        <StatTile v-reveal:0 label="Pontos" :value="fmt(pilot.points)" accent />
        <StatTile v-reveal:40 label="Corridas" :value="fmt(pilot.races)" />
        <StatTile v-reveal:80 label="Vitórias" :value="fmt(pilot.wins)" :hint="stats.winRate != null ? `${fmt(stats.winRate, 1)}% de aproveitamento` : undefined" />
        <StatTile v-reveal:120 label="Pódios" :value="fmt(pilot.podiums)" :hint="stats.podiumRate != null ? `${fmt(stats.podiumRate, 1)}% das corridas` : undefined" />
        <StatTile v-reveal:160 label="Poles" :value="fmt(pilot.poles)" :hint="stats.poleRate != null ? `${fmt(stats.poleRate, 1)}% das largadas` : undefined" />
        <StatTile v-reveal:200 label="Voltas mais rápidas" :value="fmt(pilot.fastestLaps)" />
        <StatTile v-reveal:240 label="Abandonos" :value="fmt(pilot.dnf)" :hint="stats.finishRate != null ? `${fmt(stats.finishRate, 1)}% de chegadas` : undefined" />
        <StatTile v-reveal:280 label="Pontos / corrida" :value="fmt(stats.pointsPerRace, 2)" />
      </div>

      <h2 class="sub display" v-reveal="'line'">Físico &amp; performance</h2>
      <div class="stats">
        <StatTile v-reveal:0 label="Peso" :value="fmt(pilot.weight, 1)" unit="kg" />
        <StatTile v-reveal:40 label="Altura" :value="fmt(pilot.height)" unit="cm" />
        <StatTile v-reveal:80 label="Velocidade máxima" :value="fmt(pilot.topSpeed, 1)" unit="km/h" accent />
        <StatTile v-reveal:120 label="Potência / peso" :value="fmt(stats.powerToWeight, 1)" unit="W/kg" :hint="motor?.power ? `${fmt(motor.power)} W de motor` : 'Cadastre o motor do setup'" />
        <StatTile v-reveal:160 label="Voltas registradas" :value="stats.lapsLogged" />
      </div>

      <h2 class="sub display" v-reveal="'line'">Setup</h2>
      <div class="setup">
        <div v-for="(s, i) in setup" :key="s.label" v-reveal :style="{ '--reveal-delay': `${i * 70}ms` }" class="setup-item">
          <span class="label">{{ s.label }}</span>
          <span class="setup-name">{{ titleOf(s.collection, s.id) }}</span>
        </div>
      </div>

      <template v-if="trackBests.length">
        <h2 class="sub display" v-reveal="'line'">Por pista</h2>
        <div class="tracks">
          <NuxtLink v-for="(r, i) in trackBests" :key="r.lap.id" v-reveal :to="`/pistas/${r.track?.id}`" class="track-row" :style="{ '--reveal-delay': `${i * 60}ms` }">
            <span class="pos mono">P{{ r.position }}<small>/{{ r.of }}</small></span>
            <span class="tname">{{ r.track?.name }}</span>
            <span class="mono">{{ formatLapTime(r.time) }}</span>
            <span class="mono muted">{{ r.position === 1 ? 'Recorde' : `+${formatLapTime(r.gap)}` }}</span>
            <span class="mono muted">{{ fmt(r.avgSpeed, 2) }} km/h</span>
          </NuxtLink>
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.hero { position: relative; padding-top: 50px; overflow: hidden; background: linear-gradient(100deg, color-mix(in srgb, var(--team) 22%, transparent), transparent 60%); }
.bignum {
  position: absolute;
  right: -2vw;
  bottom: -6vw;
  font-size: clamp(14rem, 34vw, 32rem);
  color: transparent;
  -webkit-text-stroke: 2px color-mix(in srgb, var(--team) 55%, transparent);
  line-height: 0.8;
  animation: slide 1.2s var(--ease-race) both;
}
@keyframes slide { from { transform: translateX(30%); opacity: 0; } }
.hero-grid { position: relative; display: grid; grid-template-columns: 1.3fr 1fr; gap: 30px; align-items: end; }
.hero-text { padding-bottom: 60px; }
.back { display: inline-block; margin-bottom: 26px; font-size: 0.78rem; color: var(--muted); }
.back:hover { color: var(--red); }
.team { display: flex; align-items: center; gap: 12px; color: var(--text); }
.team-bar { width: 26px; height: 4px; background: var(--team); transform: skewX(var(--skew)); }
.name { margin: 16px 0 10px; font-size: clamp(3rem, 8vw, 6.2rem); display: flex; flex-wrap: wrap; column-gap: 0.25em; overflow: hidden; }
.name span { display: inline-block; animation: launch 0.9s var(--ease-race) both; }
@keyframes launch { from { transform: translateX(-110%) skewX(-18deg); } }
.nick { margin: 0 0 18px; font-style: italic; font-size: 1.2rem; color: var(--muted); }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.bio { max-width: 560px; margin-top: 22px; }
.portrait { align-self: end; max-height: 460px; display: flex; justify-content: center; }
.portrait img { max-height: 460px; object-fit: contain; filter: drop-shadow(0 20px 40px rgb(0 0 0 / 0.6)); }

.block { padding-top: 60px; }
.best {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 30px;
  padding: 30px 34px;
  background: linear-gradient(120deg, rgb(177 76 255 / 0.2), var(--panel) 65%);
  border-left: 4px solid var(--purple);
}
.best p { margin: 0; }
.best-time { margin: 6px 0 !important; font-size: clamp(2.6rem, 6vw, 4rem); font-weight: 600; color: var(--purple); line-height: 1; }
.link { color: var(--text); border-bottom: 1px solid var(--red); }
.global { text-align: right; }
.global-pos { font-size: 3.4rem; margin: 4px 0 !important; }
.sub { margin: 70px 0 24px; font-size: 1.9rem; }
.stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; }
.setup { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
.setup-item { display: flex; flex-direction: column; gap: 4px; padding: 20px; background: var(--panel); border-top: 3px solid var(--team); }
.setup-name { font-weight: 700; font-size: 1.1rem; }
.tracks { display: flex; flex-direction: column; border: 1px solid var(--line-soft); }
.track-row {
  display: grid;
  grid-template-columns: 90px 2fr 1fr 1fr 1fr;
  gap: 16px;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid var(--line-soft);
  transition: background 0.3s;
}
.track-row:hover { background: var(--panel); }
.pos { font-weight: 600; }
.pos small { color: var(--dim); }
.tname { font-weight: 700; }
@media (max-width: 860px) {
  .hero-grid { grid-template-columns: 1fr; }
  .portrait { display: none; }
  .track-row { grid-template-columns: 70px 1fr auto; }
  .track-row > :nth-child(n + 4) { display: none; }
  .global { text-align: left; }
}
</style>
