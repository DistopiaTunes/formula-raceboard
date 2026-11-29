<script setup lang="ts">
const { data, globalRanking, trackRecord, pilotBest, ready } = useRaceData()
await ready

useSeoMeta({
  title: 'Formula Raceboard — Corrida de skate elétrico',
  ogTitle: 'Formula Raceboard',
  description: 'Campeonato de corrida de skate elétrico inspirado na Fórmula 1: pistas, pilotos, telemetria e recordes.',
})

const totalDistance = computed(() => data.value.tracks.reduce((s, t) => s + (Number(t.length) || 0), 0))
const totalTurns = computed(() => data.value.tracks.reduce((s, t) => s + (Number(t.turns) || 0), 0))

const pilots = computed(() =>
  [...data.value.pilots].sort((a, b) => (Number(b.points) || 0) - (Number(a.points) || 0)).slice(0, 4))

/** Faixa de recordes que corre no topo (estilo ticker de TV) */
const ticker = computed(() => {
  const items = data.value.tracks
    .map((t) => {
      const r = trackRecord(t)
      return r ? `${t.name} · ${formatLapTime(r.time)} · ${r.pilot?.name ?? ''}` : null
    })
    .filter(Boolean) as string[]
  for (const p of data.value.pilots) {
    const b = pilotBest(p)
    if (b && b.track) items.push(`${pilotCode(p)} · melhor volta ${formatLapTime(b.time)} · ${b.track.name}`)
  }
  return items.length ? items : ['Temporada de estreia', 'Grid aberto para inscrições', 'Recordes a bater']
})

const equipmentCount = computed(() =>
  data.value.brands.length + data.value.motors.length + data.value.wheels.length + data.value.bearings.length)
</script>

<template>
  <div>
    <!-- HERO -->
    <section class="hero">
      <HeroCircuit />
      <div class="container hero-inner">
        <p class="eyebrow hero-eyebrow">
          <span class="live"><i />Temporada {{ new Date().getFullYear() }}</span>
          Electric Longboard Racing
        </p>
        <h1 class="display hero-title">
          <span class="line"><span>Formula</span></span>
          <span class="line red"><span>Raceboard</span></span>
        </h1>
        <p class="hero-lead">
          Skates elétricos, pilotos de verdade e cronometragem ao milésimo.
          Pistas homologadas, telemetria por setor e o ranking global da categoria.
        </p>
        <div class="hero-cta">
          <NuxtLink to="/recordes" class="btn">Ver classificação</NuxtLink>
          <NuxtLink to="/pistas" class="btn btn-ghost">Explorar pistas</NuxtLink>
        </div>

        <dl class="hero-stats">
          <div><dt>Pistas</dt><dd><CountUp :to="data.tracks.length" /></dd></div>
          <div><dt>Pilotos</dt><dd><CountUp :to="data.pilots.length" /></dd></div>
          <div><dt>Voltas cronometradas</dt><dd><CountUp :to="data.laps.length" /></dd></div>
          <div><dt>Metros de pista</dt><dd><CountUp :to="totalDistance" /></dd></div>
        </dl>
      </div>
      <div class="kerb hero-kerb" />
    </section>

    <!-- TICKER -->
    <div class="ticker" aria-label="Recordes">
      <div class="ticker-track">
        <template v-for="n in 2" :key="n">
          <span v-for="(t, i) in ticker" :key="`${n}-${i}`" class="ticker-item" :aria-hidden="n === 2">
            <b>◆</b> {{ t }}
          </span>
        </template>
      </div>
    </div>

    <!-- PISTAS -->
    <section class="container section">
      <SectionHeading index="01" eyebrow="Circuitos" title="As pistas" to="/pistas" link-label="Todas as pistas" />
      <div v-if="data.tracks.length" class="grid-3">
        <div v-for="(t, i) in data.tracks.slice(0, 3)" :key="t.id" v-reveal :style="{ '--reveal-delay': `${i * 110}ms` }">
          <TrackCard :track="t" :index="i" />
        </div>
      </div>
      <EmptyState v-else text="Nenhuma pista cadastrada ainda." />
      <p v-if="totalTurns" v-reveal class="footnote mono">
        {{ fmt(totalTurns) }} curvas · {{ fmt(totalDistance) }} m de asfalto homologado
      </p>
    </section>

    <!-- TIMING GLOBAL -->
    <section class="section band">
      <div class="container band-grid">
        <div v-reveal>
          <p class="eyebrow"><span class="mono idx">02</span>Ranking global</p>
          <h2 class="display band-title">Velocidade<br>média</h2>
          <p class="muted">
            Como comparar pistas de tamanhos diferentes? Pela velocidade média da melhor volta:
            extensão da pista ÷ tempo. Quem anda mais rápido, em qualquer circuito, lidera.
          </p>
          <NuxtLink to="/recordes" class="btn btn-sm">Timing completo →</NuxtLink>
        </div>
        <div v-reveal:150>
          <TimingTower :rows="globalRanking" mode="speed" show-track :limit="8" />
        </div>
      </div>
    </section>

    <!-- PILOTOS -->
    <section class="container section">
      <SectionHeading index="03" eyebrow="Grid" title="Pilotos" to="/pilotos" link-label="Grid completo" />
      <div v-if="pilots.length" class="grid-4">
        <div v-for="(p, i) in pilots" :key="p.id" v-reveal :style="{ '--reveal-delay': `${i * 90}ms` }">
          <PilotCard :pilot="p" :position="i + 1" />
        </div>
      </div>
      <EmptyState v-else text="Nenhum piloto cadastrado ainda." />
    </section>

    <!-- EQUIPAMENTOS -->
    <section class="container section">
      <SectionHeading index="04" eyebrow="Engenharia" title="Equipamentos" to="/equipamentos" link-label="Catálogo técnico" />
      <div class="grid-4">
        <NuxtLink
          v-for="(c, i) in ([['brands', 'Marcas'], ['motors', 'Motores'], ['wheels', 'Rodas'], ['bearings', 'Rolamentos']] as const)"
          :key="c[0]" v-reveal :to="`/equipamentos?tab=${c[0]}`" class="eq cut" :style="{ '--reveal-delay': `${i * 90}ms` }"
        >
          <span class="eq-num display">{{ data[c[0]].length }}</span>
          <span class="eq-label">{{ c[1] }}</span>
          <span class="eq-arrow">→</span>
        </NuxtLink>
      </div>
      <p v-if="equipmentCount" class="footnote mono">{{ equipmentCount }} componentes catalogados</p>
    </section>
  </div>
</template>

<style scoped>
/* HERO */
.hero { position: relative; min-height: calc(100dvh - 76px); display: flex; align-items: center; overflow: hidden; }
.hero-inner { position: relative; z-index: 1; min-width: 0; padding-top: 60px; padding-bottom: 90px; }
.hero-eyebrow { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.live {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  border: 1px solid var(--line);
  color: var(--text);
  letter-spacing: 0.16em;
}
.live i { width: 8px; height: 8px; border-radius: 50%; background: var(--red); animation: pulse 1.4s infinite; }
@keyframes pulse { 50% { opacity: 0.2; } }

.hero-title { margin: 22px 0 26px; font-size: clamp(3.4rem, 11vw, 9.5rem); }
.line { display: block; overflow: hidden; padding-right: 0.1em; }
.line > span { display: inline-block; animation: launch 1.1s var(--ease-race) both; }
.line.red > span { color: var(--red); animation-delay: 0.12s; }
@keyframes launch {
  from { transform: translateX(-110%) skewX(-20deg); }
  to { transform: none; }
}
.hero-lead { max-width: 540px; font-size: 1.15rem; color: var(--muted); animation: fadeUp 0.9s var(--ease-out) 0.5s both; }
.hero-cta { display: flex; flex-wrap: wrap; gap: 18px; margin-top: 34px; animation: fadeUp 0.9s var(--ease-out) 0.65s both; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } }

.hero-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, max-content));
  gap: 44px;
  margin: 70px 0 0;
  animation: fadeUp 0.9s var(--ease-out) 0.8s both;
}
.hero-stats dt { font-size: 0.66rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--dim); font-weight: 700; }
.hero-stats dd { margin: 4px 0 0; font-size: 2.2rem; font-weight: 600; }
.hero-kerb { position: absolute; left: 0; right: 0; bottom: 0; }

/* TICKER */
.ticker { overflow: hidden; background: var(--red); padding: 12px 0; white-space: nowrap; }
.ticker-track { display: inline-flex; animation: marquee 40s linear infinite; }
.ticker:hover .ticker-track { animation-play-state: paused; }
.ticker-item { padding: 0 28px; font-weight: 700; font-style: italic; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.85rem; }
.ticker-item b { margin-right: 10px; opacity: 0.6; }
@keyframes marquee { to { transform: translateX(-50%); } }

/* SEÇÕES */
.section { padding-top: 120px; }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 28px; }
.grid-4 { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 24px; }
.footnote { margin-top: 30px; color: var(--dim); font-size: 0.8rem; letter-spacing: 0.08em; text-transform: uppercase; }

.band { margin-top: 120px; padding-bottom: 120px; background: linear-gradient(180deg, var(--bg-2), var(--bg)); border-top: 1px solid var(--line-soft); }
.band-grid { display: grid; grid-template-columns: 1fr 1.8fr; gap: 60px; align-items: start; }
.band-title { margin: 12px 0 22px; font-size: clamp(2.6rem, 5vw, 4.4rem); }
.band-grid p.muted { margin-bottom: 28px; max-width: 380px; }
.idx {
  display: inline-block;
  margin-right: 12px;
  padding: 2px 8px;
  background: var(--red);
  color: #fff;
  transform: skewX(var(--skew));
}

.eq {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 190px;
  padding: 24px;
  background: var(--panel);
  overflow: hidden;
  isolation: isolate;
}
.eq::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--red);
  transform: translateX(-101%) skewX(-12deg);
  transform-origin: left;
  transition: transform 0.6s var(--ease-race);
}
.eq:hover::before { transform: translateX(0) skewX(0); }
.eq-num { font-size: 4rem; }
.eq-label { font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; font-size: 0.8rem; }
.eq-arrow { position: absolute; top: 20px; right: 24px; font-size: 1.4rem; transition: transform 0.4s var(--ease-out); }
.eq:hover .eq-arrow { transform: translateX(6px); }

@media (max-width: 900px) {
  .band-grid { grid-template-columns: 1fr; gap: 36px; }
  .hero-stats { grid-template-columns: repeat(2, 1fr); gap: 28px; }
}
</style>
