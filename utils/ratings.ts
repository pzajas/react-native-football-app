import type { Player } from '@/types/types';

export const RATINGS: Player['rating'][] = ['S', 'A', 'B', 'C', 'D'];
export const RATE_RANK: Record<Player['rating'], number> = { S: 5, A: 4, B: 3, C: 2, D: 1 };
