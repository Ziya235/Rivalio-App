import { prisma } from "../config/db.js";
import { registerInitialRoster } from "../services/leagueRosterService.js";

/**
 * When a team joins a league, sync all roster users (and captain) as LeagueMembers.
 */
export const syncTeamPlayersAsLeagueMembers = async (tx, leagueId, teamId) => {
  const client = tx || prisma;

  const team = await client.team.findUnique({
    where: { id: teamId },
    select: {
      captainId: true,
      players: {
        where: { userId: { not: null } },
        select: { userId: true },
      },
    },
  });

  if (!team) return;

  const userIds = new Set(
    team.players.map((p) => p.userId).filter(Boolean),
  );
  userIds.add(team.captainId);

  for (const userId of userIds) {
    await client.leagueMember.upsert({
      where: {
        leagueId_userId: { leagueId, userId },
      },
      create: {
        leagueId,
        userId,
        role: "PLAYER",
      },
      update: {},
    });
  }
};

/**
 * Links the team to the league. On first joining, the current roster is
 * saved as the league's approved initial roster (see leagueRosterService).
 */
export const addTeamToLeague = async (tx, leagueId, teamId, actorId = null) => {
  const client = tx || prisma;

  const existing = await client.leagueTeam.findUnique({
    where: {
      leagueId_teamId: { leagueId, teamId },
    },
  });
  if (existing) {
    await syncTeamPlayersAsLeagueMembers(client, leagueId, teamId);
    return existing;
  }

  const membership = await client.leagueTeam.create({
    data: { leagueId, teamId },
  });

  await syncTeamPlayersAsLeagueMembers(client, leagueId, teamId);
  await registerInitialRoster(client, { leagueId, teamId, actorId });
  return membership;
};
