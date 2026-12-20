/**
 * Apply / revert goal & assist counters on linked User profiles.
 */
export const applyGoalAssistToUsers = async (tx, { playerId, assistPlayerId, direction }) => {
  const playerIds = [...new Set([playerId, assistPlayerId].filter(Boolean))];
  if (playerIds.length === 0) return;

  const players = await tx.player.findMany({
    where: { id: { in: playerIds }, userId: { not: null } },
    select: { id: true, userId: true },
  });

  const userIdOf = (id) =>
    id ? players.find((p) => p.id === id)?.userId ?? null : null;

  const scorerUserId = userIdOf(playerId);
  const assistUserId = userIdOf(assistPlayerId);

  if (direction === "decrement") {
    // The `gt: 0` filter keeps counters non-negative without a read-back roundtrip.
    if (scorerUserId) {
      await tx.user.updateMany({
        where: { id: scorerUserId, goals: { gt: 0 } },
        data: { goals: { decrement: 1 } },
      });
    }
    if (assistUserId) {
      await tx.user.updateMany({
        where: { id: assistUserId, assists: { gt: 0 } },
        data: { assists: { decrement: 1 } },
      });
    }
    return;
  }

  if (scorerUserId) {
    await tx.user.updateMany({
      where: { id: scorerUserId },
      data: { goals: { increment: 1 } },
    });
  }
  if (assistUserId) {
    await tx.user.updateMany({
      where: { id: assistUserId },
      data: { assists: { increment: 1 } },
    });
  }
};

/**
 * Once per finished match: increment gamesPlayed for roster users on both teams.
 */
export const applyGamesPlayedForMatch = async (tx, match) => {
  if (match.statsApplied) return;

  const players = await tx.player.findMany({
    where: {
      teamId: { in: [match.homeTeamId, match.awayTeamId] },
      userId: { not: null },
    },
    select: { userId: true },
  });

  const userIds = [...new Set(players.map((p) => p.userId).filter(Boolean))];

  if (userIds.length > 0) {
    await tx.user.updateMany({
      where: { id: { in: userIds } },
      data: { gamesPlayed: { increment: 1 } },
    });
  }

  await tx.match.update({
    where: { id: match.id },
    data: { statsApplied: true },
  });
};

/** Takes a whole league's goals & assists back off the linked user profiles. */
export const revertLeagueUserGoalStats = async (tx, leagueId) => {
  const where = { type: "GOAL", match: { leagueId } };
  const [scorers, assisters] = await Promise.all([
    tx.matchEvent.groupBy({
      by: ["playerId"],
      where: { ...where, playerId: { not: null } },
      _count: { _all: true },
    }),
    tx.matchEvent.groupBy({
      by: ["assistPlayerId"],
      where: { ...where, assistPlayerId: { not: null } },
      _count: { _all: true },
    }),
  ]);

  const countByPlayer = new Map();
  const add = (playerId, key, count) => {
    const row = countByPlayer.get(playerId) ?? { goals: 0, assists: 0 };
    row[key] += count;
    countByPlayer.set(playerId, row);
  };
  for (const row of scorers) add(row.playerId, "goals", row._count._all);
  for (const row of assisters) {
    add(row.assistPlayerId, "assists", row._count._all);
  }
  if (countByPlayer.size === 0) return;

  const players = await tx.player.findMany({
    where: { id: { in: [...countByPlayer.keys()] }, userId: { not: null } },
    select: {
      id: true,
      user: { select: { id: true, goals: true, assists: true } },
    },
  });

  // One user can be several players (one per team).
  const users = new Map();
  for (const player of players) {
    const counts = countByPlayer.get(player.id);
    const left = users.get(player.user.id) ?? {
      goals: player.user.goals,
      assists: player.user.assists,
    };
    users.set(player.user.id, {
      goals: Math.max(0, left.goals - counts.goals),
      assists: Math.max(0, left.assists - counts.assists),
    });
  }
  for (const [id, data] of users) {
    await tx.user.update({ where: { id }, data, select: { id: true } });
  }
};

export const revertMatchUserGoalStats = async (tx, matchId) => {
  const events = await tx.matchEvent.findMany({
    where: { matchId, type: "GOAL" },
    select: { playerId: true, assistPlayerId: true },
  });

  for (const event of events) {
    await applyGoalAssistToUsers(tx, {
      playerId: event.playerId,
      assistPlayerId: event.assistPlayerId,
      direction: "decrement",
    });
  }
};
