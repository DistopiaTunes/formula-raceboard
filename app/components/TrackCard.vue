<script setup lang="ts">
import type { BaseItem } from '#shared/utils/collections'

const props = defineProps<{ track: BaseItem, index?: number }>()
const { trackRecord } = useRaceData()
const record = computed(() => trackRecord(props.track))
</script>

<template>
  <NuxtLink :to="`/pistas/${track.id}`" class="card cut">
    <div class="media">
      <img v-if="track.layout" :src="track.layout as string" :alt="`Traçado ${track.name}`" loading="lazy">
      <svg v-else viewBox="-20 -20 1280 720" class="placeholder" aria-hidden="true">
        <path :d="MONACO_PATH" />
      </svg>
      <span class="num mono">T{{ String((index ?? 0) + 1).padStart(2, '0') }}</span>
    </div>

    <div class="body">
      <p class="eyebrow">{{ track.location || 'Circuito' }}</p>
      <h3 class="display name">{{ track.name }}</h3>

      <dl class="specs">
        <div><dt>Extensão</dt><dd class="mono">{{ fmt(track.length) }}<small>m</small></dd></div>
        <div><dt>Curvas</dt><dd class="mono">{{ fmt(track.turns) }}</dd></div>
        <div><dt>Recorde</dt><dd class="mono" :class="{ 't-purple': record }">{{ record ? formatLapTime(record.time) : '—' }}</dd></div>
      </dl>
      <DifficultyMeter :value="track.difficulty" />
    </div>
    <span class="speed" aria-hidden="true" />
  </NuxtLink>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  background: var(--panel);
  overflow: hidden;
  transition: transform 0.5s var(--ease-out);
}
.card:hover { transform: translateY(-6px); }
.media {
  position: relative;
  aspect-ratio: 16 / 9;
  background: radial-gradient(circle at 70% 30%, #23232c, #121217);
  overflow: hidden;
}
.media img { width: 100%; height: 100%; object-fit: contain; padding: 12px; transition: transform 0.7s var(--ease-out); }
.card:hover .media img { transform: scale(1.06) rotate(-1deg); }
.placeholder { width: 100%; height: 100%; padding: 16px; }
.placeholder path {
  fill: none;
  stroke: #3a3a46;
  stroke-width: 22;
  stroke-linejoin: round;
  stroke-dasharray: 3200;
  transition: stroke 0.5s;
}
.card:hover .placeholder path { stroke: var(--red); }
.num {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 2px 10px;
  background: var(--red);
  font-size: 0.75rem;
  font-weight: 600;
  transform: skewX(var(--skew));
}
.body { display: flex; flex-direction: column; gap: 14px; padding: 22px 22px 26px; }
.name { font-size: 1.7rem; }
.specs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 0; }
dt { font-size: 0.62rem; letter-spacing: 0.16em; text-transform: uppercase; color: var(--dim); font-weight: 700; }
dd { margin: 2px 0 0; font-size: 1.05rem; font-weight: 600; }
dd small { margin-left: 2px; font-size: 0.7rem; color: var(--muted); }
.speed {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 3px;
  width: 100%;
  background: linear-gradient(90deg, var(--red), #ff6a3d);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.6s var(--ease-race);
}
.card:hover .speed { transform: scaleX(1); }
</style>
