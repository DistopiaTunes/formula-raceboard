<script setup lang="ts">
const links = [
  { to: '/', label: 'Início' },
  { to: '/pistas', label: 'Pistas' },
  { to: '/pilotos', label: 'Pilotos' },
  { to: '/recordes', label: 'Recordes' },
  { to: '/equipamentos', label: 'Equipamentos' },
]
const open = ref(false)
const scrolled = ref(false)
const route = useRoute()
watch(() => route.path, () => { open.value = false })

onMounted(() => {
  const onScroll = () => { scrolled.value = window.scrollY > 12 }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
})
</script>

<template>
  <header class="header" :class="{ scrolled, open }">
    <div class="container bar">
      <NuxtLink to="/" aria-label="Formula Raceboard — início">
        <BrandMark />
      </NuxtLink>

      <button class="toggle" :aria-expanded="open" aria-label="Menu" @click="open = !open">
        <span /><span /><span />
      </button>

      <nav class="nav" aria-label="Principal">
        <NuxtLink v-for="(l, i) in links" :key="l.to" :to="l.to" class="link" :style="{ '--i': i }">
          <span class="idx mono">0{{ i + 1 }}</span>{{ l.label }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 50;
  transition: background 0.3s, border-color 0.3s;
  border-bottom: 1px solid transparent;
}
.header.scrolled,
.header.open {
  background: rgb(10 10 13 / 0.82);
  backdrop-filter: blur(14px) saturate(1.3);
  border-bottom-color: var(--line-soft);
}
.bar { display: flex; align-items: center; justify-content: space-between; height: 76px; }

.nav { display: flex; gap: 6px; }
.link {
  position: relative;
  padding: 10px 14px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
  transition: color 0.25s;
}
.idx { margin-right: 6px; font-size: 0.62rem; color: var(--dim); }
.link::after {
  content: '';
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 4px;
  height: 2px;
  background: var(--red);
  transform: scaleX(0) skewX(-30deg);
  transform-origin: right;
  transition: transform 0.4s var(--ease-race);
}
.link:hover,
.link.router-link-exact-active,
.link.router-link-active:not([href='/']) { color: var(--text); }
.link:hover::after,
.link.router-link-exact-active::after,
.link.router-link-active:not([href='/'])::after { transform: scaleX(1) skewX(-30deg); transform-origin: left; }

.toggle {
  display: none;
  width: 44px;
  height: 44px;
  background: none;
  border: 0;
  cursor: pointer;
  position: relative;
}
.toggle span {
  position: absolute;
  left: 10px;
  right: 10px;
  height: 2px;
  background: var(--text);
  transition: transform 0.35s var(--ease-race), opacity 0.2s;
}
.toggle span:nth-child(1) { top: 15px; }
.toggle span:nth-child(2) { top: 21px; right: 16px; background: var(--red); }
.toggle span:nth-child(3) { top: 27px; }
.open .toggle span:nth-child(1) { transform: translateY(6px) rotate(45deg); }
.open .toggle span:nth-child(2) { opacity: 0; }
.open .toggle span:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }

@media (max-width: 860px) {
  .toggle { display: block; }
  .nav {
    position: absolute;
    top: 76px;
    left: 0;
    right: 0;
    flex-direction: column;
    gap: 0;
    padding: 8px var(--gutter) 24px;
    background: rgb(10 10 13 / 0.96);
    border-bottom: 1px solid var(--line-soft);
    clip-path: polygon(0 0, 100% 0, 100% 0, 0 0);
    transition: clip-path 0.5s var(--ease-race);
  }
  .open .nav { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
  .link { padding: 16px 0; font-size: 1rem; border-bottom: 1px solid var(--line-soft); }
  .link::after { left: 0; right: auto; width: 60px; }
}
</style>
