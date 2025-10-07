import type { Player, Team } from '@/types/types';
import { shuffle } from './array';
import { RATE_RANK, RATINGS } from './ratings';
import { pickTeamNames } from './teamNames';

export const computeTeamScore = (team: Team) =>
  team.players.reduce((sum, p) => sum + RATE_RANK[p.rating], 0);

export const generateTeamsBalanced = (players: Player[], numTeams: number): Team[] => {
  const roleOrder: Player['role'][] = ['GK', 'ST', 'DF', 'PM', 'A'];
  const rateOrder = RATINGS;

  const names = pickTeamNames(numTeams);
  const teams: Team[] = Array.from({ length: numTeams }, (_, i) => ({
    id: `t${i + 1}`,
    name: names[i],
    players: [],
  }));

  const grouped: Record<Player['rating'], Record<Player['role'], Player[]>> = Object.fromEntries(
    rateOrder.map((rate) => [rate, Object.fromEntries(roleOrder.map((r) => [r, [] as Player[]]))]),
  ) as any;

  players.forEach((player) => {
    const role: Player['role'] = (roleOrder as string[]).includes(player.role) ? player.role : 'A';
    grouped[player.rating][role].push(player);
  });

  let allGoalkeepers: (Player & { rateValue: number })[] = [];
  rateOrder.forEach((rate) => {
    grouped[rate]['GK'].forEach((gk: Player) => {
      allGoalkeepers.push({ ...gk, rateValue: RATE_RANK[gk.rating] });
    });
  });

  if (allGoalkeepers.length > numTeams) {
    allGoalkeepers.sort((a, b) => a.rateValue - b.rateValue);
    const excess = allGoalkeepers.slice(0, allGoalkeepers.length - numTeams);
    excess.forEach((gk) => {
      const rate = gk.rating;
      const idx = grouped[rate]['GK'].findIndex((p: Player) => p.id === gk.id);
      if (idx !== -1) grouped[rate]['GK'].splice(idx, 1);
      grouped[rate]['A'].push(gk);
    });
  }

  rateOrder.forEach((rate) => {
    roleOrder.forEach((role) => {
      grouped[rate][role] = shuffle(grouped[rate][role]);
    });
  });

  const orderedPlayers: Player[] = [];
  rateOrder.forEach((rate) => {
    roleOrder.forEach((role) => {
      orderedPlayers.push(...grouped[rate][role]);
    });
  });

  orderedPlayers.forEach((player) => {
    const sizes = teams.map((t) => t.players.length);
    const minSize = Math.min(...sizes);
    const smallestTeamIndexes = teams
      .map((t, i) => ({ i, size: t.players.length }))
      .filter((t) => t.size === minSize)
      .map((t) => t.i);
    let chosenIndex = smallestTeamIndexes[0];
    if (smallestTeamIndexes.length > 1) {
      const scored = smallestTeamIndexes
        .map((i) => ({ i, score: computeTeamScore(teams[i]) }))
        .sort((a, b) => a.score - b.score);
      chosenIndex = scored[0].i;
    }
    teams[chosenIndex].players.push(player);
  });

  return teams;
};
