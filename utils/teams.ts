import type { Player, Team } from '@/types/types';
import { Rate } from '@/utils/rate';
import { Role } from '@/utils/role';

function generateTeams(players: Player[], teamCount: number): Team[] {
  const rateOrder = Rate.all().map((rate) => rate.code);
  const roleOrder = Role.all().map((role) => role.code);
  const rateRank: Record<string, number> = Object.fromEntries(
    Rate.all().map((rate) => [rate.code, rate.value]),
  );

  // Fisher–Yates shuffle
  function shuffle<T>(array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // Build grouped object: rate → role → []
  const grouped: Record<string, Record<string, Player[]>> = rateOrder.reduce(
    (acc, rate) => {
      acc[rate] = roleOrder.reduce(
        (rAcc, role) => {
          rAcc[role] = [];
          return rAcc;
        },
        {} as Record<string, Player[]>,
      );
      return acc;
    },
    {} as Record<string, Record<string, Player[]>>,
  );

  // Group players
  players.forEach((player) => {
    const roleCode = player.role.code;
    const role = roleOrder.includes(roleCode) ? roleCode : Role.AN.code;
    const ratingCode = player.rating.code;
    grouped[ratingCode][role].push(player);
  });

  // Goalkeeper rule
  let allGoalkeepers: (Player & { rateValue: number })[] = [];
  rateOrder.forEach((rate) => {
    allGoalkeepers = allGoalkeepers.concat(
      grouped[rate][Role.GK.code].map((gk) => ({ ...gk, rateValue: rateRank[gk.rating.code] })),
    );
  });
  if (allGoalkeepers.length > teamCount) {
    allGoalkeepers.sort((a, b) => a.rateValue - b.rateValue);
    const excess = allGoalkeepers.slice(0, allGoalkeepers.length - teamCount);
    excess.forEach((gk) => {
      const idx = grouped[gk.rating.code][Role.GK.code].findIndex((p) => p.id === gk.id);
      if (idx !== -1) grouped[gk.rating.code][Role.GK.code].splice(idx, 1);
      grouped[gk.rating.code][Role.AN.code].push(gk);
    });
  }

  // Move single-player role groups into "any"
  rateOrder.forEach((rate) => {
    roleOrder.forEach((role) => {
      if (role !== Role.AN.code && grouped[rate][role].length === 1) {
        const lone = grouped[rate][role][0];
        grouped[rate][role] = [];
        grouped[rate][Role.AN.code].push(lone);
      }
    });
  });

  // Shuffle all subgroups
  rateOrder.forEach((rate) => roleOrder.forEach((role) => shuffle(grouped[rate][role])));

  // Flatten players into one ordered list
  const orderedPlayers = rateOrder.flatMap((rate) =>
    roleOrder.flatMap((role) => grouped[rate][role]),
  );

  // Teams
  const teams: Player[][] = Array.from({ length: teamCount }, () => []);

  // Helpers
  const getTeamScore = (team: Player[]) =>
    team.reduce((sum, p) => sum + rateRank[p.rating.code], 0);
  const countByRate = (team: Player[], rate: string) =>
    team.filter((p) => p.rating.code === rate).length;
  const getTeamAverage = (team: Player[]) =>
    team.length ? (getTeamScore(team) / team.length).toFixed(2) : '0.00';

  // === SMART DISTRIBUTION ===
  orderedPlayers.forEach((player, index) => {
    const minSize = Math.min(...teams.map((t) => t.length));
    const smallestTeams = teams
      .map((t, i) => ({ i, size: t.length }))
      .filter((t) => t.size === minSize)
      .map((t) => t.i);

    let chosenTeamIndex;

    if (smallestTeams.length === 1) {
      chosenTeamIndex = smallestTeams[0];
    } else {
      // Determine lowest-score team(s)
      const teamScores = teams.map((t, i) => ({ i, score: getTeamScore(t) }));
      const minScore = Math.min(...teamScores.map((t) => t.score));
      const lowestTeams = teamScores.filter((t) => t.score === minScore).map((t) => t.i);

      let lowestTeamIndex;
      if (lowestTeams.length === 1) {
        lowestTeamIndex = lowestTeams[0];
      } else {
        // 🧠 Tiebreaker: fewer S, then A, then B, etc.
        const rateCounts = lowestTeams.map((i) => ({
          i,
          counts: rateOrder.map((r) => countByRate(teams[i], r)),
        }));
        rateCounts.sort((a, b) => {
          for (let j = 0; j < rateOrder.length; j++) {
            if (a.counts[j] !== b.counts[j]) return a.counts[j] - b.counts[j];
          }
          return 0;
        });
        const top = rateCounts.filter(
          (rc) => JSON.stringify(rc.counts) === JSON.stringify(rateCounts[0].counts),
        );
        lowestTeamIndex =
          top.length > 1 ? top[Math.floor(Math.random() * top.length)].i : rateCounts[0].i;
      }

      // Check duplicate rate/role rule
      const lowestTeam = teams[lowestTeamIndex];
      const lastInLowest = lowestTeam[lowestTeam.length - 1];
      if (
        lastInLowest &&
        lastInLowest.rating.code === player.rating.code &&
        lastInLowest.role.code === player.role.code &&
        !(player.role.code === Role.AN.code && lastInLowest.role.code === Role.AN.code)
      ) {
        let found = false;
        for (let i = 0; i < teams.length; i++) {
          const lastPlayer = teams[i][teams[i].length - 1];
          if (
            !lastPlayer ||
            lastPlayer.rating.code !== player.rating.code ||
            lastPlayer.role.code !== player.role.code
          ) {
            chosenTeamIndex = i;
            found = true;
            break;
          }
        }
        if (!found) chosenTeamIndex = lowestTeamIndex;
      } else {
        chosenTeamIndex = lowestTeamIndex;
      }
    }

    // Lookahead rule for rate change — uses same tiebreaker
    const nextPlayer = orderedPlayers[index + 1];
    if (nextPlayer && nextPlayer.rating.code !== player.rating.code) {
      const teamScores = teams.map((t, i) => ({ i, score: getTeamScore(t) }));
      const minScore = Math.min(...teamScores.map((t) => t.score));
      const lowestTeams = teamScores.filter((t) => t.score === minScore).map((t) => t.i);

      if (lowestTeams.length === 1) {
        chosenTeamIndex = lowestTeams[0];
      } else {
        const rateCounts = lowestTeams.map((i) => ({
          i,
          counts: rateOrder.map((r) => countByRate(teams[i], r)),
        }));
        rateCounts.sort((a, b) => {
          for (let j = 0; j < rateOrder.length; j++) {
            if (a.counts[j] !== b.counts[j]) return a.counts[j] - b.counts[j];
          }
          return 0;
        });
        const top = rateCounts.filter(
          (rc) => JSON.stringify(rc.counts) === JSON.stringify(rateCounts[0].counts),
        );
        chosenTeamIndex =
          top.length > 1 ? top[Math.floor(Math.random() * top.length)].i : rateCounts[0].i;
      }
    }

    // 🧩 Assign player
    if (typeof chosenTeamIndex === 'number') {
      teams[chosenTeamIndex].push(player);
      const postScore = getTeamScore(teams[chosenTeamIndex]);
      const teamSize = teams[chosenTeamIndex].length;

      // 🪵 Debug log
      console.log(
        `Assigned ${player.name} (${player.rating.code}, ${player.role.code}) → Team ${
          chosenTeamIndex + 1
        } [New Score: ${postScore}, Size: ${teamSize}]`,
      );
    } else {
      // Fallback - assign to first team if chosenTeamIndex is undefined
      teams[0].push(player);
      console.log(
        `Assigned ${player.name} (${player.rating.code}, ${player.role.code}) → Team 1 (fallback)`,
      );
    }
  });

  // Output
  console.log('\n=== TEAM ASSIGNMENT RESULTS ===');
  teams.forEach((team, i) => {
    const total = getTeamScore(team);
    console.log(`\nTeam ${i + 1} — Total Score: ${total}`);
    team.forEach((p) => console.log(`- ${p.name} (${p.rating.code}, ${p.role.code})`));
  });

  return teams.map((players, index) => ({
    id: `team-${index + 1}`,
    name: `Team ${index + 1}`,
    players,
  }));
}

export { generateTeams };
