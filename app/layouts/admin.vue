<script setup lang="ts">
const { data: session } = useFetch<{ admin: boolean, storage: string }>('/api/auth/session', { key: 'admin-session' })
const open = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => { open.value = false })

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/admin/login')
}
</script>

<template>
  <div class="admin">
    <aside class="side" :class="{ open }">
      <NuxtLink to="/admin" class="brand"><BrandMark compact /><span class="pit">PIT WALL</span></NuxtLink>
      <nav>
        <NuxtLink to="/admin" class="item" exact-active-class="on">Painel</NuxtLink>
        <p class="group">Cadastros</p>
        <NuxtLink v-for="key in COLLECTION_KEYS" :key="key" :to="`/admin/${key}`" class="item" active-class="on">
          {{ getCollection(key).label }}
        </NuxtLink>
      </nav>
      <div class="foot">
        <span class="storage mono" :class="session?.storage">
          <i />{{ session?.storage === 'vercel-blob' ? 'Vercel Blob' : 'Armazenamento local' }}
        </span>
        <NuxtLink to="/" class="item" target="_blank">Ver site ↗</NuxtLink>
        <button class="item logout" @click="logout">Sair</button>
      </div>
    </aside>

    <div class="main">
      <header class="top">
        <button class="menu" aria-label="Menu" @click="open = !open">☰</button>
        <span class="eyebrow">Painel de gerenciamento</span>
      </header>
      <div class="content">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin { display: grid; grid-template-columns: 250px 1fr; min-height: 100dvh; }
.side {
  position: sticky;
  top: 0;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 24px 16px;
  background: var(--bg-2);
  border-right: 1px solid var(--line-soft);
}
.brand { display: flex; align-items: center; gap: 12px; padding: 0 8px; }
.pit { font-weight: 900; font-style: italic; letter-spacing: 0.12em; font-size: 0.85rem; }
nav { display: flex; flex-direction: column; gap: 2px; flex: 1; overflow-y: auto; }
.group { margin: 18px 8px 6px; font-size: 0.62rem; letter-spacing: 0.22em; text-transform: uppercase; color: var(--dim); font-weight: 700; }
.item {
  position: relative;
  display: block;
  width: 100%;
  padding: 10px 12px;
  background: none;
  border: 0;
  border-radius: var(--radius);
  text-align: left;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--muted);
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.item:hover { background: var(--panel); color: var(--text); }
.item.on { background: var(--panel-2); color: var(--text); }
.item.on::before { content: ''; position: absolute; left: 0; top: 8px; bottom: 8px; width: 3px; background: var(--red); }
.foot { display: flex; flex-direction: column; gap: 2px; border-top: 1px solid var(--line-soft); padding-top: 16px; }
.storage { display: flex; align-items: center; gap: 8px; padding: 0 12px 10px; font-size: 0.7rem; color: var(--muted); }
.storage i { width: 8px; height: 8px; border-radius: 50%; background: var(--yellow); }
.storage.vercel-blob i { background: var(--green); }
.logout:hover { color: var(--red); }
.main { min-width: 0; }
.top { display: none; }
.content { padding: 40px clamp(16px, 4vw, 48px) 80px; max-width: 1200px; }

@media (max-width: 860px) {
  .admin { grid-template-columns: 1fr; }
  .side { position: fixed; z-index: 60; width: 260px; transform: translateX(-100%); transition: transform 0.4s var(--ease-race); }
  .side.open { transform: none; box-shadow: 20px 0 60px rgb(0 0 0 / 0.6); }
  .top { display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-bottom: 1px solid var(--line-soft); }
  .menu { background: none; border: 1px solid var(--line); border-radius: var(--radius); padding: 6px 12px; cursor: pointer; }
}
</style>
