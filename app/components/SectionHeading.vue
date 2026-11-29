<script setup lang="ts">
defineProps<{ index?: string, eyebrow?: string, title: string, to?: string, linkLabel?: string }>()
</script>

<template>
  <div v-reveal="'line'" class="heading">
    <div>
      <p v-if="eyebrow" class="eyebrow">
        <span v-if="index" class="mono idx">{{ index }}</span>{{ eyebrow }}
      </p>
      <h2 class="display title">{{ title }}</h2>
    </div>
    <NuxtLink v-if="to" :to="to" class="btn btn-ghost btn-sm">{{ linkLabel ?? 'Ver tudo' }} →</NuxtLink>
  </div>
</template>

<style scoped>
.heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 44px;
}
.idx {
  display: inline-block;
  margin-right: 12px;
  padding: 2px 8px;
  background: var(--red);
  color: #fff;
  letter-spacing: 0.05em;
  transform: skewX(var(--skew));
}
.title { margin-top: 10px; font-size: clamp(2.2rem, 5vw, 3.8rem); }
@media (max-width: 600px) { .heading { flex-direction: column; align-items: flex-start; } }
</style>
