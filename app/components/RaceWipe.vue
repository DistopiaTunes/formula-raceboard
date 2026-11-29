<script setup lang="ts">
/** Faixas diagonais que cruzam a tela a cada troca de página e somem ao final. */
const run = ref(0)
const active = ref(false)
const router = useRouter()

router.beforeEach((to, from) => {
  if (import.meta.client && from.name && to.path !== from.path) {
    run.value++
    active.value = true
  }
})

/** A última faixa (escura) termina por último: aí removemos tudo da tela. */
function done(e: AnimationEvent) {
  if ((e.target as HTMLElement).classList.contains('bar-dark')) active.value = false
}
</script>

<template>
  <div v-if="active" :key="run" class="wipe" aria-hidden="true" @animationend="done">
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
  width: var(--w);
  /* começa totalmente fora à esquerda e sai totalmente pela direita (em vw, não em % da faixa) */
  /* a inclinação desloca as pontas em ~0,4 × altura: compensamos com vh */
  transform: translateX(calc(-1 * var(--w) - 45vh)) skewX(-18deg);
  animation: sweep 0.9s var(--ease-race) forwards;
}
.bar-red { --w: 70vw; background: linear-gradient(90deg, transparent, var(--red) 30%, var(--red)); }
.bar-white { --w: 5vw; background: #fff; animation-delay: 0.06s; }
.bar-dark { --w: 40vw; background: var(--bg); animation-delay: 0.1s; }

@keyframes sweep {
  to { transform: translateX(calc(100vw + 45vh)) skewX(-18deg); }
}

@media (prefers-reduced-motion: reduce) {
  .wipe { display: none; }
}
</style>
