<script setup lang="ts">
const props = defineProps<{ value: unknown }>()
const level = computed(() => DIFFICULTIES.findIndex(d => d.value === props.value) + 1)
const label = computed(() => DIFFICULTIES.find(d => d.value === props.value)?.label ?? '—')
</script>

<template>
  <span class="meter" :data-level="level" :aria-label="`Dificuldade: ${label}`">
    <span class="bars"><i v-for="n in 4" :key="n" :class="{ on: n <= level }" /></span>
    <span class="label">{{ label }}</span>
  </span>
</template>

<style scoped>
.meter { display: inline-flex; align-items: center; gap: 10px; }
.bars { display: inline-flex; gap: 3px; }
i {
  width: 10px;
  height: 14px;
  background: var(--line);
  transform: skewX(var(--skew));
  transition: background 0.4s;
}
i.on { background: var(--green); }
[data-level='2'] i.on { background: var(--yellow); }
[data-level='3'] i.on { background: var(--red); }
[data-level='4'] i.on { background: var(--purple); }
.label { font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.78rem; }
</style>
