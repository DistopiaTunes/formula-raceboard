<script setup lang="ts">
definePageMeta({ layout: false })
useSeoMeta({ title: 'Acesso — Pit Wall', robots: 'noindex' })

const password = ref('')
const error = ref('')
const loading = ref(false)
const route = useRoute()

async function submit() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { password: password.value } })
    const next = typeof route.query.next === 'string' && route.query.next.startsWith('/admin') ? route.query.next : '/admin'
    await navigateTo(next)
  }
  catch (e: any) {
    error.value = e?.data?.statusMessage || e?.statusMessage || 'Falha no login'
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login">
    <HeroCircuit />
    <form class="box cut" @submit.prevent="submit">
      <BrandMark />
      <div>
        <p class="eyebrow">Pit Wall</p>
        <h1 class="display">Acesso restrito</h1>
      </div>
      <label>
        <span class="label">Senha</span>
        <input v-model="password" type="password" class="input" autocomplete="current-password" required autofocus>
      </label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn" :disabled="loading">{{ loading ? 'Verificando…' : 'Entrar no box' }}</button>
      <NuxtLink to="/" class="back mono">← voltar ao site</NuxtLink>
    </form>
  </div>
</template>

<style scoped>
.login { position: relative; min-height: 100dvh; display: grid; place-items: center; padding: 16px; overflow: hidden; }
.box {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 22px;
  width: min(420px, 100%);
  padding: 40px 36px;
  background: rgb(22 22 28 / 0.9);
  backdrop-filter: blur(10px);
  border-top: 3px solid var(--red);
  animation: in 0.8s var(--ease-race) both;
}
@keyframes in { from { opacity: 0; transform: translateX(-60px) skewX(-6deg); } }
h1 { font-size: 2.2rem; margin-top: 6px; }
.error { margin: 0; color: #ff6b6b; font-size: 0.9rem; }
.btn { justify-content: center; }
.back { font-size: 0.75rem; color: var(--dim); text-align: center; }
</style>
