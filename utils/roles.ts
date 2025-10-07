import type { PlayerRole } from '@/types/types';

export const ROLE_CYCLE: PlayerRole[] = ['A', 'GK', 'ST', 'DF', 'PM'];

export const toggleRoleForward = (role: PlayerRole): PlayerRole => {
  const idx = ROLE_CYCLE.indexOf(role);
  return ROLE_CYCLE[(idx + 1) % ROLE_CYCLE.length] ?? 'A';
};

export const normalizeRole = (raw: any): PlayerRole => {
  switch (raw) {
    case 'GK':
    case 'ST':
    case 'DF':
    case 'PM':
    case 'A':
      return raw;
    case 'goalkeeper':
      return 'GK';
    case 'striker':
      return 'ST';
    case 'defender':
      return 'DF';
    case 'playmaker':
      return 'PM';
    default:
      return 'A';
  }
};

export const displayRole = (role: PlayerRole) => role;
