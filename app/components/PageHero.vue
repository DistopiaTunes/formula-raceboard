<script setup lang="ts">
defineProps<{ eyebrow: string, title: string, lead?: string, back?: { to: string, label: string } }>()
</script>

<template>
  <section class="page-hero">
    <div class="lines" aria-hidden="true">
      <span v-for="n in 5" :key="n" :style="{ '--n': n }" />
    </div>
    <div class="container inner">
      <NuxtLink v-if="back" :to="back.to" class="back mono">← {{ back.label }}</NuxtLink>
      <p class="eyebrow">{{ eyebrow }}</p>
      <h1 class="display title"><span>{{ title }}</span></h1>
      <p v-if="lead" class="lead">{{ lead }}</p>
      <slot />
    </div>
    <div class="kerb" />
  </section>
</template>

<style scoped>
.page-hero { position: relative; padding: 70px 0 0; overflow: hidden; }
.inner { position: relative; padding-bottom: 60px; }
.back { display: inline-block; margin-bottom: 26px; font-size: 0.78rem; color: var(--muted); letter-spacing: 0.06em; }
.back:hover { color: var(--red); }
.title { margin: 14px 0 0; font-size: clamp(2.8rem, 8vw, 6.4rem); overflow: hidden; }
.title span { display: inline-block; animation: launch 0.9s var(--ease-race) both; }
@keyframes launch { from { transform: translateX(-105%) skewX(-18deg); } }
.lead { max-width: 620px; margin: 20px 0 0; color: var(--muted); font-size: 1.1rem; animation: fade 0.8s var(--ease-out) 0.35s both; }
@keyframes fade { from { opacity: 0; transform: translateY(14px); } }

.lines { position: absolute; inset: 0; pointer-events: none; }
.lines span {
  position: absolute;
  right: -10%;
  top: calc(var(--n) * 16%);
  width: 55%;
  height: calc(var(--n) * 1px + 1px);
  background: linear-gradient(90deg, transparent, rgb(225 6 0 / 0.65));
  transform: skewY(-8deg);
  animation: zoom 1.4s var(--ease-race) both;
  animation-delay: calc(var(--n) * 80ms);
  opacity: 0.6;
}
@keyframes zoom { from { transform: translateX(110%) skewY(-8deg); } }
</style>
