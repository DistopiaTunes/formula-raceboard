<script setup lang="ts">
import type { BaseItem, CollectionKey, FieldDef } from '#shared/utils/collections'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
  validate: route => isCollectionKey(route.params.collection),
})

const route = useRoute()
const key = computed(() => route.params.collection as CollectionKey)
const def = computed(() => getCollection(key.value))
useSeoMeta({ title: () => `${def.value.label} — Pit Wall`, robots: 'noindex' })

const { data, refresh, find, titleOf } = useRaceData()
onMounted(() => refresh())

/* ---------- Tabela ---------- */
const search = ref('')
const columns = computed(() => def.value.fields.filter(f => f.column))
const items = computed(() => {
  const q = search.value.trim().toLowerCase()
  const list = [...data.value[key.value]].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
  if (!q) return list
  return list.filter(item => columns.value.some(c => cell(c, item[c.key]).toLowerCase().includes(q)))
})

function cell(field: FieldDef, value: unknown): string {
  if (value == null || value === '') return '—'
  switch (field.type) {
    case 'laptime': return formatLapTime(value)
    case 'select': return optionLabel(field, value)
    case 'ref': return field.ref ? titleOf(field.ref, value) : '—'
    case 'number': return `${fmt(value, Number.isInteger(value) ? 0 : 1)}${field.unit ? ` ${field.unit}` : ''}`
    case 'date': return new Date(`${value}T12:00`).toLocaleDateString('pt-BR')
    default: return String(value)
  }
}

/* ---------- Formulário ---------- */
const editing = ref<BaseItem | null>(null)
const formOpen = ref(false)
const form = ref<Record<string, string | null>>({})
const saving = ref(false)
const formError = ref('')

const groups = computed(() => {
  const map = new Map<string, FieldDef[]>()
  for (const f of def.value.fields) {
    const g = f.group ?? 'Dados'
    if (!map.has(g)) map.set(g, [])
    map.get(g)!.push(f)
  }
  return [...map.entries()]
})

function openForm(item?: BaseItem) {
  editing.value = item ?? null
  formError.value = ''
  form.value = Object.fromEntries(def.value.fields.map((f) => {
    const v = item?.[f.key]
    if (v == null) return [f.key, null]
    return [f.key, f.type === 'laptime' ? formatLapTime(v) : String(v)]
  }))
  formOpen.value = true
}

async function save() {
  saving.value = true
  formError.value = ''
  try {
    const url = editing.value ? `/api/admin/${key.value}/${editing.value.id}` : `/api/admin/${key.value}`
    await $fetch(url, { method: editing.value ? 'PUT' : 'POST', body: form.value })
    await refresh()
    formOpen.value = false
  }
  catch (e: any) {
    formError.value = e?.data?.statusMessage || e?.statusMessage || 'Erro ao salvar'
  }
  finally {
    saving.value = false
  }
}

async function remove(item: BaseItem) {
  const name = String(item[def.value.titleField] ?? 'este item')
  if (!confirm(`Excluir "${key.value === 'laps' ? formatLapTime(item.time) : name}"? Essa ação não pode ser desfeita.`)) return
  try {
    await $fetch(`/api/admin/${key.value}/${item.id}`, { method: 'DELETE' })
    await refresh()
  }
  catch (e: any) {
    alert(e?.data?.statusMessage || 'Erro ao excluir')
  }
}

function onKey(e: KeyboardEvent) { if (e.key === 'Escape') formOpen.value = false }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const pilotForLap = (item: BaseItem) => (key.value === 'laps' ? find('pilots', item.pilotId) : undefined)
</script>

<template>
  <div>
    <div class="head">
      <div>
        <p class="eyebrow">Cadastro</p>
        <h1 class="display title">{{ def.label }}</h1>
        <p class="muted">{{ def.description }}</p>
      </div>
      <button class="btn" @click="openForm()">+ {{ def.singular }}</button>
    </div>

    <div class="toolbar">
      <input v-model="search" type="search" class="input search" placeholder="Buscar…">
      <span class="mono muted">{{ items.length }} item(s)</span>
    </div>

    <div class="table-wrap">
      <table v-if="items.length" class="table">
        <thead>
          <tr>
            <th v-for="c in columns" :key="c.key">{{ c.label }}</th>
            <th class="actions" />
          </tr>
        </thead>
        <TransitionGroup tag="tbody" name="rows">
          <tr v-for="item in items" :key="item.id" :style="{ '--team': (pilotForLap(item)?.color ?? item.color ?? 'transparent') as string }">
            <td v-for="(c, ci) in columns" :key="c.key" :class="{ mono: ['laptime', 'number'].includes(c.type), first: ci === 0 }">
              {{ cell(c, item[c.key]) }}
            </td>
            <td class="actions">
              <button class="act" @click="openForm(item)">Editar</button>
              <button class="act danger" @click="remove(item)">Excluir</button>
            </td>
          </tr>
        </TransitionGroup>
      </table>
      <div v-else class="empty muted">
        {{ search ? 'Nada encontrado.' : `Nenhum(a) ${def.singular.toLowerCase()} cadastrado(a).` }}
      </div>
    </div>

    <!-- Drawer do formulário -->
    <Transition name="drawer">
      <div v-if="formOpen" class="overlay" @click.self="formOpen = false">
        <form class="drawer" @submit.prevent="save">
          <header class="drawer-head">
            <div>
              <p class="eyebrow">{{ editing ? 'Editar' : 'Novo' }}</p>
              <h2 class="display">{{ def.singular }}</h2>
            </div>
            <button type="button" class="close" aria-label="Fechar" @click="formOpen = false">✕</button>
          </header>

          <div class="drawer-body">
            <fieldset v-for="[group, fields] in groups" :key="group">
              <legend>{{ group }}</legend>
              <div class="fields">
                <AdminField v-for="f in fields" :key="f.key" v-model="form[f.key]" :field="f" />
              </div>
            </fieldset>
          </div>

          <footer class="drawer-foot">
            <p v-if="formError" class="error" role="alert">{{ formError }}</p>
            <button type="button" class="btn btn-ghost" @click="formOpen = false">Cancelar</button>
            <button class="btn" :disabled="saving">{{ saving ? 'Salvando…' : 'Salvar' }}</button>
          </footer>
        </form>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 20px; }
.title { font-size: 2.8rem; margin: 6px 0; }
.head p { margin: 0; }
.toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: 32px 0 14px; }
.search { max-width: 320px; }
.table-wrap { overflow-x: auto; border: 1px solid var(--line-soft); border-radius: var(--radius); background: var(--bg-2); }
.table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
th {
  padding: 12px 16px;
  text-align: left;
  font-size: 0.66rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--dim);
  background: var(--panel);
  white-space: nowrap;
}
td { padding: 12px 16px; border-top: 1px solid var(--line-soft); white-space: nowrap; }
td.first { font-weight: 700; box-shadow: inset 3px 0 0 var(--team); }
tr:hover td { background: var(--panel); }
.actions { text-align: right; width: 1%; }
.act { background: none; border: 0; padding: 4px 8px; color: var(--muted); cursor: pointer; font-weight: 600; font-size: 0.82rem; }
.act:hover { color: var(--text); }
.act.danger:hover { color: var(--red); }
.empty { padding: 40px; text-align: center; }
.rows-enter-active { transition: all 0.4s var(--ease-out); }
.rows-enter-from { opacity: 0; transform: translateX(-20px); }
.rows-leave-active { transition: all 0.3s; }
.rows-leave-to { opacity: 0; transform: translateX(30px); }

.overlay { position: fixed; inset: 0; z-index: 80; background: rgb(0 0 0 / 0.6); backdrop-filter: blur(3px); display: flex; justify-content: flex-end; }
.drawer {
  display: flex;
  flex-direction: column;
  width: min(720px, 100%);
  height: 100%;
  background: var(--bg-2);
  border-left: 3px solid var(--red);
}
.drawer-head { display: flex; justify-content: space-between; align-items: flex-start; padding: 26px 30px 18px; border-bottom: 1px solid var(--line-soft); }
.drawer-head h2 { font-size: 2rem; margin-top: 4px; }
.close { background: none; border: 1px solid var(--line); border-radius: var(--radius); width: 38px; height: 38px; cursor: pointer; }
.close:hover { border-color: var(--red); color: var(--red); }
.drawer-body { flex: 1; overflow-y: auto; padding: 10px 30px 30px; }
fieldset { border: 0; padding: 0; margin: 22px 0 0; }
legend { padding: 0; margin-bottom: 14px; font-weight: 900; font-style: italic; text-transform: uppercase; letter-spacing: 0.06em; color: var(--red); }
.fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 18px; }
.drawer-foot { display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 16px; padding: 18px 30px; border-top: 1px solid var(--line-soft); }
.error { flex: 1 1 100%; margin: 0; color: #ff6b6b; font-size: 0.88rem; }

.drawer-enter-active, .drawer-leave-active { transition: opacity 0.35s; }
.drawer-enter-active .drawer, .drawer-leave-active .drawer { transition: transform 0.5s var(--ease-race); }
.drawer-enter-from, .drawer-leave-to { opacity: 0; }
.drawer-enter-from .drawer, .drawer-leave-to .drawer { transform: translateX(100%); }

@media (max-width: 640px) {
  .fields { grid-template-columns: 1fr; }
  .drawer-head, .drawer-body, .drawer-foot { padding-left: 18px; padding-right: 18px; }
}
</style>
