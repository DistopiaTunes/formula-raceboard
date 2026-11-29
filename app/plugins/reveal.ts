/**
 * v-reveal — anima o elemento quando entra na tela (slide diagonal estilo largada).
 *   <div v-reveal>            → slide
 *   <div v-reveal="'line'">   → slide + linha de velocidade
 *   <div v-reveal:120>        → atraso em ms
 */
import type { Directive } from 'vue'

export default defineNuxtPlugin((nuxtApp) => {
  let observer: IntersectionObserver | undefined

  const getObserver = () => {
    observer ??= new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          observer!.unobserve(entry.target)
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
    return observer
  }

  const directive: Directive<HTMLElement, string | undefined> = {
    getSSRProps: binding => ({ 'data-reveal': binding.value ?? '' }),
    mounted(el, binding) {
      el.dataset.reveal = binding.value ?? ''
      if (binding.arg) el.style.setProperty('--reveal-delay', `${binding.arg}ms`)
      if (import.meta.client) getObserver().observe(el)
    },
    unmounted(el) {
      observer?.unobserve(el)
    },
  }

  nuxtApp.vueApp.directive('reveal', directive)
})
