<script setup lang="ts">
import type { BaseItem, CollectionKey } from '#shared/utils/collections'

const { data, find, usageCount, ready } = useRaceData()
await ready
useSeoMeta({ title: 'Equipamentos — Formula Raceboard' })

type EqKey = 'brands' | 'motors' | 'wheels' | 'bearings'
const tabs: { key: EqKey, label: string, usage: 'brandId' | 'motorId' | 'wheelId' | 'bearingId' }[] = [
  { key: 'motors', label: 'Motores', usage: 'motorId' },
  { key: 'wheels', label: 'Rodas', usage: 'wheelId' },
  { key: 'bearings', label: 'Rolamentos', usage: 'bearingId' },
  { key: 'brands', label: 'Marcas', usage: 'brandId' },
]

const route = useRoute()
const router = useRouter()
const tab = computed<EqKey>({
  get: () => (tabs.some(t => t.key === route.query.tab) ? route.query.tab as EqKey : 'motors'),
  set: v => router.replace({ query: { tab: v } }),
})
const current = computed(() => tabs.find(t => t.key === tab.value)!)

/** Campos técnicos exibidos na ficha (tudo que é número/seleção/texto curto) */
function specs(collection: CollectionKey, item: BaseItem) {
  return getCollection(collection).fields
    .filter(f => !['model', 'name', 'brandId', 'notes', 'description', 'logo', 'color', 'website'].includes(f.key))
    .filter(f => item[f.key] != null && item[f.key] !== '')
    .map(f => ({
      label: f.label,
      value: f.type === 'select' ? optionLabel(f, item[f.key]) : f.type === 'number' ? fmt(item[f.key], Number.isInteger(item[f.key]) ? 0 : 1) : String(item[f.key]),
      unit: f.unit,
    }))
}
const titleField = (k: CollectionKey) => getCollection(k).titleField
</script>

<template>
  <div>
    <PageHero eyebrow="Engenharia" title="Equipamentos" lead="O que move o grid: motores, rodas, rolamentos e os fabricantes por trás deles." />

    <div class="container">
      <div class="tabs" role="tablist">
        <button
          v-for="t in tabs" :key="t.key" role="tab" :aria-selected="tab === t.key"
          class="tab" :class="{ on: tab === t.key }" @click="tab = t.key"
        >
          {{ t.label }} <span class="mono count">{{ data[t.key].length }}</span>
        </button>
      </div>

      <Transition name="swap" mode="out-in">
        <div v-if="data[tab].length" :key="tab" class="grid">
          <article v-for="(item, i) in data[tab]" :key="item.id" class="card cut" :style="{ '--i': i, '--accent': (item.color as string) || 'var(--red)' }">
            <header>
              <img v-if="item.logo" :src="item.logo as string" alt="" class="logo">
              <div>
                <p v-if="tab !== 'brands'" class="eyebrow">{{ find('brands', item.brandId)?.name ?? 'Sem marca' }}</p>
                <p v-else-if="item.country" class="eyebrow">{{ item.country }}</p>
                <h3 class="display">{{ item[titleField(tab)] }}</h3>
              </div>
            </header>

            <dl v-if="specs(tab, item).length" class="specs">
              <div v-for="s in specs(tab, item)" :key="s.label">
                <dt>{{ s.label }}</dt>
                <dd class="mono">{{ s.value }}<small v-if="s.unit">{{ s.unit }}</small></dd>
              </div>
            </dl>
            <p v-if="item.notes || item.description" class="notes muted">{{ item.notes || item.description }}</p>

            <footer>
              <span class="usage mono">{{ usageCount(current.usage, item.id) }} piloto(s) usando</span>
              <a v-if="item.website" :href="item.website as string" target="_blank" rel="noopener" class="site">Site ↗</a>
            </footer>
          </article>
        </div>
        <EmptyState v-else :key="`${tab}-empty`" :text="`Nenhum item em ${current.label.toLowerCase()} ainda.`" />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.tabs { display: flex; gap: 4px; margin: 48px 0 32px; overflow-x: auto; scrollbar-width: none; border-bottom: 1px solid var(--line); }
.tab {
  position: relative;
  flex: none;
  padding: 14px 20px;
  background: none;
  border: 0;
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
  cursor: pointer;
}
.tab::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 3px;
  background: var(--red);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.45s var(--ease-race);
}
.tab.on { color: var(--text); }
.tab.on::after { transform: scaleX(1); }
.count { margin-left: 6px; color: var(--dim); }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 20px; }
.card {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px;
  background: var(--panel);
  border-top: 3px solid var(--accent);
  animation: in 0.6s var(--ease-out) both;
  animation-delay: calc(var(--i) * 50ms);
}
@keyframes in { from { opacity: 0; transform: translateX(-30px) skewX(-5deg); } }
header { display: flex; align-items: center; gap: 14px; }
header p { margin: 0 0 4px; }
.logo { width: 48px; height: 48px; object-fit: contain; }
h3 { font-size: 1.5rem; }
.specs { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px 16px; margin: 0; }
dt { font-size: 0.62rem; letter-spacing: 0.16em; text-transform: uppercase; color: var(--dim); font-weight: 700; }
dd { margin: 2px 0 0; font-weight: 600; }
dd small { margin-left: 3px; font-size: 0.72rem; color: var(--muted); }
.notes { margin: 0; font-size: 0.9rem; }
footer { display: flex; justify-content: space-between; margin-top: auto; padding-top: 14px; border-top: 1px solid var(--line-soft); font-size: 0.75rem; }
.usage { color: var(--dim); }
.site { color: var(--red); font-weight: 700; }

.swap-enter-active, .swap-leave-active { transition: opacity 0.3s, transform 0.4s var(--ease-race); }
.swap-enter-from { opacity: 0; transform: translateX(50px); }
.swap-leave-to { opacity: 0; transform: translateX(-50px); }
</style>
