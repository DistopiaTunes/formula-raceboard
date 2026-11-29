<script setup lang="ts">
/** Faixas diagonais que cruzam a tela a cada troca de página. */
const run = ref(0)
const router = useRouter()

router.beforeEach((to, from) => {
  if (import.meta.client && from.name && to.path !== from.path) run.value++
})
</script>

<template>
  <div v-if="run" :key="run" class="wipe" aria-hidden="true">
    <span class="bar bar-red" />
    <span class="bar bar-white" />
    <span class="bar bar-dark" />
  </div>
</template>

<style scoped>
.wipe { position: fixed; inset: 0; z-index: 100; pointer-events: none; overflow: hidden; }
.bar {
  position: absolute;
  top: -10%;
  bottom: -10%;
  left: 0;
  width: 70vw;
  transform: translateX(-130%) skewX(-18deg);
  animation: sweep 0.95s var(--ease-race) forwards;
}
.bar-red { background: linear-gradient(90deg, transparent, var(--red) 30%, var(--red)); }
.bar-white { width: 6vw; background: #fff; animation-delay: 0.06s; }
.bar-dark { width: 40vw; background: var(--bg); animation-delay: 0.1s; }

@keyframes sweep {
  to { transform: translateX(260%) skewX(-18deg); }
}
</style>
