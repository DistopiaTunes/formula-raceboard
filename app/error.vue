<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const is404 = computed(() => props.error.statusCode === 404)
</script>

<template>
  <NuxtLayout>
    <div class="err container">
      <p class="eyebrow">Bandeira {{ is404 ? 'amarela' : 'vermelha' }}</p>
      <h1 class="display code">{{ error.statusCode }}</h1>
      <p class="msg">{{ is404 ? 'Essa curva não existe no traçado.' : error.statusMessage || 'Algo saiu da pista.' }}</p>
      <button class="btn" @click="clearError({ redirect: '/' })">Voltar aos boxes</button>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.err { padding-top: 120px; padding-bottom: 60px; }
.code { font-size: clamp(6rem, 20vw, 14rem); color: transparent; -webkit-text-stroke: 2px var(--red); }
.msg { font-size: 1.3rem; color: var(--muted); margin: 10px 0 36px; }
</style>
