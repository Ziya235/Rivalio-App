import { prisma } from "../config/db.js";
import { checkEventPlayers, eventPlayerIds } from "./matchEventPolicy.js";
import { findRosterEventError } from "../services/leagueRosterService.js";

/**
 * Loads the players and the match's other events, then applies the roster
 * rules. Returns an error message, or null when the event is valid.
 * `existing` is the stored event when editing: players already on it stay
 * allowed even if they have left the team since.
 * `match` ({ leagueId, matchType }) turns on the league roster rule: in an
 * official league match only players the league admin approved may appear.
 */
export async function findEventPlayerError({
  matchId,
  event,
  existing = null,
  match = null,
}) {
  const ids = eventPlayerIds(event);
  const [players, otherEvents] = await Promise.all([
    ids.length > 0
      ? prisma.player.findMany({
          where: { id: { in: ids } },
          select: { id: true, teamId: true },
        })
      : [],
    prisma.matchEvent.findMany({
      where: { matchId, ...(existing ? { id: { not: existing.id } } : {}) },
      select: {
        id: true,
        type: true,
        minute: true,
        playerId: true,
        assistPlayerId: true,
        playerInId: true,
        playerOutId: true,
      },
    }),
  ]);
  const keptIds =
    existing && existing.teamId === event.teamId ? eventPlayerIds(existing) : [];
  const rosterError = checkEventPlayers({
    event,
    players: players.map((p) =>
      keptIds.includes(p.id) ? { ...p, teamId: existing.teamId } : p,
    ),
    otherEvents,
  });
  if (rosterError || !match) return rosterError;
  return findRosterEventError(prisma, { match, event, allowedIds: keptIds });
}
