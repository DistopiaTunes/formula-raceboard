/**
 * Cadastra a pista Embark Kart Eletric (500 m, 13 curvas, fácil) e voltas fictícias
 * dos pilotos já cadastrados (rode antes o seed-fake.mjs).
 *
 *   node scripts/seed-embark.mjs                                                        → local
 *   $env:ADMIN_PASSWORD='...'; node scripts/seed-embark.mjs https://formula-raceboard.vercel.app
 *
 * Pode ser rodado de novo: nada é duplicado.
 * As imagens (/tracks/embark-kart-eletric*.png) precisam estar publicadas no deploy.
 */
import { byLap, byName, connect, createRandom, splitSectors } from './_api.mjs'

const { BASE, data, ensure, summary } = await connect()
const { between } = createRandom(500)
console.log(`Populando ${BASE}…\n`)

/* ---------- Pista ---------- */
const LENGTH = 500
const trackId = await ensure('tracks', {
  name: 'Embark Kart Eletric',
  location: 'Kart elétrico',
  layout: '/tracks/embark-kart-eletric.png',
  logo: '/tracks/embark-kart-eletric-logo.png',
  description: 'Traçado curto e fluido, com 13 curvas em 500 metros. Bom para estreantes, mas sem margem para erro na volta rápida.',
  length: LENGTH,
  turns: 13,
  difficulty: 'facil',
}, byName)

/* ---------- Voltas ---------- */
// Pista curta, sem retas longas: velocidade máxima menor (42–46,5 km/h),
// mas média mais alta que no Mônaco (~32–35 km/h) por ter curvas mais abertas.
const pace = {
  'Lucas Ferraz': { base: 51.6, vmax: 46.3 },
  'Marina Costa': { base: 51.3, vmax: 45.9 }, // leve e precisa: rende mais em pista travada
  'Rafael Nunes': { base: 52.4, vmax: 46.5 },
  'Beatriz Almeida': { base: 52.0, vmax: 44.8 },
  'Diego Ramos': { base: 53.9, vmax: 45.4 },
  'Thiago Moreira': { base: 54.8, vmax: 43.6 },
  'Camila Prado': { base: 56.9, vmax: 42.2 },
}

const sessions = [
  { session: 'treino', date: '2026-11-28', extra: [1.2, 2.4] },
  { session: 'classificacao', date: '2026-11-29', extra: [0, 0.6] },
  { session: 'corrida', date: '2026-11-29', extra: [0.2, 1.0] },
]

for (const [name, { base, vmax }] of Object.entries(pace)) {
  const pilot = data.pilots.find(p => p.name === name)
  if (!pilot) {
    console.log(`  (piloto "${name}" não encontrado — pulando; rode antes o seed-fake.mjs)`)
    continue
  }
  const equipment = { brandId: pilot.brandId, motorId: pilot.motorId, wheelId: pilot.wheelId, bearingId: pilot.bearingId }
  for (const s of sessions) {
    const total = base + between(...s.extra)
    await ensure('laps', {
      pilotId: pilot.id, trackId, ...splitSectors(total, between),
      topSpeed: +(vmax - between(0, 1.2)).toFixed(1),
      date: s.date, session: s.session, conditions: 'seco', ...equipment,
    }, byLap)
  }
  console.log(`${String(pilot.code).padEnd(4)} base ${base.toFixed(1)}s  média ≈ ${(LENGTH / base * 3.6).toFixed(1)} km/h  vmax ${vmax} km/h`)
}

summary()
