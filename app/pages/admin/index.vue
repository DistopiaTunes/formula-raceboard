<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Painel — Pit Wall', robots: 'noindex' })

const { data, refresh } = useRaceData()
onMounted(() => refresh())
</script>

<template>
  <div>
    <p class="eyebrow">Pit Wall</p>
    <h1 class="display title">Painel</h1>
    <p class="muted">Tudo o que for cadastrado aqui aparece imediatamente no site.</p>

    <div class="grid">
      <NuxtLink v-for="(key, i) in COLLECTION_KEYS" :key="key" :to="`/admin/${key}`" class="card cut" :style="{ '--i': i }">
        <span class="count display">{{ data[key].length }}</span>
        <span class="name">{{ getCollection(key).label }}</span>
        <span class="desc muted">{{ getCollection(key).description }}</span>
        <span class="add mono">+ novo</span>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.title { font-size: 3rem; margin: 6px 0 8px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; margin-top: 36px; }
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 24px;
  background: var(--panel);
  border-left: 3px solid var(--line);
  transition: border-color 0.3s, transform 0.3s var(--ease-out);
  animation: in 0.5s var(--ease-out) both;
  animation-delay: calc(var(--i) * 50ms);
}
@keyframes in { from { opacity: 0; transform: translateX(-24px); } }
.card:hover { border-left-color: var(--red); transform: translateX(4px); }
.count { font-size: 3rem; }
.name { font-weight: 700; font-size: 1.1rem; }
.desc { font-size: 0.85rem; }
.add { position: absolute; top: 20px; right: 20px; font-size: 0.72rem; color: var(--red); }
</style>
