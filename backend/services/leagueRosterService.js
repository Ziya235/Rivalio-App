/**
 * League roster tracking. Every function takes the Prisma client or the
 * transaction client as `db`, so callers keep roster writes in the same
 * transaction as the team change that caused them.
 */
import {
  ROSTER_CHANGE,
  ROSTER_ERRORS,
  ROSTER_STATUS,
  addedEntryData,
  checkReview,
  eligibleUserIds,
  findIneligiblePlayerIds,
  initialEntryData,
  isOfficialLeagueMatch,
  isRosterTrackedLeague,
  planMissingEntries,
  rosterCounts,
  rosterPlayerName,
  splitRoster,
} from "../utils/leagueRosterPolicy.js";

// Roster writes add several Neon roundtrips (~1s each) to a transaction, so
// the 5s default is not enough for them.
export const ROSTER_TX_OPTIONS = { maxWait: 15000, timeout: 30000 };

export class RosterError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const playerSnapshotSelect = {
  id: true,
  userId: true,
  teamId: true,
  firstName: true,
  lastName: true,
  position: true,
  shirtNumber: true,
  photo: true,
};

const personSelect = { id: true, username: true, firstName: true, lastName: true };

export const rosterEntrySelect = {
  id: true,
  leagueId: true,
  teamId: true,
  playerId: true,
  userId: true,
  firstName: true,
  lastName: true,
  position: true,
  shirtNumber: true,
  photo: true,
  origin: true,
  status: true,
  addedAt: true,
  reviewedAt: true,
  removedAt: true,
  addedById: true,
  addedBy: { select: personSelect },
  reviewedBy: { select: personSelect },
  removedBy: { select: personSelect },
  user: { select: { id: true, username: true, image: true } },
};

const changeSelect = {
  id: true,
  type: true,
  entryId: true,
  playerName: true,
  createdAt: true,
  actor: { select: { ...personSelect, role: true } },
};

/**
 * Called when a team joins a league: its current roster becomes the approved
 * initial roster. A team that left and joins again starts a fresh roster;
 * the old history stays.
 */
export async function registerInitialRoster(db, { leagueId, teamId, actorId }) {
  const at = new Date();
  const players = await db.player.findMany({
    where: { teamId },
    select: playerSnapshotSelect,
  });
  const known = await db.leagueRosterEntry.findMany({
    where: { leagueId, teamId },
    select: { id: true, playerId: true, removedAt: true, firstName: true, lastName: true },
  });
  const onTeam = new Set(players.map((p) => p.id));
  const entryByPlayer = new Map(
    known.filter((e) => e.playerId).map((e) => [e.playerId, e]),
  );

  // Entries left open from an earlier stay whose player has gone since.
  const stale = known.filter(
    (e) => !e.removedAt && (!e.playerId || !onTeam.has(e.playerId)),
  );
  if (stale.length > 0) {
    await db.leagueRosterEntry.updateMany({
      where: { id: { in: stale.map((e) => e.id) } },
      data: { removedAt: at },
    });
    await db.leagueRosterChange.createMany({
      data: stale.map((e) => ({
        leagueId,
        teamId,
        entryId: e.id,
        type: ROSTER_CHANGE.PLAYER_REMOVED,
        playerName: rosterPlayerName(e),
        createdAt: at,
      })),
    });
  }

  const fresh = players.filter((p) => !entryByPlayer.has(p.id));
  const returning = players.filter((p) => entryByPlayer.has(p.id));

  if (fresh.length > 0) {
    await db.leagueRosterEntry.createMany({
      data: fresh.map((player) =>
        initialEntryData({ leagueId, teamId, player, actorId, at }),
      ),
      skipDuplicates: true,
    });
  }
  // A team that left the league and joins again starts a fresh roster.
  for (const player of returning) {
    await db.leagueRosterEntry.update({
      where: { id: entryByPlayer.get(player.id).id },
      data: initialEntryData({ leagueId, teamId, player, actorId, at }),
    });
  }

  if (players.length === 0) return 0;
  const entries = await db.leagueRosterEntry.findMany({
    where: { leagueId, teamId, playerId: { in: players.map((p) => p.id) } },
    select: { id: true, firstName: true, lastName: true },
  });
  await db.leagueRosterChange.createMany({
    data: entries.map((e) => ({
      leagueId,
      teamId,
      entryId: e.id,
      type: ROSTER_CHANGE.INITIAL_REGISTRATION,
      playerName: rosterPlayerName(e),
      actorId: actorId ?? null,
      createdAt: at,
    })),
  });
  return entries.length;
}

/**
 * Gives every player on the league's teams (or only `teamIds`) an entry, so
 * no player is invisible to the admin. Only players who reached the team
 * without the roster tracking lack one; see planMissingEntries. Returns the
 * number of entries created. Run it in a transaction: a concurrent run makes
 * it fail on the unique key, and the caller can ignore that.
 */
export async function reconcileLeagueRosters(db, { leagueId, teamIds = null }) {
  const memberships = await db.leagueTeam.findMany({
    where: { leagueId, ...(teamIds ? { teamId: { in: teamIds } } : {}) },
    select: {
      teamId: true,
      joinedAt: true,
      league: { select: { status: true } },
      team: { select: { captainId: true } },
    },
  });
  const open = memberships.filter((m) => isRosterTrackedLeague(m.league?.status));
  if (open.length === 0) return 0;

  const ids = open.map((m) => m.teamId);
  const [players, entries] = await Promise.all([
    db.player.findMany({
      where: { teamId: { in: ids } },
      select: { ...playerSnapshotSelect, createdAt: true },
    }),
    db.leagueRosterEntry.findMany({
      where: { leagueId, teamId: { in: ids }, playerId: { not: null } },
      select: { teamId: true, playerId: true },
    }),
  ]);

  let created = 0;
  for (const m of open) {
    const plan = planMissingEntries({
      leagueId,
      teamId: m.teamId,
      joinedAt: m.joinedAt,
      captainId: m.team?.captainId,
      players: players.filter((p) => p.teamId === m.teamId),
      entries: entries.filter((e) => e.teamId === m.teamId),
    });
    for (const { data, change } of plan) {
      const entry = await db.leagueRosterEntry.create({ data, select: { id: true } });
      await db.leagueRosterChange.create({ data: { ...change, entryId: entry.id } });
      created += 1;
    }
  }
  return created;
}

/** reconcileLeagueRosters in its own transaction; a lost race is harmless. */
export async function ensureLeagueRosters(db, args) {
  try {
    return await db.$transaction(
      (tx) => reconcileLeagueRosters(tx, args),
      ROSTER_TX_OPTIONS,
    );
  } catch (error) {
    if (error?.code === "P2002") return 0;
    throw error;
  }
}

/**
 * Called right after a Player row is created on a team: in every open league
 * the team plays in, the player waits for the league admin.
 */
export async function trackPlayerAdded(db, { player, actorId }) {
  const memberships = await db.leagueTeam.findMany({
    where: { teamId: player.teamId },
    select: { leagueId: true, league: { select: { status: true } } },
  });
  const at = new Date();
  let tracked = 0;

  for (const { leagueId, league } of memberships) {
    if (!isRosterTrackedLeague(league?.status)) continue;
    const data = addedEntryData({
      leagueId,
      teamId: player.teamId,
      player,
      actorId,
      at,
    });
    const existing = await db.leagueRosterEntry.findUnique({
      where: {
        leagueId_teamId_playerId: {
          leagueId,
          teamId: player.teamId,
          playerId: player.id,
        },
      },
      select: { id: true },
    });
    if (existing) continue;

    const entry = await db.leagueRosterEntry.create({ data, select: { id: true } });
    await db.leagueRosterChange.create({
      data: {
        leagueId,
        teamId: player.teamId,
        entryId: entry.id,
        type: ROSTER_CHANGE.PLAYER_ADDED,
        playerName: rosterPlayerName(player),
        actorId: actorId ?? null,
        createdAt: at,
      },
    });
    tracked += 1;
  }
  return tracked;
}

/**
 * Called before a Player row is deleted: closes the player's open entries in
 * every league and writes the removal into each league's history. The entries
 * keep the name and photo, so the record survives the Player row.
 */
export async function trackPlayerRemoved(db, { playerId, actorId }) {
  const entries = await db.leagueRosterEntry.findMany({
    where: { playerId, removedAt: null },
    select: { id: true, leagueId: true, teamId: true, firstName: true, lastName: true },
  });
  if (entries.length === 0) return 0;

  const at = new Date();
  await db.leagueRosterEntry.updateMany({
    where: { id: { in: entries.map((e) => e.id) } },
    data: { removedAt: at, removedById: actorId ?? null },
  });
  await db.leagueRosterChange.createMany({
    data: entries.map((e) => ({
      leagueId: e.leagueId,
      teamId: e.teamId,
      entryId: e.id,
      type: ROSTER_CHANGE.PLAYER_REMOVED,
      playerName: rosterPlayerName(e),
      actorId: actorId ?? null,
      createdAt: at,
    })),
  });
  return entries.length;
}

/**
 * The league admin approves or rejects a pending player. The status update is
 * conditional on the entry still being pending, so two concurrent decisions
 * cannot both win.
 */
export async function reviewRosterEntry(db, { leagueId, entryId, action, reviewer }) {
  const entry = await db.leagueRosterEntry.findFirst({
    where: { id: entryId, leagueId },
    select: {
      id: true,
      teamId: true,
      status: true,
      removedAt: true,
      addedById: true,
      firstName: true,
      lastName: true,
      league: { select: { createdById: true } },
      team: { select: { captainId: true } },
    },
  });

  const verdict = checkReview({
    entry,
    action,
    reviewer,
    league: entry?.league,
    team: entry?.team,
  });
  if (verdict.error) throw new RosterError(verdict.error, verdict.status);

  const at = new Date();
  const { count } = await db.leagueRosterEntry.updateMany({
    where: { id: entry.id, status: ROSTER_STATUS.PENDING, removedAt: null },
    data: { status: verdict.next.status, reviewedAt: at, reviewedById: reviewer.id },
  });
  if (count === 0) {
    const fresh = await db.leagueRosterEntry.findUnique({
      where: { id: entry.id },
      select: { removedAt: true },
    });
    throw new RosterError(
      fresh?.removedAt ? ROSTER_ERRORS.ENTRY_REMOVED : ROSTER_ERRORS.NOT_PENDING,
      409,
    );
  }

  await db.leagueRosterChange.create({
    data: {
      leagueId,
      teamId: entry.teamId,
      entryId: entry.id,
      type: verdict.next.change,
      playerName: rosterPlayerName(entry),
      actorId: reviewer.id,
      createdAt: at,
    },
  });

  return db.leagueRosterEntry.findUnique({
    where: { id: entry.id },
    select: rosterEntrySelect,
  });
}

/**
 * Error message when an official league match event names a player who may
 * not play: pending, rejected, removed or never on the league roster.
 * `allowedIds` are players already on the stored event being edited.
 */
export async function findRosterEventError(db, { match, event, allowedIds = [] }) {
  if (!isOfficialLeagueMatch(match) || !event.teamId) return null;
  const ids = [
    event.playerId,
    event.assistPlayerId,
    event.playerInId,
    event.playerOutId,
  ].filter((id) => id && !allowedIds.includes(id));
  if (ids.length === 0) return null;

  const entries = await db.leagueRosterEntry.findMany({
    where: { leagueId: match.leagueId, teamId: event.teamId, playerId: { in: ids } },
    select: { teamId: true, playerId: true, status: true, removedAt: true },
  });
  const blocked = findIneligiblePlayerIds({
    playerIds: [...new Set(ids)],
    teamId: event.teamId,
    entries,
  });
  return blocked.length > 0 ? ROSTER_ERRORS.PLAYER_NOT_APPROVED : null;
}

/** Users who count as having played an official league match. */
export async function officialMatchUserIds(db, match) {
  const players = await db.player.findMany({
    where: {
      teamId: { in: [match.homeTeamId, match.awayTeamId] },
      userId: { not: null },
    },
    select: { id: true, teamId: true, userId: true },
  });
  if (!isOfficialLeagueMatch(match)) {
    return [...new Set(players.map((p) => p.userId))];
  }
  const entries = await db.leagueRosterEntry.findMany({
    where: {
      leagueId: match.leagueId,
      teamId: { in: [match.homeTeamId, match.awayTeamId] },
    },
    select: { teamId: true, playerId: true, status: true, removedAt: true },
  });
  return eligibleUserIds({ players, entries });
}

/** A team's league roster: current players, removed players and history. */
export async function loadTeamRoster(db, { leagueId, teamId, withHistory = true }) {
  const [entries, history] = await Promise.all([
    db.leagueRosterEntry.findMany({
      where: { leagueId, teamId },
      select: rosterEntrySelect,
    }),
    withHistory
      ? db.leagueRosterChange.findMany({
          where: { leagueId, teamId },
          select: changeSelect,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        })
      : [],
  ]);
  const { current, removed } = splitRoster(entries);
  return {
    counts: rosterCounts(entries),
    players: current,
    removed,
    ...(withHistory ? { history } : {}),
  };
}

/** Every team of a league with its roster, for the admin league page. */
export async function loadLeagueRosters(db, leagueId) {
  const [memberships, entries] = await Promise.all([
    db.leagueTeam.findMany({
      where: { leagueId },
      select: {
        joinedAt: true,
        team: {
          select: { id: true, name: true, shortName: true, logo: true, captainId: true },
        },
      },
      orderBy: { team: { name: "asc" } },
    }),
    db.leagueRosterEntry.findMany({
      where: { leagueId },
      select: rosterEntrySelect,
    }),
  ]);

  return memberships.map(({ team, joinedAt }) => {
    const own = entries.filter((e) => e.teamId === team.id);
    const { current, removed } = splitRoster(own);
    return {
      team,
      joinedAt,
      counts: rosterCounts(own),
      players: current,
      removed,
    };
  });
}

/** One entry with the player's profile, for the admin review modal. */
export async function loadRosterEntry(db, { leagueId, entryId }) {
  return db.leagueRosterEntry.findFirst({
    where: { id: entryId, leagueId },
    select: {
      ...rosterEntrySelect,
      team: { select: { id: true, name: true, logo: true, captainId: true } },
      league: { select: { id: true, name: true } },
      user: {
        select: {
          id: true,
          username: true,
          image: true,
          dateOfBirth: true,
          bio: true,
          workplace: true,
          school: true,
        },
      },
      changes: {
        select: changeSelect,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      },
    },
  });
}
