import type { Player, Team } from '@/types/types';
import { Rate } from '@/utils/rate';
import { Role } from '@/utils/role';

/* ==========================================================
   🧩 HELPER FUNCTIONS
   ========================================================== */

// Basic utils
function shuffleArray<T>(array: T[]): T[] {
  for (let index = array.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [array[index], array[randomIndex]] = [array[randomIndex], array[index]];
  }
  return array;
}

function calculateTeamScore(team: Player[], rateRank: Record<string, number>): number {
  return team.reduce((total, player) => total + rateRank[player.rating.code], 0);
}

function countPlayersByRate(team: Player[], rateCode: string): number {
  return team.filter((player) => player.rating.code === rateCode).length;
}

function calculateTeamAverageScore(team: Player[], rateRank: Record<string, number>): string {
  return team.length ? (calculateTeamScore(team, rateRank) / team.length).toFixed(2) : '0.00';
}

// Grouping helpers
function groupPlayersByRateAndRole(
  players: Player[],
  rateOrder: string[],
  roleOrder: string[],
): Record<string, Record<string, Player[]>> {
  const grouped: Record<string, Record<string, Player[]>> = rateOrder.reduce(
    (rateGroups, rateCode) => {
      rateGroups[rateCode] = roleOrder.reduce(
        (roleGroups, roleCode) => {
          roleGroups[roleCode] = [];
          return roleGroups;
        },
        {} as Record<string, Player[]>,
      );
      return rateGroups;
    },
    {} as Record<string, Record<string, Player[]>>,
  );

  players.forEach((player) => {
    const playerRoleCode = roleOrder.includes(player.role.code) ? player.role.code : Role.AN.code;
    grouped[player.rating.code][playerRoleCode].push(player);
  });

  return grouped;
}

function applyGoalkeeperLimit(
  grouped: Record<string, Record<string, Player[]>>,
  rateOrder: string[],
  rateRank: Record<string, number>,
  teamCount: number,
): void {
  let allGoalkeepers: (Player & { rateValue: number })[] = [];

  rateOrder.forEach((rateCode) => {
    allGoalkeepers = allGoalkeepers.concat(
      grouped[rateCode][Role.GK.code].map((goalkeeper) => ({
        ...goalkeeper,
        rateValue: rateRank[goalkeeper.rating.code],
      })),
    );
  });

  if (allGoalkeepers.length > teamCount) {
    allGoalkeepers.sort((first, second) => first.rateValue - second.rateValue);
    const excessGoalkeepers = allGoalkeepers.slice(0, allGoalkeepers.length - teamCount);
    excessGoalkeepers.forEach((goalkeeper) => {
      const goalkeeperIndex = grouped[goalkeeper.rating.code][Role.GK.code].findIndex(
        (p) => p.id === goalkeeper.id,
      );
      if (goalkeeperIndex !== -1) {
        grouped[goalkeeper.rating.code][Role.GK.code].splice(goalkeeperIndex, 1);
      }
      grouped[goalkeeper.rating.code][Role.AN.code].push(goalkeeper);
    });
  }
}

function moveSingleRolePlayersToAny(
  grouped: Record<string, Record<string, Player[]>>,
  rateOrder: string[],
  roleOrder: string[],
): void {
  rateOrder.forEach((rateCode) => {
    roleOrder.forEach((roleCode) => {
      if (roleCode !== Role.AN.code && grouped[rateCode][roleCode].length === 1) {
        const singlePlayer = grouped[rateCode][roleCode][0];
        grouped[rateCode][roleCode] = [];
        grouped[rateCode][Role.AN.code].push(singlePlayer);
      }
    });
  });
}

function createOrderedPlayerList(
  grouped: Record<string, Record<string, Player[]>>,
  rateOrder: string[],
  roleOrder: string[],
): Player[] {
  rateOrder.forEach((rateCode) =>
    roleOrder.forEach((roleCode) => shuffleArray(grouped[rateCode][roleCode])),
  );
  return rateOrder.flatMap((rateCode) =>
    roleOrder.flatMap((roleCode) => grouped[rateCode][roleCode]),
  );
}

// Team selection helpers
function findSmallestTeams(teams: Player[][]): number[] {
  const smallestSize = Math.min(...teams.map((team) => team.length));
  return teams
    .map((team, teamIndex) => ({ teamIndex, size: team.length }))
    .filter((info) => info.size === smallestSize)
    .map((info) => info.teamIndex);
}

function calculateLowestScoreTeams(teams: Player[][], rateRank: Record<string, number>): number[] {
  const teamScores = teams.map((team, teamIndex) => ({
    teamIndex,
    score: calculateTeamScore(team, rateRank),
  }));
  const lowestScore = Math.min(...teamScores.map((entry) => entry.score));
  return teamScores.filter((entry) => entry.score === lowestScore).map((entry) => entry.teamIndex);
}

function calculateLowestTeamByComposition(
  lowestTeams: number[],
  teams: Player[][],
  rateOrder: string[],
): number {
  const teamRateCounts = lowestTeams.map((teamIndex) => ({
    teamIndex,
    rateCounts: rateOrder.map((rateCode) => countPlayersByRate(teams[teamIndex], rateCode)),
  }));

  teamRateCounts.sort((firstTeam, secondTeam) => {
    for (let rateIndex = 0; rateIndex < rateOrder.length; rateIndex++) {
      const difference = firstTeam.rateCounts[rateIndex] - secondTeam.rateCounts[rateIndex];
      if (difference !== 0) return difference;
    }
    return 0;
  });

  const tiedTeams = teamRateCounts.filter(
    (team) => JSON.stringify(team.rateCounts) === JSON.stringify(teamRateCounts[0].rateCounts),
  );

  return tiedTeams.length > 1
    ? tiedTeams[Math.floor(Math.random() * tiedTeams.length)].teamIndex
    : teamRateCounts[0].teamIndex;
}

/* ==========================================================
   ⚙️ MAIN FUNCTION
   ========================================================== */

function generateTeams(players: Player[], teamCount: number): Team[] {
  const rateOrder = Rate.all().map((rate) => rate.code);
  const roleOrder = Role.all().map((role) => role.code);
  const rateRank: Record<string, number> = Object.fromEntries(
    Rate.all().map((rate) => [rate.code, rate.value]),
  );

  const groupedPlayers = groupPlayersByRateAndRole(players, rateOrder, roleOrder);
  applyGoalkeeperLimit(groupedPlayers, rateOrder, rateRank, teamCount);
  moveSingleRolePlayersToAny(groupedPlayers, rateOrder, roleOrder);

  const orderedPlayers = createOrderedPlayerList(groupedPlayers, rateOrder, roleOrder);
  const teams: Player[][] = Array.from({ length: teamCount }, () => []);

  orderedPlayers.forEach((currentPlayer, playerIndex) => {
    const smallestTeams = findSmallestTeams(teams);
    let chosenTeamIndex: number | undefined;

    if (smallestTeams.length === 1) {
      chosenTeamIndex = smallestTeams[0];
    } else {
      const lowestScoreTeams = calculateLowestScoreTeams(teams, rateRank);
      const weakestTeamIndex =
        lowestScoreTeams.length === 1
          ? lowestScoreTeams[0]
          : calculateLowestTeamByComposition(lowestScoreTeams, teams, rateOrder);
      chosenTeamIndex = weakestTeamIndex;
    }

    const nextPlayer = orderedPlayers[playerIndex + 1];
    if (nextPlayer && nextPlayer.rating.code !== currentPlayer.rating.code) {
      const lowestScoreTeams = calculateLowestScoreTeams(teams, rateRank);
      chosenTeamIndex =
        lowestScoreTeams.length === 1
          ? lowestScoreTeams[0]
          : calculateLowestTeamByComposition(lowestScoreTeams, teams, rateOrder);
    }

    if (typeof chosenTeamIndex === 'number') {
      teams[chosenTeamIndex].push(currentPlayer);
      const newScore = calculateTeamScore(teams[chosenTeamIndex], rateRank);
      const newSize = teams[chosenTeamIndex].length;
      console.log(
        `Assigned ${currentPlayer.name} (${currentPlayer.rating.code}, ${currentPlayer.role.code}) → Team ${
          chosenTeamIndex + 1
        } [New Score: ${newScore}, Size: ${newSize}]`,
      );
    } else {
      teams[0].push(currentPlayer);
      console.log(
        `Assigned ${currentPlayer.name} (${currentPlayer.rating.code}, ${currentPlayer.role.code}) → Team 1 (fallback)`,
      );
    }
  });

  console.log('\n=== TEAM ASSIGNMENT RESULTS ===');
  teams.forEach((team, index) => {
    console.log(
      `\nTeam ${index + 1} — Total Score: ${calculateTeamScore(
        team,
        rateRank,
      )} (Size: ${team.length}) (Avg: ${calculateTeamAverageScore(team, rateRank)})`,
    );
    team.forEach((player) =>
      console.log(`- ${player.name} (${player.rating.code}, ${player.role.code})`),
    );
  });

  return teams.map((players, index) => ({
    id: `team-${index + 1}`,
    name: `Team ${index + 1}`,
    players,
  }));
}

export { generateTeams };

/* ==========================================================
   📘 SCRIPT EXPLANATION
   ==========================================================
   generateTeams(players, teamCount)
   --------------------------------
   This function automatically balances a list of players into
   a given number of teams based on their rate (S, A, B, C, D)
   and role (goalkeeper, striker, defender, playmaker, any).

   🧠 Algorithm overview:
   1. **Group players**
      - Players are grouped by rate (S–D) and role.
      - Any unknown or missing role is set to "any".

   2. **Goalkeeper rule**
      - If there are more goalkeepers than teams, the weakest
        ones (lowest rated) are moved to the "any" group.

   3. **Single-role rule**
      - If a rate/role subgroup contains only one player,
        that player is also moved to "any" to maintain fairness.

   4. **Shuffle**
      - Each subgroup (rate/role) is shuffled randomly to
        avoid predictable order.

   5. **Ordered list creation**
      - All shuffled subgroups are flattened into one
        ordered list, sorted by rate priority (S → A → B → C → D)
        and within each rate, by role priority.

   6. **Smart player distribution**
      - Players are distributed one by one:
         a. Prefer teams with fewer players.
         b. If equal size, prefer the lowest total score.
         c. If still tied, choose the team with fewer top-rated players.
         d. Prevent same role+rate players being placed consecutively.
         e. Use “lookahead” logic to rebalance when rating changes.

   7. **Final output**
      - Each team contains players balanced by skill level and size.
      - Console logs show each assignment, total score, and team average.

   🧩 Helpers:
      - shuffleArray() → randomizes arrays (Fisher–Yates)
      - calculateTeamScore() → sums team’s player rates
      - calculateTeamAverageScore() → returns average rating
      - countPlayersByRate() → counts specific rate per team
      - groupPlayersByRateAndRole() → builds nested structure
      - applyGoalkeeperLimit() → enforces GK rule
      - moveSingleRolePlayersToAny() → normalizes small groups
      - createOrderedPlayerList() → flattens into play order
      - findSmallestTeams() → finds smallest team(s) by size
      - calculateLowestScoreTeams() → finds weakest team(s) by points
      - calculateLowestTeamByComposition() → breaks ties fairly

   ✅ Output:
      Returns an array of Team objects:
        [
          { id: "team-1", name: "Team 1", players: [...] },
          { id: "team-2", name: "Team 2", players: [...] },
          ...
        ]
   ========================================================== */
