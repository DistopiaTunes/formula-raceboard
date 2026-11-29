<script setup lang="ts">
/** Número que "acelera" até o valor final quando aparece na tela. */
const props = withDefaults(defineProps<{ to: number, duration?: number, digits?: number }>(), { duration: 1400, digits: 0 })
const el = ref<HTMLElement>()
const current = ref(props.to)
let io: IntersectionObserver | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  current.value = 0
  io = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    io?.disconnect()
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / props.duration)
      current.value = props.to * (1 - Math.pow(1 - t, 4))
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  if (el.value) io.observe(el.value)
})
onBeforeUnmount(() => io?.disconnect())
watch(() => props.to, (v) => { current.value = v })
</script>

<template>
  <span ref="el" class="mono">{{ fmt(current, digits) }}</span>
</template>
