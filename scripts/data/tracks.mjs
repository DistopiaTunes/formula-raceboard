/** Fichas técnicas oficiais das pistas. Editar aqui e rodar scripts/update-tracks.mjs. */

export const MONACO = {
  name: 'Mônaco Kart Indoor',
  location: 'Kart Indoor',
  layout: '/tracks/monaco-kart-indoor.png',
  logo: '/tracks/monaco-kart-indoor-logo.png',
  description: 'Traçado técnico com 22 curvas em 1.100 metros e uma reta de 300 m para buscar a velocidade máxima.',
  length: 1100,
  turns: 22,
  difficulty: 'dificil',
  longestStraight: 300,
  elevation: 0,
  width: 4,
  surface: 'concreto',
  direction: 'horario',
}

export const EMBARK = {
  name: 'Embark Kart Eletric',
  location: 'Kart elétrico',
  layout: '/tracks/embark-kart-eletric.png',
  logo: '/tracks/embark-kart-eletric-logo.png',
  description: 'Traçado curto e fluido, com 13 curvas em 550 metros. Bom para estreantes, mas sem margem para erro na volta rápida.',
  length: 550,
  turns: 13,
  difficulty: 'facil',
  longestStraight: 50,
  elevation: 0,
  width: 4.5,
  surface: 'indoor',
  direction: 'horario',
}

export const TRACKS = [MONACO, EMBARK]
