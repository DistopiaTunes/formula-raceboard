<script setup lang="ts">
defineProps<{ text: string }>()
</script>

<template>
  <div class="empty">
    <div class="checker" />
    <p>{{ text }}</p>
    <NuxtLink to="/admin" class="hint mono">Cadastrar no painel →</NuxtLink>
  </div>
</template>

<style scoped>
.empty { padding: 0 0 36px; background: var(--panel); text-align: center; border-radius: var(--radius); overflow: hidden; }
.checker { opacity: 0.25; }
p { margin: 32px 0 8px; font-size: 1.05rem; color: var(--muted); }
.hint { font-size: 0.75rem; color: var(--dim); letter-spacing: 0.08em; }
.hint:hover { color: var(--red); }
</style>
