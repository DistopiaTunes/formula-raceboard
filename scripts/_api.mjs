/**
 * Utilitários compartilhados pelos scripts de dados (usam a API do painel).
 *
 *   node scripts/<script>.mjs                     → http://localhost:3000, senha do .env
 *   ADMIN_PASSWORD='...' node scripts/<script>.mjs https://formula-raceboard.vercel.app
 */
import { existsSync, readFileSync } from 'node:fs'

export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

/** Pseudo-aleatório determinístico: rodar de novo gera os mesmos números. */
export function createRandom(seed = 42) {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  return { rnd, between: (a, b) => a + rnd() * (b - a) }
}

/** 124.4 → "2:04.400" · 51.3 → "0:51.300" */
export const fmtLap = (sec) => {
  const m = Math.floor(sec / 60)
  return `${m}:${(sec - m * 60).toFixed(3).padStart(6, '0')}`
}

/** Divide a volta em 3 setores que somam exatamente o total. */
export function splitSectors(total, between, w1 = [0.32, 0.34], w2 = [0.34, 0.37]) {
  const s1 = +(total * between(...w1)).toFixed(3)
  const s2 = +(total * between(...w2)).toFixed(3)
  const s3 = +(total - s1 - s2).toFixed(3)
  return { time: fmtLap(s1 + s2 + s3), s1: fmtLap(s1), s2: fmtLap(s2), s3: fmtLap(s3) }
}

/** "0:51.645" → 51645 (tempos ficam salvos em ms) */
const lapToMs = (v) => {
  const m = typeof v === 'string' && v.match(/^(\d+):(\d{2})\.(\d{3})$/)
  return m ? Number(m[1]) * 60000 + Number(m[2]) * 1000 + Number(m[3]) : v
}
const sameValue = (a, b) => (a ?? null) === (lapToMs(b) ?? null)

export const byName = item => item.name
export const byModel = item => `${item.brandId}|${item.model}`
export const byLap = item => `${item.pilotId}|${item.trackId}|${item.session}|${item.date}`

/** Conecta no site, faz login e devolve helpers de leitura/criação idempotente. */
export async function connect() {
  const BASE = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')
  const envPassword = existsSync('.env')
    ? readFileSync('.env', 'utf8').match(/^NUXT_ADMIN_PASSWORD=(.*)$/m)?.[1]?.trim()
    : undefined
  const PASSWORD = process.env.ADMIN_PASSWORD ?? (BASE.includes('localhost') ? envPassword : undefined)
  if (!PASSWORD) {
    console.error('Informe a senha do painel: ADMIN_PASSWORD=\'...\' node scripts/<script>.mjs <url>')
    process.exit(1)
  }

  const data = await fetch(`${BASE}/api/data`).then(async (r) => {
    const text = await r.text()
    try { return JSON.parse(text) }
    catch {
      throw new Error(`Não consegui ler ${BASE}/api/data (HTTP ${r.status}). Use o domínio público de produção — links de deploy costumam exigir login da Vercel.`)
    }
  })

  const login = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: PASSWORD }),
  })
  if (!login.ok) throw new Error(`Login falhou (${login.status}). Confira a senha do painel desse ambiente.`)
  const cookie = login.headers.get('set-cookie').split(';')[0]

  const created = {}
  const updated = {}
  const reused = {}

  /**
   * Cria o item — ou reaproveita um existente com a mesma chave (`matchBy`),
   * para que o script possa ser rodado de novo sem duplicar.
   * Erros temporários (409, 429, 5xx, rede) são repetidos com espera crescente.
   */
  async function ensure(collection, body, matchBy) {
    const existing = data[collection].find(item => matchBy(item) === matchBy(body))
    if (existing) {
      reused[collection] = (reused[collection] ?? 0) + 1
      return existing.id
    }
    const json = await send('POST', `/api/admin/${collection}`, body, collection)
    data[collection].push(json)
    created[collection] = (created[collection] ?? 0) + 1
    return json.id
  }

  /**
   * Cria o item, ou atualiza o existente (mesma chave `matchBy`) com os campos de `body`.
   * Só grava se algo mudou. O PUT recebe o item completo: campos ausentes seriam apagados.
   */
  async function upsert(collection, body, matchBy) {
    const existing = data[collection].find(item => matchBy(item) === matchBy(body))
    if (!existing) return ensure(collection, body, matchBy)
    const changed = Object.keys(body).filter(k => !sameValue(existing[k], body[k]))
    if (!changed.length) {
      reused[collection] = (reused[collection] ?? 0) + 1
      return existing.id
    }
    const json = await send('PUT', `/api/admin/${collection}/${existing.id}`, { ...existing, ...body }, collection)
    Object.assign(existing, json)
    updated[collection] = (updated[collection] ?? 0) + 1
    return existing.id
  }

  async function send(method, path, body, label) {
    for (let attempt = 1; ; attempt++) {
      let status = 0
      let message = ''
      try {
        const r = await fetch(`${BASE}${path}`, {
          method, headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify(body),
        })
        status = r.status
        const json = await r.json().catch(() => ({}))
        if (r.ok) {
          await sleep(150)
          return json
        }
        message = json.statusMessage ?? r.statusText
      }
      catch (e) {
        message = e.message
      }
      const transient = status === 0 || status === 409 || status === 429 || status >= 500
      if (!transient || attempt >= 6) throw new Error(`${label} (HTTP ${status || 'rede'}): ${message}`)
      const wait = 500 * 2 ** (attempt - 1)
      console.log(`  … ${label}: ${message} — nova tentativa em ${wait / 1000}s`)
      await sleep(wait)
    }
  }

  function summary() {
    console.log('\nResumo (criados / atualizados / sem mudança):')
    for (const key of Object.keys(data)) {
      if (created[key] || updated[key] || reused[key]) {
        console.log(`  ${key.padEnd(9)} ${String(created[key] ?? 0).padStart(3)} / ${String(updated[key] ?? 0).padStart(3)} / ${reused[key] ?? 0}`)
      }
    }
  }

  return { BASE, data, ensure, upsert, summary }
}
