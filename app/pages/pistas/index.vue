<script setup lang="ts">
const { data, ready } = useRaceData()
await ready
useSeoMeta({ title: 'Pistas — Formula Raceboard' })

const filter = ref<string>('todas')
const tracks = computed(() =>
  filter.value === 'todas' ? data.value.tracks : data.value.tracks.filter(t => t.difficulty === filter.value))
</script>

<template>
  <div>
    <PageHero eyebrow="Circuitos homologados" title="Pistas" lead="Extensão, curvas, dificuldade e o recorde de cada traçado do campeonato." />

    <div class="container">
      <div class="filters" role="tablist">
        <button
          v-for="f in [{ value: 'todas', label: 'Todas' }, ...DIFFICULTIES]" :key="f.value"
          role="tab" :aria-selected="filter === f.value" class="chip" :class="{ on: filter === f.value }" @click="filter = f.value"
        >
          {{ f.label }}
        </button>
      </div>

      <TransitionGroup v-if="tracks.length" name="grid" tag="div" class="grid">
        <div v-for="(t, i) in tracks" :key="t.id" :style="{ '--i': i }">
          <TrackCard :track="t" :index="data.tracks.indexOf(t)" />
        </div>
      </TransitionGroup>
      <EmptyState v-else text="Nenhuma pista nessa categoria." />
    </div>
  </div>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; gap: 10px; margin: 48px 0 36px; }
.chip {
  position: relative;
  padding: 8px 18px;
  background: none;
  border: 1px solid var(--line);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
  cursor: pointer;
  transform: skewX(var(--skew));
  transition: all 0.3s;
}
.chip:hover { color: var(--text); border-color: var(--muted); }
.chip.on { background: var(--red); border-color: var(--red); color: #fff; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 28px; }
.grid-enter-active { transition: all 0.55s var(--ease-out); transition-delay: calc(var(--i) * 60ms); }
.grid-leave-active { transition: all 0.3s var(--ease-race); position: absolute; opacity: 0; }
.grid-enter-from { opacity: 0; transform: translateX(-40px) skewX(-6deg); }
.grid-move { transition: transform 0.5s var(--ease-race); }
</style>
