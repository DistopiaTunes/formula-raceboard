/**
 * Definição de todos os cadastros do painel.
 * O formulário do /admin, a validação no servidor e as páginas públicas
 * leem daqui — para adicionar um campo, basta incluí-lo na lista.
 */

export type CollectionKey = 'tracks' | 'pilots' | 'laps' | 'brands' | 'motors' | 'wheels' | 'bearings'

export type FieldType =
  | 'text' | 'textarea' | 'number' | 'select' | 'ref'
  | 'laptime' | 'date' | 'image' | 'url' | 'color'

export interface FieldOption { value: string, label: string }

export interface FieldDef {
  key: string
  label: string
  type: FieldType
  required?: boolean
  unit?: string
  min?: number
  max?: number
  step?: number
  options?: FieldOption[]
  ref?: CollectionKey
  help?: string
  /** Exibe a coluna na tabela do painel */
  column?: boolean
  /** Agrupa campos no formulário */
  group?: string
}

export interface CollectionDef {
  label: string
  singular: string
  description: string
  /** Campo usado como título do item */
  titleField: string
  fields: FieldDef[]
}

export const DIFFICULTIES: FieldOption[] = [
  { value: 'facil', label: 'Fácil' },
  { value: 'medio', label: 'Médio' },
  { value: 'dificil', label: 'Difícil' },
  { value: 'extremo', label: 'Extremo' },
]

const equipmentRefs = (group = 'Setup'): FieldDef[] => [
  { key: 'brandId', label: 'Marca do skate', type: 'ref', ref: 'brands', group },
  { key: 'motorId', label: 'Motor', type: 'ref', ref: 'motors', group },
  { key: 'wheelId', label: 'Rodas', type: 'ref', ref: 'wheels', group },
  { key: 'bearingId', label: 'Rolamentos', type: 'ref', ref: 'bearings', group },
]

export const COLLECTIONS: Record<CollectionKey, CollectionDef> = {
  tracks: {
    label: 'Pistas',
    singular: 'Pista',
    description: 'Circuitos homologados, extensão, curvas e recorde da pista.',
    titleField: 'name',
    fields: [
      { key: 'name', label: 'Nome', type: 'text', required: true, column: true, group: 'Geral' },
      { key: 'location', label: 'Local', type: 'text', help: 'Cidade / UF', column: true, group: 'Geral' },
      { key: 'layout', label: 'Traçado (imagem)', type: 'image', group: 'Geral' },
      { key: 'logo', label: 'Logo da pista', type: 'image', group: 'Geral' },
      { key: 'description', label: 'Descrição', type: 'textarea', group: 'Geral' },
      { key: 'length', label: 'Extensão', type: 'number', unit: 'm', min: 0, required: true, column: true, group: 'Ficha técnica' },
      { key: 'turns', label: 'Curvas', type: 'number', min: 0, step: 1, required: true, column: true, group: 'Ficha técnica' },
      { key: 'difficulty', label: 'Dificuldade', type: 'select', options: DIFFICULTIES, required: true, column: true, group: 'Ficha técnica' },
      { key: 'longestStraight', label: 'Maior reta', type: 'number', unit: 'm', min: 0, group: 'Ficha técnica' },
      { key: 'elevation', label: 'Desnível', type: 'number', unit: 'm', group: 'Ficha técnica' },
      { key: 'width', label: 'Largura média', type: 'number', unit: 'm', min: 0, step: 0.1, group: 'Ficha técnica' },
      {
        key: 'surface', label: 'Piso', type: 'select', group: 'Ficha técnica', options: [
          { value: 'asfalto', label: 'Asfalto' },
          { value: 'concreto', label: 'Concreto' },
          { value: 'indoor', label: 'Indoor (epóxi / resina)' },
          { value: 'misto', label: 'Misto' },
        ],
      },
      {
        key: 'direction', label: 'Sentido', type: 'select', group: 'Ficha técnica', options: [
          { value: 'horario', label: 'Horário' },
          { value: 'anti-horario', label: 'Anti-horário' },
        ],
      },
      { key: 'recordTime', label: 'Melhor tempo registrado', type: 'laptime', column: true, group: 'Recorde', help: 'Se houver uma volta cadastrada mais rápida, ela prevalece.' },
      { key: 'recordPilotId', label: 'Recordista', type: 'ref', ref: 'pilots', group: 'Recorde' },
      { key: 'recordDate', label: 'Data do recorde', type: 'date', group: 'Recorde' },
    ],
  },

  pilots: {
    label: 'Pilotos',
    singular: 'Piloto',
    description: 'Grid de pilotos, físico, setup e estatísticas de carreira.',
    titleField: 'name',
    fields: [
      { key: 'name', label: 'Nome', type: 'text', required: true, column: true, group: 'Perfil' },
      { key: 'nickname', label: 'Apelido', type: 'text', group: 'Perfil' },
      { key: 'number', label: 'Número', type: 'number', min: 0, max: 999, step: 1, column: true, group: 'Perfil' },
      { key: 'code', label: 'Sigla (3 letras)', type: 'text', help: 'Ex.: RAF — usada no timing', group: 'Perfil' },
      { key: 'team', label: 'Equipe', type: 'text', column: true, group: 'Perfil' },
      { key: 'color', label: 'Cor da equipe', type: 'color', group: 'Perfil' },
      { key: 'city', label: 'Cidade / UF', type: 'text', group: 'Perfil' },
      { key: 'birthDate', label: 'Nascimento', type: 'date', group: 'Perfil' },
      { key: 'photo', label: 'Foto', type: 'image', group: 'Perfil' },
      { key: 'bio', label: 'Bio', type: 'textarea', group: 'Perfil' },
      { key: 'weight', label: 'Peso', type: 'number', unit: 'kg', min: 0, step: 0.1, column: true, group: 'Físico' },
      { key: 'height', label: 'Altura', type: 'number', unit: 'cm', min: 0, group: 'Físico' },
      {
        key: 'stance', label: 'Base', type: 'select', group: 'Físico', options: [
          { value: 'regular', label: 'Regular' },
          { value: 'goofy', label: 'Goofy' },
        ],
      },
      ...equipmentRefs(),
      { key: 'bestLap', label: 'Melhor volta', type: 'laptime', column: true, group: 'Carreira', help: 'Se houver volta cadastrada mais rápida, ela prevalece.' },
      { key: 'bestLapTrackId', label: 'Pista da melhor volta', type: 'ref', ref: 'tracks', group: 'Carreira' },
      { key: 'races', label: 'Corridas', type: 'number', min: 0, step: 1, group: 'Carreira' },
      { key: 'wins', label: 'Vitórias', type: 'number', min: 0, step: 1, group: 'Carreira' },
      { key: 'podiums', label: 'Pódios', type: 'number', min: 0, step: 1, group: 'Carreira' },
      { key: 'poles', label: 'Poles', type: 'number', min: 0, step: 1, group: 'Carreira' },
      { key: 'fastestLaps', label: 'Voltas mais rápidas', type: 'number', min: 0, step: 1, group: 'Carreira' },
      { key: 'points', label: 'Pontos', type: 'number', min: 0, group: 'Carreira' },
      { key: 'dnf', label: 'Abandonos (DNF)', type: 'number', min: 0, step: 1, group: 'Carreira' },
      { key: 'topSpeed', label: 'Velocidade máxima', type: 'number', unit: 'km/h', min: 0, step: 0.1, group: 'Carreira' },
    ],
  },

  laps: {
    label: 'Melhores tempos',
    singular: 'Tempo',
    description: 'Voltas cronometradas — alimentam os rankings por pista e o ranking global.',
    titleField: 'time',
    fields: [
      { key: 'pilotId', label: 'Piloto', type: 'ref', ref: 'pilots', required: true, column: true, group: 'Volta' },
      { key: 'trackId', label: 'Pista', type: 'ref', ref: 'tracks', required: true, column: true, group: 'Volta' },
      { key: 'time', label: 'Tempo de volta', type: 'laptime', required: true, column: true, group: 'Volta' },
      { key: 'date', label: 'Data', type: 'date', column: true, group: 'Volta' },
      {
        key: 'session', label: 'Sessão', type: 'select', group: 'Volta', options: [
          { value: 'treino', label: 'Treino livre' },
          { value: 'classificacao', label: 'Classificação' },
          { value: 'corrida', label: 'Corrida' },
          { value: 'hotlap', label: 'Hot lap' },
        ],
      },
      {
        key: 'conditions', label: 'Condição da pista', type: 'select', group: 'Volta', options: [
          { value: 'seco', label: 'Seco' },
          { value: 'umido', label: 'Úmido' },
          { value: 'molhado', label: 'Molhado' },
        ],
      },
      { key: 's1', label: 'Setor 1', type: 'laptime', group: 'Telemetria' },
      { key: 's2', label: 'Setor 2', type: 'laptime', group: 'Telemetria' },
      { key: 's3', label: 'Setor 3', type: 'laptime', group: 'Telemetria' },
      { key: 'topSpeed', label: 'Velocidade máxima', type: 'number', unit: 'km/h', min: 0, step: 0.1, group: 'Telemetria' },
      ...equipmentRefs(),
      { key: 'notes', label: 'Observações', type: 'textarea', group: 'Setup' },
    ],
  },

  brands: {
    label: 'Marcas',
    singular: 'Marca',
    description: 'Fabricantes de skates, motores, rodas e rolamentos.',
    titleField: 'name',
    fields: [
      { key: 'name', label: 'Nome', type: 'text', required: true, column: true },
      { key: 'country', label: 'País', type: 'text', column: true },
      { key: 'website', label: 'Site', type: 'url' },
      { key: 'logo', label: 'Logo', type: 'image' },
      { key: 'color', label: 'Cor', type: 'color' },
      { key: 'description', label: 'Descrição', type: 'textarea' },
    ],
  },

  motors: {
    label: 'Motores',
    singular: 'Motor',
    description: 'Hub, belt ou gear drive — potência, kV e torque.',
    titleField: 'model',
    fields: [
      { key: 'brandId', label: 'Marca', type: 'ref', ref: 'brands', column: true },
      { key: 'model', label: 'Modelo', type: 'text', required: true, column: true },
      {
        key: 'drive', label: 'Transmissão', type: 'select', column: true, options: [
          { value: 'hub', label: 'Hub' },
          { value: 'belt', label: 'Belt (correia)' },
          { value: 'gear', label: 'Gear drive' },
          { value: 'direct', label: 'Direct drive' },
        ],
      },
      { key: 'power', label: 'Potência', type: 'number', unit: 'W', min: 0, column: true },
      { key: 'kv', label: 'kV', type: 'number', min: 0 },
      { key: 'voltage', label: 'Tensão', type: 'number', unit: 'V', min: 0 },
      { key: 'torque', label: 'Torque', type: 'number', unit: 'N·m', min: 0, step: 0.1 },
      { key: 'weight', label: 'Peso', type: 'number', unit: 'g', min: 0 },
      { key: 'notes', label: 'Observações', type: 'textarea' },
    ],
  },

  wheels: {
    label: 'Rodas',
    singular: 'Roda',
    description: 'Diâmetro, largura, dureza e composto.',
    titleField: 'model',
    fields: [
      { key: 'brandId', label: 'Marca', type: 'ref', ref: 'brands', column: true },
      { key: 'model', label: 'Modelo', type: 'text', required: true, column: true },
      { key: 'diameter', label: 'Diâmetro', type: 'number', unit: 'mm', min: 0, column: true },
      { key: 'width', label: 'Largura', type: 'number', unit: 'mm', min: 0 },
      { key: 'durometer', label: 'Dureza', type: 'number', unit: 'A', min: 0, max: 110, column: true },
      {
        key: 'compound', label: 'Composto', type: 'select', options: [
          { value: 'pu', label: 'Poliuretano' },
          { value: 'pneumatico', label: 'Pneumático' },
          { value: 'borracha', label: 'Borracha' },
        ],
      },
      { key: 'notes', label: 'Observações', type: 'textarea' },
    ],
  },

  bearings: {
    label: 'Rolamentos',
    singular: 'Rolamento',
    description: 'Classe, material e medida.',
    titleField: 'model',
    fields: [
      { key: 'brandId', label: 'Marca', type: 'ref', ref: 'brands', column: true },
      { key: 'model', label: 'Modelo', type: 'text', required: true, column: true },
      { key: 'rating', label: 'Classe', type: 'text', help: 'Ex.: ABEC 9, ILQ-11', column: true },
      {
        key: 'material', label: 'Material', type: 'select', column: true, options: [
          { value: 'aco', label: 'Aço' },
          { value: 'ceramica-hibrido', label: 'Cerâmica híbrido' },
          { value: 'ceramica', label: 'Cerâmica total' },
          { value: 'titanio', label: 'Titânio' },
        ],
      },
      { key: 'size', label: 'Medida', type: 'text', help: 'Ex.: 608 (8×22×7 mm)' },
      { key: 'notes', label: 'Observações', type: 'textarea' },
    ],
  },
}

export const COLLECTION_KEYS = Object.keys(COLLECTIONS) as CollectionKey[]

export interface BaseItem {
  id: string
  createdAt: string
  updatedAt: string
  [key: string]: unknown
}

export type RaceData = Record<CollectionKey, BaseItem[]>

export function isCollectionKey(value: unknown): value is CollectionKey {
  return typeof value === 'string' && value in COLLECTIONS
}

export function getCollection(key: CollectionKey): CollectionDef {
  return COLLECTIONS[key]
}

export function optionLabel(field: FieldDef | undefined, value: unknown): string {
  if (value == null || value === '') return '—'
  return field?.options?.find(o => o.value === value)?.label ?? String(value)
}

export function fieldOf(collection: CollectionKey, key: string): FieldDef | undefined {
  return getCollection(collection).fields.find(f => f.key === key)
}

/**
 * Normaliza e valida um item recebido do painel.
 * Remove chaves desconhecidas e converte tipos.
 */
export function sanitizeItem(collection: CollectionKey, input: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  const errors: string[] = []

  for (const field of getCollection(collection).fields) {
    let value = input[field.key]

    if (typeof value === 'string') value = value.trim()
    if (value === '' || value === undefined) value = null

    if (value !== null) {
      switch (field.type) {
        case 'number': {
          const n = Number(value)
          if (!Number.isFinite(n)) errors.push(`${field.label}: número inválido`)
          else if (field.min != null && n < field.min) errors.push(`${field.label}: mínimo ${field.min}`)
          else if (field.max != null && n > field.max) errors.push(`${field.label}: máximo ${field.max}`)
          value = Number.isFinite(n) ? n : null
          break
        }
        case 'laptime': {
          const ms = typeof value === 'number' ? value : parseLapTime(String(value))
          if (ms == null) errors.push(`${field.label}: use o formato m:ss.mmm`)
          value = ms
          break
        }
        case 'select':
          if (!field.options?.some(o => o.value === value)) errors.push(`${field.label}: opção inválida`)
          break
        case 'date':
          if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) errors.push(`${field.label}: data inválida`)
          break
        case 'color':
          if (!/^#[0-9a-f]{6}$/i.test(String(value))) errors.push(`${field.label}: cor inválida`)
          break
        case 'url':
        case 'image':
          // URL absoluta ou caminho do próprio site (ex.: /tracks/pista.png)
          if (!/^(https?:\/\/|\/(?!\/))/.test(String(value))) errors.push(`${field.label}: URL inválida`)
          break
        default:
          value = String(value).slice(0, field.type === 'textarea' ? 5000 : 300)
      }
    }

    if (field.required && value == null) errors.push(`${field.label} é obrigatório`)
    out[field.key] = value
  }

  return { data: out, errors }
}
