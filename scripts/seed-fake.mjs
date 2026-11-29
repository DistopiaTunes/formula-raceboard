/**
 * Popula o site com dados fictícios (marcas, componentes, 7 pilotos e voltas no Mônaco Kart Indoor)
 * usando a API do painel — funciona tanto local quanto em produção.
 *
 *   node scripts/seed-fake.mjs                                   → http://localhost:3000, senha do .env
 *   ADMIN_PASSWORD='sua-senha' node scripts/seed-fake.mjs https://seu-site.vercel.app
 *
 * Pode ser rodado de novo com segurança: itens que já existem (mesmo nome/modelo,
 * ou mesma volta do piloto na mesma sessão e data) são reaproveitados, não duplicados.
 */
import { existsSync, readFileSync } from 'node:fs'

const BASE = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')
const envPassword = existsSync('.env')
  ? readFileSync('.env', 'utf8').match(/^NUXT_ADMIN_PASSWORD=(.*)$/m)?.[1]?.trim()
  : undefined
const PASSWORD = process.env.ADMIN_PASSWORD ?? (BASE.includes('localhost') ? envPassword : undefined)
if (!PASSWORD) {
  console.error('Informe a senha do painel: ADMIN_PASSWORD=\'...\' node scripts/seed-fake.mjs <url>')
  process.exit(1)
}

const current = await fetch(`${BASE}/api/data`).then(async (r) => {
  const text = await r.text()
  try { return JSON.parse(text) }
  catch {
    throw new Error(`Não consegui ler ${BASE}/api/data (HTTP ${r.status}). Use o domínio público de produção — links de deploy costumam exigir login da Vercel.`)
  }
})
const track = current.tracks.find(t => t.id === 'monaco-kart-indoor')
  ?? current.tracks.find(t => /m[oô]naco/i.test(t.name))
if (!track) throw new Error('Pista Mônaco Kart Indoor não encontrada nesse site. Cadastre-a antes.')
const TRACK_ID = track.id
const TRACK_LENGTH = track.length || 1100
console.log(`Populando ${BASE} (pista: ${track.name})…\n`)

// pseudo-aleatório determinístico
let s = 42
const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
const between = (a, b) => a + rnd() * (b - a)

const login = await fetch(`${BASE}/api/auth/login`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: PASSWORD }),
})
if (!login.ok) throw new Error(`Login falhou (${login.status}). Confira a senha do painel desse ambiente.`)
const cookie = login.headers.get('set-cookie').split(';')[0]

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const created = {}
const reused = {}

/**
 * Cria o item — ou reaproveita um já existente com a mesma chave (nome/modelo),
 * para que o script possa ser rodado de novo sem duplicar nada.
 * Erros temporários (409, 429, 5xx, rede) são repetidos com espera crescente.
 */
async function create(collection, body, matchBy) {
  const existing = current[collection].find(item => matchBy(item) === matchBy(body))
  if (existing) {
    reused[collection] = (reused[collection] ?? 0) + 1
    return existing.id
  }
  for (let attempt = 1; ; attempt++) {
    let status = 0
    let message = ''
    try {
      const r = await fetch(`${BASE}/api/admin/${collection}`, {
        method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify(body),
      })
      status = r.status
      const json = await r.json().catch(() => ({}))
      if (r.ok) {
        current[collection].push(json)
        created[collection] = (created[collection] ?? 0) + 1
        await sleep(150)
        return json.id
      }
      message = json.statusMessage ?? r.statusText
    }
    catch (e) {
      message = e.message
    }
    const transient = status === 0 || status === 409 || status === 429 || status >= 500
    if (!transient || attempt >= 6) throw new Error(`${collection} (HTTP ${status || 'rede'}): ${message}`)
    const wait = 500 * 2 ** (attempt - 1)
    console.log(`  … ${collection}: ${message} — nova tentativa em ${wait / 1000}s`)
    await sleep(wait)
  }
}
const byName = item => item.name
const byModel = item => `${item.brandId}|${item.model}`

/* ---------- Marcas ---------- */
const brand = {}
for (const b of [
  { key: 'voltaris', name: 'Voltaris', country: 'Brasil', color: '#e10600', description: 'Skates de competição montados à mão em Curitiba.' },
  { key: 'kinetik', name: 'Kinetik Boards', country: 'Portugal', color: '#1e90ff', description: 'Decks de fibra de carbono para pista.' },
  { key: 'apex', name: 'Apex Drive', country: 'Alemanha', color: '#ffb300', description: 'Motores e transmissões de alto torque.' },
  { key: 'griplab', name: 'Grip Lab', country: 'Brasil', color: '#22c55e', description: 'Rodas de poliuretano para pisos indoor.' },
  { key: 'swift', name: 'Swift Bearings', country: 'Japão', color: '#a855f7', description: 'Rolamentos de precisão.' },
]) {
  const { key, ...data } = b
  brand[key] = await create('brands', data, byName)
}

/* ---------- Componentes ---------- */
const motor = {
  hx: await create('motors', { brandId: brand.apex, model: 'HX-6374 Race', drive: 'belt', power: 3000, kv: 190, voltage: 50.4, torque: 4.2, weight: 980 }, byModel),
  gx: await create('motors', { brandId: brand.apex, model: 'GX-6384 Gear', drive: 'gear', power: 3500, kv: 170, voltage: 50.4, torque: 5.1, weight: 1150 }, byModel),
  hub: await create('motors', { brandId: brand.voltaris, model: 'Hub 90 Pro', drive: 'hub', power: 2400, kv: 140, voltage: 42, torque: 3.4, weight: 1300 }, byModel),
}
const wheel = {
  slick: await create('wheels', { brandId: brand.griplab, model: 'Slick 90', diameter: 90, width: 56, durometer: 78, compound: 'pu' }, byModel),
  grip: await create('wheels', { brandId: brand.griplab, model: 'Indoor Grip 97', diameter: 97, width: 60, durometer: 74, compound: 'pu' }, byModel),
  hard: await create('wheels', { brandId: brand.kinetik, model: 'Carbon Hard 83', diameter: 83, width: 52, durometer: 82, compound: 'pu' }, byModel),
}
const bearing = {
  cer: await create('bearings', { brandId: brand.swift, model: 'Ceramic Pro', rating: 'ILQ-11', material: 'ceramica-hibrido', size: '608 (8×22×7 mm)' }, byModel),
  steel: await create('bearings', { brandId: brand.swift, model: 'Steel 9', rating: 'ABEC 9', material: 'aco', size: '608 (8×22×7 mm)' }, byModel),
}

/* ---------- Pilotos ---------- */
// pace = tempo-base da melhor volta (s); vmax = velocidade máxima na reta (≤ 50 km/h)
const pilots = [
  { name: 'Lucas Ferraz', nickname: 'Faísca', code: 'FER', number: 7, team: 'Scuderia Volt', color: '#e10600', city: 'São Paulo/SP', weight: 74.5, height: 178, stance: 'regular', birthDate: '1996-03-14',
    races: 12, wins: 5, podiums: 9, poles: 4, fastestLaps: 5, points: 236, dnf: 1, pace: 124.4, vmax: 49.6, setup: ['voltaris', 'gx', 'grip', 'cer'] },
  { name: 'Marina Costa', nickname: 'Mari', code: 'COS', number: 16, team: 'Eletro Racing', color: '#00d2be', city: 'Curitiba/PR', weight: 61.2, height: 165, stance: 'goofy', birthDate: '1999-08-02',
    races: 12, wins: 4, podiums: 8, poles: 5, fastestLaps: 4, points: 214, dnf: 0, pace: 125.1, vmax: 48.9, setup: ['kinetik', 'hx', 'grip', 'cer'] },
  { name: 'Rafael Nunes', nickname: 'Tsunami', code: 'NUN', number: 44, team: 'Apex Factory', color: '#ffb300', city: 'Belo Horizonte/MG', weight: 82.0, height: 184, stance: 'regular', birthDate: '1993-11-21',
    races: 12, wins: 2, podiums: 6, poles: 2, fastestLaps: 2, points: 168, dnf: 2, pace: 126.3, vmax: 49.9, setup: ['voltaris', 'gx', 'slick', 'cer'] },
  { name: 'Beatriz Almeida', nickname: 'Bia', code: 'ALM', number: 22, team: 'Eletro Racing', color: '#00d2be', city: 'Florianópolis/SC', weight: 58.4, height: 162, stance: 'regular', birthDate: '2001-05-30',
    races: 10, wins: 1, podiums: 4, poles: 1, fastestLaps: 1, points: 121, dnf: 1, pace: 127.8, vmax: 47.2, setup: ['kinetik', 'hx', 'slick', 'steel'] },
  { name: 'Diego Ramos', nickname: 'Torque', code: 'RAM', number: 33, team: 'Apex Factory', color: '#ffb300', city: 'Porto Alegre/RS', weight: 88.7, height: 188, stance: 'goofy', birthDate: '1990-01-09',
    races: 11, wins: 0, podiums: 2, poles: 0, fastestLaps: 0, points: 84, dnf: 3, pace: 130.2, vmax: 48.4, setup: ['voltaris', 'hub', 'hard', 'steel'] },
  { name: 'Thiago Moreira', nickname: 'Chicane', code: 'MOR', number: 11, team: 'Scuderia Volt', color: '#e10600', city: 'Campinas/SP', weight: 70.3, height: 175, stance: 'regular', birthDate: '1998-07-17',
    races: 9, wins: 0, podiums: 1, poles: 0, fastestLaps: 0, points: 57, dnf: 2, pace: 133.6, vmax: 45.8, setup: ['kinetik', 'hub', 'hard', 'steel'] },
  { name: 'Camila Prado', nickname: 'Kerb', code: 'PRA', number: 3, team: 'Independente', color: '#b14cff', city: 'Rio de Janeiro/RJ', weight: 64.9, height: 170, stance: 'goofy', birthDate: '2003-12-04',
    races: 6, wins: 0, podiums: 0, poles: 0, fastestLaps: 0, points: 22, dnf: 1, pace: 138.9, vmax: 44.1, setup: ['voltaris', 'hx', 'grip', 'steel'] },
]

const sessions = [
  { session: 'treino', date: '2026-11-07', extra: [2.5, 5.0] },
  { session: 'classificacao', date: '2026-11-08', extra: [0, 1.2] },
  { session: 'corrida', date: '2026-11-08', extra: [0.4, 2.0] },
  { session: 'hotlap', date: '2026-11-22', extra: [-0.3, 1.0] },
]

const fmt = (sec) => {
  const m = Math.floor(sec / 60)
  return `${m}:${(sec - m * 60).toFixed(3).padStart(6, '0')}`
}

for (const p of pilots) {
  const [b, m, w, br] = p.setup
  const equipment = { brandId: brand[b], motorId: motor[m], wheelId: wheel[w], bearingId: bearing[br] }
  const { pace, vmax, setup, ...profile } = p
  const pilotId = await create('pilots', { ...profile, ...equipment, topSpeed: vmax }, byName)

  for (const sess of sessions) {
    if (p.races < 8 && sess.session === 'hotlap') continue
    const total = pace + between(...sess.extra)
    // divisão de setores: S1 sinuoso, S2 com a reta, S3 trecho travado
    const w1 = between(0.325, 0.34), w2 = between(0.355, 0.37)
    const s1 = +(total * w1).toFixed(3), s2 = +(total * w2).toFixed(3)
    const s3 = +(total - s1 - s2).toFixed(3)
    await create('laps', {
      pilotId, trackId: TRACK_ID, time: fmt(s1 + s2 + s3), s1: fmt(s1), s2: fmt(s2), s3: fmt(s3),
      topSpeed: +Math.min(49.9, vmax - between(0, 1.6)).toFixed(1),
      date: sess.date, session: sess.session, conditions: 'seco', ...equipment,
    }, lap => `${lap.pilotId}|${lap.trackId}|${lap.session}|${lap.date}`)
  }
  console.log(`${p.code}  base ${fmt(pace)}  média ≈ ${(TRACK_LENGTH / pace * 3.6).toFixed(1)} km/h  vmax ${vmax} km/h`)
}

console.log('\nResumo (criados / já existiam):')
for (const key of ['brands', 'motors', 'wheels', 'bearings', 'pilots', 'laps']) {
  console.log(`  ${key.padEnd(9)} ${String(created[key] ?? 0).padStart(3)} / ${reused[key] ?? 0}`)
}
