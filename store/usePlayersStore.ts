import { players as seedPlayers } from '@/api/data';
import type { Player, Team } from '@/types/types';
import { nextPlayerId } from '@/utils/players';
import { generateTeamsBalanced } from '@/utils/teams';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// const RATINGS: Player['rating'][] = ['S', 'A', 'B', 'C', 'D'];

// Cycle through all roles: A -> GK -> ST -> DF -> PM -> A
const ROLE_CYCLE: Player['role'][] = ['A', 'GK', 'ST', 'DF', 'PM'];
const toggleRoleValue = (role: Player['role']): Player['role'] => {
  const idx = ROLE_CYCLE.indexOf(role);
  return ROLE_CYCLE[(idx + 1) % ROLE_CYCLE.length] ?? 'A';
};

interface PlayersState {
  players: Player[];
  addPlayer: (player: Omit<Player, 'id'>) => void;
  updatePlayer: (id: string, changes: Partial<Omit<Player, 'id'>>) => void;
  removePlayer: (id: string) => void;
  toggleActive: (id: string) => void;
  resetToSeed: () => void;
  generatedTeams: Team[];
  numTeams: number;
  setNumTeams: (n: number) => void;
  lastAssignment: Record<string, string> | null;
  movePlayerToTeam: (playerId: string, targetTeamId: string) => void;
  toggleRole: (playerId: string) => void;
  randomizeTeams: (numTeams?: number) => void;
}

export const usePlayersStore = create<PlayersState>()(
  persist(
    (set, get) => ({
      players: seedPlayers,
      addPlayer: (player) =>
        set((state) => {
          const nextId = nextPlayerId(state.players);
          const next: Player = { id: nextId, ...player } as Player;
          return { players: [...state.players, next] } as PlayersState;
        }),
      updatePlayer: (id, changes) =>
        set((state) => ({
          players: state.players.map((p) => (p.id === id ? { ...p, ...changes } : p)),
        })),
      removePlayer: (id) => set((state) => ({ players: state.players.filter((p) => p.id !== id) })),
      toggleActive: (id) =>
        set((state) => ({
          players: state.players.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
        })),
      resetToSeed: () => set({ players: seedPlayers }),
      generatedTeams: [],
      numTeams: 2,
      setNumTeams: (n) => set({ numTeams: Math.max(2, Math.min(10, Math.floor(n))) }),
      lastAssignment: null,
      movePlayerToTeam: (playerId, targetTeamId) =>
        set((state) => {
          const teams = state.generatedTeams.map((t) => ({
            ...t,
            players: t.players.filter((p) => p.id !== playerId),
          }));
          const target = teams.find((t) => t.id === targetTeamId);
          const player = state.players.find((p) => p.id === playerId);
          if (target && player) {
            target.players.push(player);
          }
          return { generatedTeams: teams } as PlayersState;
        }),
      toggleRole: (playerId) =>
        set((state) => ({
          players: state.players.map((p) =>
            p.id === playerId ? { ...p, role: toggleRoleValue(p.role) } : p,
          ),
        })),
      randomizeTeams: (argNumTeams) => {
        const n = argNumTeams ?? get().numTeams;
        const active = get().players.filter((p) => p.active);
        const maxAttempts = 10;
        const maxSameRatio = 0.8; // require at least 20% players to change teams vs last assignment
        let attempt = 0;
        let teams: Team[] = [];
        let assignment: Record<string, string> = {};
        while (attempt < maxAttempts) {
          teams = generateTeamsBalanced(active, Math.max(2, n));
          assignment = {};
          for (const t of teams) {
            for (const p of t.players) assignment[p.id] = t.id;
          }
          const last = get().lastAssignment;
          if (!last || active.length <= 1) break;
          const same = active.reduce(
            (acc, p) => (last[p.id] && last[p.id] === assignment[p.id] ? acc + 1 : acc),
            0,
          );
          const ratio = same / active.length;
          if (ratio <= maxSameRatio) break;
          attempt++;
        }
        set({ generatedTeams: teams, lastAssignment: assignment });
      },
    }),
    {
      name: 'players-store',
      storage: createJSONStorage(() => AsyncStorage),
      version: 8,
      migrate: async (persisted: any, version) => {
        if (!persisted) return persisted;
        if (version < 2) {
          persisted = { ...persisted, generatedTeams: [] };
        }
        if (version < 3) {
          persisted = { ...persisted, numTeams: 2 };
        }
        if (version < 4) {
          persisted = { ...persisted, lastAssignment: null };
        }
        if (version < 7) {
          const toCode = (r: any) => {
            switch (r) {
              case 'GK':
              case 'ST':
              case 'DF':
              case 'PM':
              case 'A':
                return r;
              case 'striker':
                return 'ST';
              case 'defender':
                return 'DF';
              case 'playmaker':
                return 'PM';
              case 'goalkeeper':
                return 'GK';
              case 'any':
              default:
                return 'A';
            }
          };
          const players = Array.isArray(persisted.players)
            ? persisted.players.map((p: any) => ({ ...p, role: toCode(p?.role) }))
            : undefined;
          return { ...persisted, players };
        }
        return persisted;
      },
    },
  ),
);
