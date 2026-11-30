<script setup lang="ts">
import type { FieldDef } from '#shared/utils/collections'

const props = defineProps<{ field: FieldDef }>()
const model = defineModel<string | null>({ default: null })
const { data, titleOf } = useRaceData()

const id = useId()
const uploading = ref(false)
const uploadError = ref('')

const refOptions = computed(() => {
  const target = props.field.ref
  if (!target) return []
  return data.value[target]
    .map(item => ({ value: item.id, label: titleOf(target, item.id) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))
})

async function upload(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploading.value = true
  uploadError.value = ''
  try {
    const form = new FormData()
    form.append('file', file)
    const { url } = await $fetch<{ url: string }>('/api/admin/upload', { method: 'POST', body: form })
    model.value = url
  }
  catch (e: any) {
    uploadError.value = e?.data?.statusMessage || 'Falha no upload'
  }
  finally {
    uploading.value = false
    ;(event.target as HTMLInputElement).value = ''
  }
}
</script>

<template>
  <div class="field" :class="`f-${field.type}`">
    <label :for="id" class="label">
      {{ field.label }}<span v-if="field.unit" class="unit"> ({{ field.unit }})</span><b v-if="field.required" class="req">*</b>
    </label>

    <textarea v-if="field.type === 'textarea'" :id="id" v-model="model" class="textarea" />

    <select v-else-if="field.type === 'select'" :id="id" v-model="model" class="select">
      <option :value="null">—</option>
      <option v-for="o in field.options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>

    <select v-else-if="field.type === 'ref'" :id="id" v-model="model" class="select">
      <option :value="null">—</option>
      <option v-for="o in refOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>

    <div v-else-if="field.type === 'color'" class="color">
      <input :id="id" type="color" :value="model || '#e10600'" @input="model = ($event.target as HTMLInputElement).value">
      <span class="mono">{{ model || 'sem cor' }}</span>
      <button v-if="model" type="button" class="link" @click="model = null">limpar</button>
    </div>

    <div v-else-if="field.type === 'image'" class="image">
      <div class="preview">
        <img v-if="model" :src="model" alt="">
        <span v-else class="muted">sem imagem</span>
      </div>
      <div class="image-actions">
        <label class="btn btn-dark btn-sm upload">
          {{ uploading ? 'Enviando…' : 'Enviar imagem' }}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/avif,image/gif" hidden :disabled="uploading" @change="upload">
        </label>
        <button v-if="model" type="button" class="link" @click="model = null">remover</button>
      </div>
      <!-- type="text": o navegador recusaria caminhos do próprio site (/tracks/...) em type="url" -->
      <input :id="id" v-model="model" type="text" inputmode="url" class="input" placeholder="…ou cole uma URL ou caminho (/tracks/...)">
      <p v-if="uploadError" class="err">{{ uploadError }}</p>
    </div>

    <input
      v-else :id="id" v-model="model" class="input" :class="{ mono: field.type === 'laptime' || field.type === 'number' }"
      :type="field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'url' ? 'url' : 'text'"
      :min="field.min" :max="field.max" :step="field.step ?? (field.type === 'number' ? 'any' : undefined)"
      :placeholder="field.type === 'laptime' ? 'm:ss.mmm — ex.: 1:02.345' : undefined"
      :required="field.required"
    >

    <p v-if="field.help" class="help">{{ field.help }}</p>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; }
.f-textarea, .f-image { grid-column: 1 / -1; }
.unit { text-transform: none; letter-spacing: 0; color: var(--dim); }
.req { color: var(--red); margin-left: 3px; }
.help { margin: 6px 0 0; font-size: 0.75rem; color: var(--dim); }
.color { display: flex; align-items: center; gap: 12px; }
.color input { width: 48px; height: 38px; padding: 0; border: 1px solid var(--line); background: none; border-radius: var(--radius); cursor: pointer; }
.link { background: none; border: 0; color: var(--red); cursor: pointer; font-size: 0.8rem; }
.image { display: grid; grid-template-columns: 140px 1fr; gap: 10px 16px; align-items: center; }
.preview {
  grid-row: span 2;
  display: grid;
  place-items: center;
  height: 100px;
  background: var(--bg);
  border: 1px dashed var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  font-size: 0.75rem;
}
.preview img { max-height: 100%; object-fit: contain; }
.image-actions { display: flex; align-items: center; gap: 12px; }
.upload { cursor: pointer; }
.err { grid-column: 1 / -1; margin: 0; color: #ff6b6b; font-size: 0.8rem; }
</style>
