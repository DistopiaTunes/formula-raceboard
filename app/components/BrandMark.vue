<script setup lang="ts">
/** Logo oficial (arquivos em /public, gerados a partir de docs/logo-formula-raceboard.jpg). */
defineProps<{ compact?: boolean }>()
</script>

<template>
  <span class="brand" :class="{ compact }">
    <img src="/logo-mark.png" alt="Formula Raceboard" class="mark" width="600" height="237">
    <img v-if="!compact" src="/logo-wordmark.png" alt="" class="words" width="900" height="116">
  </span>
</template>

<style scoped>
.brand { display: inline-flex; align-items: center; gap: 14px; }
.mark { width: auto; height: 30px; flex: none; transition: transform 0.4s var(--ease-out); }
.brand:hover .mark { transform: translateX(4px); }
.words { width: auto; height: 26px; }
.compact .mark { height: 26px; }
@media (max-width: 420px) { .words { height: 20px; } }
</style>
