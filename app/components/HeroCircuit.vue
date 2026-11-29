<script setup lang="ts">
/** Fundo do hero: linhas de velocidade + traçado da pista desenhado com um "carro" percorrendo. */
const path = MONACO_PATH

// pseudo-aleatório determinístico (igual no servidor e no cliente)
const rand = (i: number) => {
  const x = Math.sin(i * 9301 + 49297) * 233280
  return x - Math.floor(x)
}
const streaks = Array.from({ length: 26 }, (_, i) => ({
  top: `${(rand(i) * 100).toFixed(2)}%`,
  width: `${(8 + rand(i + 50) * 30).toFixed(1)}vw`,
  duration: `${(0.9 + rand(i + 100) * 2.4).toFixed(2)}s`,
  delay: `${(-rand(i + 150) * 3).toFixed(2)}s`,
  opacity: (0.08 + rand(i + 200) * 0.35).toFixed(2),
  red: i % 7 === 0,
}))
</script>

<template>
  <div class="hero-bg" aria-hidden="true">
    <div class="streaks">
      <span
        v-for="(s, i) in streaks" :key="i" class="streak" :class="{ red: s.red }"
        :style="{ top: s.top, width: s.width, animationDuration: s.duration, animationDelay: s.delay, opacity: s.opacity }"
      />
    </div>

    <svg class="circuit" viewBox="-20 -20 1280 720" preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="trail" x1="0" x2="1">
          <stop offset="0" stop-color="#e10600" stop-opacity="0" />
          <stop offset="1" stop-color="#ff3b30" />
        </linearGradient>
      </defs>

      <path id="hero-track" :d="path" class="asphalt" />
      <path :d="path" class="edge" />
      <path :d="path" class="draw" pathLength="1000" />
      <path :d="path" class="trail" pathLength="1000" filter="url(#glow)" />

      <!-- linha de largada -->
      <g transform="translate(865 365) rotate(-28)">
        <rect x="-4" y="-26" width="8" height="52" fill="#fff" />
        <rect x="-4" y="-26" width="4" height="6.5" fill="#0a0a0d" />
        <rect x="0" y="-19.5" width="4" height="6.5" fill="#0a0a0d" />
        <rect x="-4" y="-13" width="4" height="6.5" fill="#0a0a0d" />
        <rect x="0" y="-6.5" width="4" height="6.5" fill="#0a0a0d" />
        <rect x="-4" y="0" width="4" height="6.5" fill="#0a0a0d" />
        <rect x="0" y="6.5" width="4" height="6.5" fill="#0a0a0d" />
        <rect x="-4" y="13" width="4" height="6.5" fill="#0a0a0d" />
        <rect x="0" y="19.5" width="4" height="6.5" fill="#0a0a0d" />
      </g>

      <circle r="9" class="car" filter="url(#glow)">
        <animateMotion dur="14s" repeatCount="indefinite" rotate="auto">
          <mpath href="#hero-track" />
        </animateMotion>
      </circle>
      <circle r="6" class="car car-2">
        <animateMotion dur="14.6s" begin="-1.1s" repeatCount="indefinite">
          <mpath href="#hero-track" />
        </animateMotion>
      </circle>
    </svg>
  </div>
</template>

<style scoped>
.hero-bg { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }

.streaks { position: absolute; inset: 0; }
.streak {
  position: absolute;
  left: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, #fff);
  animation: streak linear infinite;
}
.streak.red { height: 2px; background: linear-gradient(90deg, transparent, var(--red)); }
@keyframes streak {
  from { transform: translateX(-100%); }
  to { transform: translateX(110vw); }
}

.circuit {
  position: absolute;
  right: -4%;
  top: 50%;
  width: min(78vw, 1100px);
  transform: translateY(-46%) perspective(1400px) rotateX(28deg) rotateZ(-4deg);
  opacity: 0.9;
}
.asphalt { fill: none; stroke: #1b1b22; stroke-width: 34; stroke-linejoin: round; }
.edge { fill: none; stroke: #2c2c36; stroke-width: 36; stroke-dasharray: 6 10; opacity: 0.6; }
.draw {
  fill: none;
  stroke: #fff;
  stroke-width: 2;
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
  opacity: 0.35;
  animation: draw 3.2s var(--ease-race) 0.3s forwards;
}
.trail {
  fill: none;
  stroke: url(#trail);
  stroke: var(--red);
  stroke-width: 5;
  stroke-linecap: round;
  stroke-dasharray: 80 920;
  animation: chase 14s linear infinite;
}
.car { fill: #fff; }
.car-2 { fill: var(--red); }

@keyframes draw { to { stroke-dashoffset: 0; } }
@keyframes chase { from { stroke-dashoffset: 1000; } to { stroke-dashoffset: 0; } }

@media (max-width: 860px) {
  .circuit { width: 140vw; right: -40%; top: 62%; opacity: 0.45; }
}
</style>
