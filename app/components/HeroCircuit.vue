<script setup lang="ts">
/** Fundo do hero: traçado da Mônaco Kart Indoor, desenhado uma única vez ao carregar. */
const path = MONACO_PATH
</script>

<template>
  <div class="hero-bg" aria-hidden="true">
    <svg class="circuit" viewBox="-20 -20 1280 720" preserveAspectRatio="xMidYMid meet">
      <path :d="path" class="asphalt" />
      <path :d="path" class="draw" pathLength="1000" />

      <!-- linha de largada -->
      <g transform="translate(865 365) rotate(-28)">
        <rect x="-4" y="-26" width="8" height="52" fill="#fff" />
        <rect v-for="n in 8" :key="n" :x="n % 2 ? -4 : 0" :y="-26 + (n - 1) * 6.5" width="4" height="6.5" fill="#0a0a0d" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.hero-bg { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }

.circuit {
  position: absolute;
  right: -4%;
  top: 50%;
  width: min(78vw, 1100px);
  transform: translateY(-46%) perspective(1400px) rotateX(28deg) rotateZ(-4deg);
  opacity: 0.9;
}
.asphalt {
  fill: none;
  stroke: #1b1b22;
  stroke-width: 34;
  stroke-linejoin: round;
  opacity: 0;
  animation: fade 0.8s ease-out forwards;
}
.draw {
  fill: none;
  stroke: var(--red);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
  animation: draw 2.6s var(--ease-race) 0.3s forwards;
}

@keyframes fade { to { opacity: 1; } }
@keyframes draw { to { stroke-dashoffset: 0; } }

@media (max-width: 860px) {
  .circuit { width: 140vw; right: -40%; top: 62%; opacity: 0.45; }
}
</style>
