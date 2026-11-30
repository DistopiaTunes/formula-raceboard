/**
 * Cadastra/atualiza a pista Embark Kart Eletric (ficha em scripts/data/tracks.mjs)
 * e voltas fictícias dos pilotos já cadastrados (rode antes o seed-fake.mjs).
 *
 *   node scripts/seed-embark.mjs                                                        → local
 *   $env:ADMIN_PASSWORD='...'; node scripts/seed-embark.mjs https://formula-raceboard.vercel.app
 *
 * Pode ser rodado de novo: nada é duplicado, e voltas existentes são atualizadas se os tempos mudarem.
 * As imagens (/tracks/embark-kart-eletric*.png) precisam estar publicadas no deploy.
 */
import { byLap, byName, connect, createRandom, splitSectors } from './_api.mjs'
import { EMBARK } from './data/tracks.mjs'

const { BASE, data, upsert, summary } = await connect()
const { between } = createRandom(500)
console.log(`Populando ${BASE}…\n`)

/* ---------- Pista ---------- */
const LENGTH = EMBARK.length
const trackId = await upsert('tracks', EMBARK, byName)

/* ---------- Voltas ---------- */
// Pista curta (reta máxima de 50 m): velocidade máxima menor (42–46,5 km/h),
// média ~31–35 km/h. Tempos-base definidos por velocidade média, então
// acompanham a extensão da pista se ela mudar.
const pace = {
  'Lucas Ferraz': { avg: 34.9, vmax: 46.3 },
  'Marina Costa': { avg: 35.1, vmax: 45.9 }, // leve e precisa: rende mais em pista travada
  'Rafael Nunes': { avg: 34.4, vmax: 46.5 },
  'Beatriz Almeida': { avg: 34.6, vmax: 44.8 },
  'Diego Ramos': { avg: 33.4, vmax: 45.4 },
  'Thiago Moreira': { avg: 32.8, vmax: 43.6 },
  'Camila Prado': { avg: 31.6, vmax: 42.2 },
}

const sessions = [
  { session: 'treino', date: '2026-11-28', extra: [1.2, 2.4] },
  { session: 'classificacao', date: '2026-11-29', extra: [0, 0.6] },
  { session: 'corrida', date: '2026-11-29', extra: [0.2, 1.0] },
]

const scale = LENGTH / 500 // variações por sessão foram calibradas para 500 m

for (const [name, { avg, vmax }] of Object.entries(pace)) {
  const base = LENGTH / (avg / 3.6)
  const pilot = data.pilots.find(p => p.name === name)
  if (!pilot) {
    console.log(`  (piloto "${name}" não encontrado — pulando; rode antes o seed-fake.mjs)`)
    continue
  }
  const equipment = { brandId: pilot.brandId, motorId: pilot.motorId, wheelId: pilot.wheelId, bearingId: pilot.bearingId }
  for (const s of sessions) {
    const total = base + between(...s.extra) * scale
    await upsert('laps', {
      pilotId: pilot.id, trackId, ...splitSectors(total, between),
      topSpeed: +(vmax - between(0, 1.2)).toFixed(1),
      date: s.date, session: s.session, conditions: 'seco', ...equipment,
    }, byLap)
  }
  console.log(`${String(pilot.code).padEnd(4)} base ${base.toFixed(1)}s  média ≈ ${avg} km/h  vmax ${vmax} km/h`)
}

summary()
