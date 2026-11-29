/**
 * Popula o site com dados fictícios: marcas, componentes, 7 pilotos e voltas no Mônaco Kart Indoor.
 *
 *   node scripts/seed-fake.mjs                                                        → local
 *   $env:ADMIN_PASSWORD='...'; node scripts/seed-fake.mjs https://formula-raceboard.vercel.app
 *
 * Pode ser rodado de novo com segurança: itens que já existem (mesmo nome/modelo,
 * ou mesma volta do piloto na mesma sessão e data) são reaproveitados, não duplicados.
 */
import { byLap, byModel, byName, connect, createRandom, fmtLap, splitSectors } from './_api.mjs'

const { BASE, data, ensure, summary } = await connect()
const { between } = createRandom(42)

const track = data.tracks.find(t => t.id === 'monaco-kart-indoor')
  ?? data.tracks.find(t => /m[oô]naco/i.test(t.name))
if (!track) throw new Error('Pista Mônaco Kart Indoor não encontrada nesse site. Cadastre-a antes.')
const TRACK_LENGTH = track.length || 1100
console.log(`Populando ${BASE} (pista: ${track.name})…\n`)

/* ---------- Marcas ---------- */
const brand = {}
for (const { key, ...b } of [
  { key: 'voltaris', name: 'Voltaris', country: 'Brasil', color: '#e10600', description: 'Skates de competição montados à mão em Curitiba.' },
  { key: 'kinetik', name: 'Kinetik Boards', country: 'Portugal', color: '#1e90ff', description: 'Decks de fibra de carbono para pista.' },
  { key: 'apex', name: 'Apex Drive', country: 'Alemanha', color: '#ffb300', description: 'Motores e transmissões de alto torque.' },
  { key: 'griplab', name: 'Grip Lab', country: 'Brasil', color: '#22c55e', description: 'Rodas de poliuretano para pisos indoor.' },
  { key: 'swift', name: 'Swift Bearings', country: 'Japão', color: '#a855f7', description: 'Rolamentos de precisão.' },
]) brand[key] = await ensure('brands', b, byName)

/* ---------- Componentes ---------- */
const motor = {
  hx: await ensure('motors', { brandId: brand.apex, model: 'HX-6374 Race', drive: 'belt', power: 3000, kv: 190, voltage: 50.4, torque: 4.2, weight: 980 }, byModel),
  gx: await ensure('motors', { brandId: brand.apex, model: 'GX-6384 Gear', drive: 'gear', power: 3500, kv: 170, voltage: 50.4, torque: 5.1, weight: 1150 }, byModel),
  hub: await ensure('motors', { brandId: brand.voltaris, model: 'Hub 90 Pro', drive: 'hub', power: 2400, kv: 140, voltage: 42, torque: 3.4, weight: 1300 }, byModel),
}
const wheel = {
  slick: await ensure('wheels', { brandId: brand.griplab, model: 'Slick 90', diameter: 90, width: 56, durometer: 78, compound: 'pu' }, byModel),
  grip: await ensure('wheels', { brandId: brand.griplab, model: 'Indoor Grip 97', diameter: 97, width: 60, durometer: 74, compound: 'pu' }, byModel),
  hard: await ensure('wheels', { brandId: brand.kinetik, model: 'Carbon Hard 83', diameter: 83, width: 52, durometer: 82, compound: 'pu' }, byModel),
}
const bearing = {
  cer: await ensure('bearings', { brandId: brand.swift, model: 'Ceramic Pro', rating: 'ILQ-11', material: 'ceramica-hibrido', size: '608 (8×22×7 mm)' }, byModel),
  steel: await ensure('bearings', { brandId: brand.swift, model: 'Steel 9', rating: 'ABEC 9', material: 'aco', size: '608 (8×22×7 mm)' }, byModel),
}

/* ---------- Pilotos ---------- */
// pace = tempo-base da melhor volta no Mônaco (s); vmax = velocidade máxima na reta (≤ 50 km/h)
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

for (const { pace, vmax, setup, ...profile } of pilots) {
  const [b, m, w, br] = setup
  const equipment = { brandId: brand[b], motorId: motor[m], wheelId: wheel[w], bearingId: bearing[br] }
  const pilotId = await ensure('pilots', { ...profile, ...equipment, topSpeed: vmax }, byName)

  for (const s of sessions) {
    if (profile.races < 8 && s.session === 'hotlap') continue
    const total = pace + between(...s.extra)
    // S1 sinuoso, S2 com a reta, S3 trecho travado
    await ensure('laps', {
      pilotId, trackId: track.id, ...splitSectors(total, between, [0.325, 0.34], [0.355, 0.37]),
      topSpeed: +Math.min(49.9, vmax - between(0, 1.6)).toFixed(1),
      date: s.date, session: s.session, conditions: 'seco', ...equipment,
    }, byLap)
  }
  console.log(`${profile.code}  base ${fmtLap(pace)}  média ≈ ${(TRACK_LENGTH / pace * 3.6).toFixed(1)} km/h  vmax ${vmax} km/h`)
}

summary()
