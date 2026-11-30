/**
 * Aplica as fichas técnicas de scripts/data/tracks.mjs nas pistas do site
 * (cria a pista se ainda não existir). Só grava o que mudou.
 *
 *   node scripts/update-tracks.mjs                                                        → local
 *   $env:ADMIN_PASSWORD='...'; node scripts/update-tracks.mjs https://formula-raceboard.vercel.app
 */
import { byName, connect } from './_api.mjs'
import { TRACKS } from './data/tracks.mjs'

const { BASE, data, upsert, summary } = await connect()
console.log(`Atualizando pistas em ${BASE}…\n`)

for (const track of TRACKS) {
  await upsert('tracks', track, byName)
  const t = data.tracks.find(i => i.name === track.name)
  console.log(`${t.name.padEnd(22)} ${t.length} m · ${t.turns} curvas · reta ${t.longestStraight} m · largura ${t.width} m · ${t.surface} · ${t.direction}`)
}

summary()
