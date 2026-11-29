import type { BaseItem, CollectionKey } from '#shared/utils/collections'

/**
 * Conteúdo inicial, usado apenas enquanto o cadastro ainda não existe no Blob.
 * Na primeira gravação pelo painel ele passa a fazer parte do JSON normalmente
 * (e pode ser editado ou excluído como qualquer item).
 */
const SEED_DATE = '2026-11-29T00:00:00.000Z'

export const SEED: Partial<Record<CollectionKey, BaseItem[]>> = {
  tracks: [
    {
      id: 'monaco-kart-indoor',
      createdAt: SEED_DATE,
      updatedAt: SEED_DATE,
      name: 'Mônaco Kart Indoor',
      location: 'Kart Indoor',
      layout: '/tracks/monaco-kart-indoor.png',
      logo: '/tracks/monaco-kart-indoor-logo.png',
      description: 'Primeira pista do campeonato: traçado técnico indoor com 22 curvas em 1.100 metros.',
      length: 1100,
      turns: 22,
      difficulty: 'dificil',
      surface: 'indoor',
      longestStraight: null,
      elevation: null,
      width: null,
      direction: null,
      recordTime: null,
      recordPilotId: null,
      recordDate: null,
    },
  ],
}
