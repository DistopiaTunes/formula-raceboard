<script setup lang="ts">
const { data, pilotBest, ready } = useRaceData()
await ready
useSeoMeta({ title: 'Pilotos — Formula Raceboard' })

type Sort = 'points' | 'wins' | 'bestLap' | 'name'
const sort = ref<Sort>('points')
const sorts: { value: Sort, label: string }[] = [
  { value: 'points', label: 'Pontos' },
  { value: 'wins', label: 'Vitórias' },
  { value: 'bestLap', label: 'Melhor volta' },
  { value: 'name', label: 'Nome' },
]

const pilots = computed(() => {
  const list = [...data.value.pilots]
  const n = (v: unknown) => Number(v) || 0
  switch (sort.value) {
    case 'wins': return list.sort((a, b) => n(b.wins) - n(a.wins) || n(b.points) - n(a.points))
    case 'bestLap': return list.sort((a, b) => (pilotBest(a)?.time ?? Infinity) - (pilotBest(b)?.time ?? Infinity))
    case 'name': return list.sort((a, b) => String(a.name).localeCompare(String(b.name), 'pt-BR'))
    default: return list.sort((a, b) => n(b.points) - n(a.points))
  }
})
</script>

<template>
  <div>
    <PageHero eyebrow="Grid oficial" title="Pilotos" lead="Quem está no grid, com que equipamento e com que números." />

    <div class="container">
      <div class="toolbar">
        <span class="label">Ordenar por</span>
        <div class="sorts">
          <button v-for="s in sorts" :key="s.value" class="chip" :class="{ on: sort === s.value }" @click="sort = s.value">
            {{ s.label }}
          </button>
        </div>
      </div>

      <TransitionGroup v-if="pilots.length" name="grid" tag="div" class="grid">
        <div v-for="(p, i) in pilots" :key="p.id" :style="{ '--i': i }">
          <PilotCard :pilot="p" :position="sort === 'name' ? undefined : i + 1" />
        </div>
      </TransitionGroup>
      <EmptyState v-else text="Nenhum piloto cadastrado ainda." />
    </div>
  </div>
</template>

<style scoped>
.toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin: 48px 0 36px; }
.toolbar .label { margin: 0; }
.sorts { display: flex; flex-wrap: wrap; gap: 10px; }
.chip {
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
.chip:hover { color: var(--text); }
.chip.on { background: var(--red); border-color: var(--red); color: #fff; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 24px; }
.grid-enter-active { transition: all 0.55s var(--ease-out); transition-delay: calc(var(--i) * 50ms); }
.grid-enter-from { opacity: 0; transform: translateX(-40px) skewX(-6deg); }
.grid-move { transition: transform 0.6s var(--ease-race); }
</style>
