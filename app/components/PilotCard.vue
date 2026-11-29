<script setup lang="ts">
import type { BaseItem } from '#shared/utils/collections'

const props = defineProps<{ pilot: BaseItem, position?: number }>()
const { pilotBest } = useRaceData()
const best = computed(() => pilotBest(props.pilot))
</script>

<template>
  <NuxtLink :to="`/pilotos/${pilot.id}`" class="card cut" :style="{ '--team': (pilot.color as string) || 'var(--red)' }">
    <span class="bignum display" aria-hidden="true">{{ pilot.number ?? '' }}</span>
    <div class="photo">
      <img v-if="pilot.photo" :src="pilot.photo as string" :alt="pilot.name as string" loading="lazy">
      <span v-else class="initials display">{{ pilotCode(pilot) }}</span>
    </div>
    <div class="info">
      <span v-if="position" class="pos mono">P{{ position }}</span>
      <p class="team">{{ pilot.team || 'Independente' }}</p>
      <h3 class="display name">{{ pilot.name }}</h3>
      <div class="row">
        <span><small>Melhor volta</small><b class="mono t-purple">{{ best ? formatLapTime(best.time) : '—' }}</b></span>
        <span><small>Pontos</small><b class="mono">{{ fmt(pilot.points) }}</b></span>
        <span><small>Peso</small><b class="mono">{{ fmt(pilot.weight, 1) }}<i>kg</i></b></span>
      </div>
    </div>
  </NuxtLink>
</template>

<style scoped>
.card {
  position: relative;
  display: grid;
  grid-template-rows: 220px auto;
  background: linear-gradient(160deg, var(--panel-2), var(--bg-2));
  overflow: hidden;
  isolation: isolate;
  transition: transform 0.5s var(--ease-out);
}
.card::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 5px;
  background: var(--team);
  transition: width 0.55s var(--ease-race);
  z-index: -1;
}
.card:hover { transform: translateY(-6px); }
.card:hover::before { width: 100%; opacity: 0.16; }
.bignum {
  position: absolute;
  top: -10px;
  right: 10px;
  font-size: 9rem;
  color: transparent;
  -webkit-text-stroke: 1.5px rgb(255 255 255 / 0.14);
  z-index: -1;
  transition: transform 0.6s var(--ease-out), -webkit-text-stroke-color 0.4s;
}
.card:hover .bignum { transform: translateX(-14px); -webkit-text-stroke-color: var(--team); }
.photo { display: grid; place-items: end center; overflow: hidden; }
.photo img { height: 100%; width: 100%; object-fit: cover; object-position: top; filter: grayscale(0.3); transition: filter 0.4s, transform 0.6s var(--ease-out); }
.card:hover .photo img { filter: none; transform: scale(1.04); }
.initials { align-self: center; font-size: 4rem; color: var(--line); }
.info { position: relative; padding: 18px 22px 22px; border-top: 1px solid var(--line-soft); }
.pos {
  position: absolute;
  top: -16px;
  right: 22px;
  padding: 4px 10px;
  background: #fff;
  color: #0a0a0d;
  font-weight: 600;
  transform: skewX(var(--skew));
}
.team { margin: 0; font-size: 0.7rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--muted); font-weight: 700; }
.name { margin: 4px 0 14px; font-size: 1.6rem; }
.row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.row span { display: flex; flex-direction: column; }
small { font-size: 0.6rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--dim); font-weight: 700; }
b { font-weight: 600; }
i { font-style: normal; font-size: 0.7rem; color: var(--muted); margin-left: 2px; }
</style>
