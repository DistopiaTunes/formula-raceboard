<script setup lang="ts">
defineProps<{ label: string, value: string | number, unit?: string, accent?: boolean, hint?: string }>()
</script>

<template>
  <div class="stat" :class="{ accent }">
    <span class="label">{{ label }}</span>
    <span class="value">
      <span class="num">{{ value }}</span>
      <small v-if="unit && value !== '—'">{{ unit }}</small>
    </span>
    <span v-if="hint" class="hint">{{ hint }}</span>
  </div>
</template>

<style scoped>
.stat {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 20px;
  background: var(--panel);
  border-left: 3px solid var(--line);
  overflow: hidden;
  transition: border-color 0.3s, transform 0.3s var(--ease-out);
}
.stat::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(100deg, transparent 40%, rgb(255 255 255 / 0.05) 50%, transparent 60%);
  transform: translateX(-100%);
  transition: transform 0.8s var(--ease-race);
}
.stat:hover { border-left-color: var(--red); transform: translateY(-2px); }
.stat:hover::after { transform: translateX(100%); }
.accent { border-left-color: var(--red); background: linear-gradient(90deg, rgb(225 6 0 / 0.14), var(--panel)); }
.label { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: var(--muted); }
.value { display: flex; align-items: baseline; gap: 6px; }
.num { font-family: var(--mono); font-size: clamp(1.4rem, 2.6vw, 2rem); font-weight: 600; line-height: 1; }
small { font-size: 0.8rem; color: var(--muted); font-weight: 600; }
.hint { font-size: 0.75rem; color: var(--dim); }
</style>
