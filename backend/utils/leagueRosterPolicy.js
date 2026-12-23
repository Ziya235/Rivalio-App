/**
 * Business rules for league rosters, kept free of the database so they can be
 * tested on their own. The service in services/leagueRosterService.js applies
 * them inside transactions.
 *
 *  - When a team joins a league its whole roster becomes the approved
 *    initial roster of that league.
 *  - A player the captain adds afterwards waits for the league admin
 *    (PENDING_APPROVAL) and may not play official league matches until
 *    approved.
 *  - Each league keeps its own roster: approval in one league does nothing
 *    in another.
 */

export const ROSTER_STATUS = Object.freeze({
  PENDING: "PENDING_APPROVAL",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
});

export const ROSTER_ORIGIN = Object.freeze({
  INITIAL: "INITIAL",
  ADDED: "ADDED",
});

export const ROSTER_CHANGE = Object.freeze({
  INITIAL_REGISTRATION: "INITIAL_REGISTRATION",
  PLAYER_ADDED: "PLAYER_ADDED",
  PLAYER_REMOVED: "PLAYER_REMOVED",
  PLAYER_APPROVED: "PLAYER_APPROVED",
  PLAYER_REJECTED: "PLAYER_REJECTED",
});

export const ROSTER_ERRORS = Object.freeze({
  ENTRY_NOT_FOUND: "Heyət qeydi tapılmadı",
  NOT_LEAGUE_ADMIN: "Yalnız liqanın admini heyət dəyişikliyini təsdiqləyə bilər",
  OWN_CHANGE: "Komanda kapitanı öz heyət dəyişikliyini təsdiqləyə bilməz",
  ENTRY_REMOVED: "Bu oyunçu artıq heyətdən çıxarılıb",
  NOT_PENDING: "Bu oyunçu üçün qərar artıq verilib",
  INVALID_ACTION: "Əməliyyat approve və ya reject olmalıdır",
  PLAYER_NOT_APPROVED:
    "Oyunçu bu liqada təsdiqlənməyib: gözləmədə və ya rədd edilmiş oyunçu rəsmi oyunda iştirak edə bilməz",
});

/** Leagues whose rosters still change: finished or cancelled ones are closed. */
export const isRosterTrackedLeague = (status) =>
  status === "DRAFT" || status === "ACTIVE";

/** League matches count as official; friendlies in a league do not. */
export const isOfficialLeagueMatch = (match) =>
  Boolean(match?.leagueId) && (match.matchType ?? "LEAGUE") === "LEAGUE";

export const isActiveEntry = (entry) => Boolean(entry) && !entry.removedAt;

/** Only an approved player still on the roster may play an official match. */
export const isEligibleEntry = (entry) =>
  isActiveEntry(entry) && entry.status === ROSTER_STATUS.APPROVED;

export const rosterPlayerName = (person) =>
  `${person?.firstName ?? ""} ${person?.lastName ?? ""}`.trim();

/** The entry written for each player on the roster when the team joins. */
export const initialEntryData = ({ leagueId, teamId, player, actorId, at }) => ({
  leagueId,
  teamId,
  playerId: player.id,
  userId: player.userId ?? null,
  firstName: player.firstName,
  lastName: player.lastName,
  position: player.position ?? null,
  shirtNumber: player.shirtNumber ?? null,
  photo: player.photo ?? null,
  origin: ROSTER_ORIGIN.INITIAL,
  status: ROSTER_STATUS.APPROVED,
  addedAt: at,
  addedById: actorId ?? null,
  reviewedAt: null,
  reviewedById: null,
  removedAt: null,
  removedById: null,
});

/** The entry written when the captain adds a player after joining. */
export const addedEntryData = ({ leagueId, teamId, player, actorId, at }) => ({
  ...initialEntryData({ leagueId, teamId, player, actorId, at }),
  origin: ROSTER_ORIGIN.ADDED,
  status: ROSTER_STATUS.PENDING,
});

export const REVIEW_ACTIONS = Object.freeze({
  approve: { status: ROSTER_STATUS.APPROVED, change: ROSTER_CHANGE.PLAYER_APPROVED },
  reject: { status: ROSTER_STATUS.REJECTED, change: ROSTER_CHANGE.PLAYER_REJECTED },
});

/**
 * Whether `reviewer` may approve or reject `entry`.
 * `league` is { createdById }, `team` is { captainId }.
 * Returns { error, status: 4xx } or { error: null, next: { status, change } }.
 */
export function checkReview({ entry, action, reviewer, league, team }) {
  const next = REVIEW_ACTIONS[action];
  if (!next) return { error: ROSTER_ERRORS.INVALID_ACTION, status: 400 };
  if (!entry) return { error: ROSTER_ERRORS.ENTRY_NOT_FOUND, status: 404 };
  if (!reviewer || reviewer.role !== "ADMIN" || league?.createdById !== reviewer.id) {
    return { error: ROSTER_ERRORS.NOT_LEAGUE_ADMIN, status: 403 };
  }
  if (team?.captainId === reviewer.id || entry.addedById === reviewer.id) {
    return { error: ROSTER_ERRORS.OWN_CHANGE, status: 403 };
  }
  if (entry.removedAt) return { error: ROSTER_ERRORS.ENTRY_REMOVED, status: 409 };
  if (entry.status !== ROSTER_STATUS.PENDING) {
    return { error: ROSTER_ERRORS.NOT_PENDING, status: 409 };
  }
  return { error: null, next };
}

/**
 * Player ids among `playerIds` that may not play an official match for
 * `teamId`: no active roster entry in the league, or not approved.
 * `entries` are the league's roster entries for the match teams.
 */
export function findIneligiblePlayerIds({ playerIds, teamId, entries }) {
  const eligible = new Set(
    entries
      .filter((entry) => entry.teamId === teamId && isEligibleEntry(entry))
      .map((entry) => entry.playerId),
  );
  return playerIds.filter((id) => !eligible.has(id));
}

/** Players of an official match who count as having played it. */
export function eligibleUserIds({ players, entries }) {
  const eligible = new Set(
    entries
      .filter(isEligibleEntry)
      .map((entry) => `${entry.teamId}:${entry.playerId}`),
  );
  return [
    ...new Set(
      players
        .filter((p) => p.userId && eligible.has(`${p.teamId}:${p.id}`))
        .map((p) => p.userId),
    ),
  ];
}

/**
 * Players on the team who have no entry in the league: a change that reached
 * the database without the roster tracking (an older backend, a manual edit).
 * Players created before the team joined count as initial and approved; later
 * ones wait for the admin, added by the captain, the only one who can add.
 * Returns the entries to create, each with its PLAYER_ADDED or
 * INITIAL_REGISTRATION change.
 */
export function planMissingEntries({ leagueId, teamId, joinedAt, captainId, players, entries }) {
  const known = new Set(entries.map((e) => e.playerId).filter((id) => id != null));
  const joined = new Date(joinedAt).getTime();
  return players
    .filter((player) => !known.has(player.id))
    .map((player) => {
      const at = new Date(player.createdAt ?? Date.now());
      // A tie is ambiguous: let the admin decide.
      const before = at.getTime() < joined;
      const data = before
        ? initialEntryData({ leagueId, teamId, player, actorId: null, at: new Date(joined) })
        : addedEntryData({ leagueId, teamId, player, actorId: captainId ?? null, at });
      return {
        data,
        change: {
          leagueId,
          teamId,
          type: before ? ROSTER_CHANGE.INITIAL_REGISTRATION : ROSTER_CHANGE.PLAYER_ADDED,
          playerName: rosterPlayerName(player),
          actorId: data.addedById,
          createdAt: data.addedAt,
        },
      };
    });
}

/** Splits a team's entries into the current roster and the removed players. */
export function splitRoster(entries) {
  const byAdded = (a, b) =>
    new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime() || a.id - b.id;
  return {
    current: entries.filter(isActiveEntry).sort(byAdded),
    removed: entries
      .filter((entry) => !isActiveEntry(entry))
      .sort(
        (a, b) =>
          new Date(b.removedAt).getTime() - new Date(a.removedAt).getTime() ||
          b.id - a.id,
      ),
  };
}

export function rosterCounts(entries) {
  const current = entries.filter(isActiveEntry);
  return {
    total: current.length,
    approved: current.filter((e) => e.status === ROSTER_STATUS.APPROVED).length,
    pending: current.filter((e) => e.status === ROSTER_STATUS.PENDING).length,
    rejected: current.filter((e) => e.status === ROSTER_STATUS.REJECTED).length,
    added: current.filter((e) => e.origin === ROSTER_ORIGIN.ADDED).length,
    removed: entries.length - current.length,
  };
}
