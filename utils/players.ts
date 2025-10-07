import type { Player } from '@/types/types';

export const nextPlayerId = (players: Player[]) =>
  `p${Math.max(0, ...players.map((p) => parseInt(p.id.replace('p', '') || '0'))) + 1}`;
