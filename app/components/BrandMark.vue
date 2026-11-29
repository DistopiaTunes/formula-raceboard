<script setup lang="ts">
defineProps<{ compact?: boolean }>()
</script>

<template>
  <span class="brand" :class="{ compact }">
    <svg class="mark" viewBox="0 0 120 56" aria-hidden="true">
      <!-- F -->
      <path d="M22 4h44l-5 10H33l-4 8h26l-5 10H24L14 52H2z" fill="var(--red)" />
      <!-- R -->
      <path d="M70 4h30c14 0 20 9 15 19-3 6-8 9-14 10l9 19H97l-8-18h-9l-9 18H58l17-34h21c4 0 6-2 6-4s-2-3-5-3H66z" fill="var(--red)" />
      <path d="M0 54h52" stroke="var(--red)" stroke-width="2" opacity=".5" />
    </svg>
    <span v-if="!compact" class="words">
      <strong>Formula Raceboard</strong>
      <small>Electric Longboards</small>
    </span>
  </span>
</template>

<style scoped>
.brand { display: inline-flex; align-items: center; gap: 12px; }
.mark { width: 54px; height: auto; flex: none; transition: transform 0.4s var(--ease-out); }
.brand:hover .mark { transform: translateX(4px); }
.words { display: flex; flex-direction: column; line-height: 1; }
strong {
  font-weight: 900;
  font-style: italic;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  font-size: 1.05rem;
}
small {
  margin-top: 4px;
  font-size: 0.58rem;
  letter-spacing: 0.42em;
  text-transform: uppercase;
  color: var(--muted);
}
</style>
