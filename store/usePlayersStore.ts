import { Player, players as seedPlayers } from '@/api/data';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Team = { id: string; name: string; players: Player[] };

const RATINGS: Player['rating'][] = ['S', 'A', 'B', 'C'];

const TEAM_NAMES: string[] = [
  'Nutmegged Ninjas',
  'Crossbar Crew',
  'Volley Vipers',
  'Slide Tackle Squad',
  'Offside Oracles',
  'Corner Kings',
  'Header Heroes',
  'Wing Wizards',
  'Pitch Pirates',
  'Counter Attack',
  'Through-Ball Tribe',
  'Clean Sheet Co.',
  'Tiki-Taka Titans',
  'Pressing Penguins',
  'Banana Bandits',
  'Red Card Rascals',
  'Nutmeg Nation',
  'Boots & Glory',
  'Shinpad Syndicate',
  'Grass Stains Utd',
  'Meg Merchants',
  'Last-Minute Lads',
  'Extra Time Emps',
  'Golden Goal Gang',
  'Panenka Pals',
  'Rabona Rovers',
  'Step-over Society',
  'Cruyff Collective',
  'Slide Whistle FC',
  'Bus Parkers FC',
  'High Pressers',
  'False Nine Fam',
  'Sweeper Keepers',
  'Long Ball Llamas',
  'Nutmeg Narwhals',
  'Offside Otters',
  'Corner Connoisseurs',
  'VAR Victims',
  'Honey Badgers',
  'Upper 90 Union',
  'Sunday League',
  'Cross & Nosh',
  'Two-Foot Flamingos',
  'Meg & Cheese',
  'Toe Poke Troupe',
  'Backheel Band',
  'Bar & In Battalion',
  'Woodwork Wanderers',
  'Dribble Dwarves',
  'Gaffer’s Favs',
  'Bottle Warriors',
  'Bib Brigade',
  'Cone Collectors',
  'Warm-up Warlords',
  'Puddle Passers',
  'Mud Bath Mavs',
  'Touchline Bards',
  'Stoppage Scholars',
  'Whistle Whisperers',
  'Tackle Squirrels',
  'Half-Volley Hogs',
  'Pitchside Poets',
  'Nutmeg Noodles',
  'Hat Trick Fund',
  'Throw-In Thinkers',
  'Meg Machine',
  'Tactical Tacos',
  'Stepover Subs',
  'Wingback Wombats',
  'Through-Ball Turtles',
  'Box-to-Box Badgers',
  'Bench Warmers',
  'Sub Station',
  'Captain’s Band',
  'Clean Sheet Circus',
  'Pressed Ham Utd',
  'Cross-Stitchers',
  'Shin-Kick Shoguns',
  'Cleat Beat',
  'Umbrella Ultras',
  'Meg City Rollers',
  'Slide & Seek',
  'Goal Mouth Gophers',
  'Parking Lot Pelés',
  'Nutmeg Notary',
  'Header Hamsters',
  'Corner Pocket FC',
  'Pitch Perfect',
  'Offside Optimists',
  'Tactical Teapots',
  'Bar Down Bards',
  'Meg-a-Tron',
  'Dynamo Dinks',
  'Lob & Order',
  'Chip Shot Chaps',
  'Through-Legs Lg',
  'Footwork Faction',
  'Scrimmage Grems',
  'Banter & Boots',
  'Set Piece Mages',
  'Nutmeg Navigators',
  'Midfield Maestros',
  'Counter Press Koalas',
  'Grassroots Geni',
  'Volley Llamas',
  'Shinpad Sharks',
  'Stepover Seals',
  'Elasticos & Co.',
  'Outside-Boot Co.',
];

function generateBalancedTeamsFrom(players: Player[], numTeams: number): Team[] {
  const byRating: Record<Player['rating'], Player[]> = {
    S: [],
    A: [],
    B: [],
    C: [],
  };
  players.forEach((p) => byRating[p.rating].push(p));

  // Shuffle within each rating tier
  const shuffle = <T>(arr: T[]) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  RATINGS.forEach((r) => (byRating[r] = shuffle(byRating[r])));

  const pickTeamNames = (count: number): string[] => {
    const MAX = 20;
    const pool = shuffle(TEAM_NAMES).map((n) => (n.length > MAX ? n.slice(0, MAX - 1) + '…' : n));
    const names = pool.slice(0, Math.min(count, pool.length));
    while (names.length < count) {
      const next = `Team ${names.length + 1}`;
      names.push(next);
    }
    return names;
  };

  const names = pickTeamNames(numTeams);
  const teams: Team[] = Array.from({ length: numTeams }, (_, i) => ({
    id: `t${i + 1}`,
    name: names[i],
    players: [],
  }));

  const pickLeastFilledTeamIndex = () => {
    let minIndex = 0;
    let minCount = teams[0].players.length;
    for (let i = 1; i < teams.length; i++) {
      const count = teams[i].players.length;
      if (count < minCount) {
        minCount = count;
        minIndex = i;
      }
    }
    return minIndex;
  };

  // Distribute by tiers while always placing into the currently least-filled team
  RATINGS.forEach((r) => {
    for (const p of byRating[r]) {
      const idx = pickLeastFilledTeamIndex();
      teams[idx].players.push(p);
    }
  });

  return teams;
}

interface PlayersState {
  players: Player[];
  addPlayer: (player: Omit<Player, 'id'>) => void;
  removePlayer: (id: string) => void;
  toggleActive: (id: string) => void;
  resetToSeed: () => void;
  generatedTeams: Team[];
  numTeams: number;
  setNumTeams: (n: number) => void;
  lastAssignment: Record<string, string> | null;
  movePlayerToTeam: (playerId: string, targetTeamId: string) => void;
  randomizeTeams: (numTeams?: number) => void;
}

export const usePlayersStore = create<PlayersState>()(
  persist(
    (set, get) => ({
      players: seedPlayers,
      addPlayer: (player) =>
        set((state) => {
          const nextId = `p${Math.max(0, ...state.players.map((p) => parseInt(p.id.replace('p', '') || '0'))) + 1}`;
          const next: Player = { id: nextId, ...player } as Player;
          return { players: [...state.players, next] } as PlayersState;
        }),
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
      randomizeTeams: (argNumTeams) => {
        const n = argNumTeams ?? get().numTeams;
        const active = get().players.filter((p) => p.active);
        const maxAttempts = 10;
        const maxSameRatio = 0.8; // require at least 20% players to change teams vs last assignment
        let attempt = 0;
        let teams: Team[] = [];
        let assignment: Record<string, string> = {};
        while (attempt < maxAttempts) {
          teams = generateBalancedTeamsFrom(active, Math.max(2, n));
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
      version: 5,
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
        if (version < 5) {
          return { ...persisted };
        }
        return persisted;
      },
    },
  ),
);
