import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import {
  ROSTER_CHANGE,
  ROSTER_ERRORS,
  ROSTER_ORIGIN,
  ROSTER_STATUS,
  checkReview,
  eligibleUserIds,
  findIneligiblePlayerIds,
  isEligibleEntry,
  isOfficialLeagueMatch,
  isRosterTrackedLeague,
  rosterCounts,
  splitRoster,
} from "../utils/leagueRosterPolicy.js";
import {
  RosterError,
  findRosterEventError,
  loadLeagueRosters,
  loadTeamRoster,
  officialMatchUserIds,
  reconcileLeagueRosters,
  registerInitialRoster,
  reviewRosterEntry,
  trackPlayerAdded,
  trackPlayerRemoved,
} from "../services/leagueRosterService.js";
import { adminMiddleware } from "../middlewares/adminMiddleware.js";
import { createFakeDb } from "./helpers/fakeRosterDb.js";

const ADMIN = { id: 1, role: "ADMIN", username: "admin", firstName: "Liqa", lastName: "Admin" };
const OTHER_ADMIN = { id: 2, role: "ADMIN", username: "admin2", firstName: "Başqa", lastName: "Admin" };
const CAPTAIN = { id: 10, role: "USER", username: "messi", firstName: "Lionel", lastName: "Messi" };
const RIVAL_CAPTAIN = { id: 30, role: "USER", username: "cr7", firstName: "Cristiano", lastName: "Ronaldo" };
const squad = Array.from({ length: 6 }, (_, i) => ({
  id: 11 + i,
  role: "USER",
  username: `p${i + 1}`,
  firstName: `Oyunçu${i + 1}`,
  lastName: "Barça",
}));
const NEW_A = { id: 20, role: "USER", username: "yeni1", firstName: "Yeni", lastName: "Bir" };
const NEW_B = { id: 21, role: "USER", username: "yeni2", firstName: "Yeni", lastName: "İki" };

const LEAGUE = 100;
const OTHER_LEAGUE = 200;
const BARCA = 50;
const MADRID = 60;

function seedWorld() {
  const players = [CAPTAIN, ...squad].map((user, i) => ({
    id: 300 + i,
    teamId: BARCA,
    userId: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    position: null,
    shirtNumber: i + 1,
    photo: null,
  }));
  players.push({
    id: 400,
    teamId: MADRID,
    userId: RIVAL_CAPTAIN.id,
    firstName: RIVAL_CAPTAIN.firstName,
    lastName: RIVAL_CAPTAIN.lastName,
    position: null,
    shirtNumber: 7,
    photo: null,
  });
  return createFakeDb({
    users: [ADMIN, OTHER_ADMIN, CAPTAIN, RIVAL_CAPTAIN, ...squad, NEW_A, NEW_B],
    leagues: [
      { id: LEAGUE, createdById: ADMIN.id, status: "DRAFT" },
      { id: OTHER_LEAGUE, createdById: OTHER_ADMIN.id, status: "DRAFT" },
    ],
    teams: [
      { id: BARCA, name: "Barcelona", captainId: CAPTAIN.id },
      { id: MADRID, name: "Madrid", captainId: RIVAL_CAPTAIN.id },
    ],
    players,
  });
}

async function joinWithRoster(db, leagueId, teamId, actorId) {
  await db.joinLeague(leagueId, teamId);
  return registerInitialRoster(db, { leagueId, teamId, actorId });
}

const entryFor = (db, leagueId, playerId) =>
  db.tables.leagueRosterEntry.find(
    (e) => e.leagueId === leagueId && e.playerId === playerId,
  );

const officialMatch = { leagueId: LEAGUE, matchType: "LEAGUE", homeTeamId: BARCA, awayTeamId: MADRID };

describe("league roster policy", () => {
  it("tracks only open leagues and official league matches", () => {
    assert.equal(isRosterTrackedLeague("DRAFT"), true);
    assert.equal(isRosterTrackedLeague("ACTIVE"), true);
    assert.equal(isRosterTrackedLeague("FINISHED"), false);
    assert.equal(isRosterTrackedLeague("CANCELLED"), false);
    assert.equal(isOfficialLeagueMatch({ leagueId: 1, matchType: "LEAGUE" }), true);
    assert.equal(isOfficialLeagueMatch({ leagueId: 1, matchType: "FRIENDLY" }), false);
    assert.equal(isOfficialLeagueMatch({ leagueId: null, matchType: "LEAGUE" }), false);
  });

  it("lets only approved players still on the roster play", () => {
    assert.equal(isEligibleEntry({ status: "APPROVED", removedAt: null }), true);
    assert.equal(isEligibleEntry({ status: "PENDING_APPROVAL", removedAt: null }), false);
    assert.equal(isEligibleEntry({ status: "REJECTED", removedAt: null }), false);
    assert.equal(isEligibleEntry({ status: "APPROVED", removedAt: new Date() }), false);
    assert.equal(isEligibleEntry(null), false);
  });

  it("flags players without an approved entry for the event team", () => {
    const entries = [
      { teamId: 1, playerId: 5, status: "APPROVED", removedAt: null },
      { teamId: 1, playerId: 6, status: "PENDING_APPROVAL", removedAt: null },
      { teamId: 2, playerId: 7, status: "APPROVED", removedAt: null },
    ];
    assert.deepEqual(findIneligiblePlayerIds({ playerIds: [5, 6, 7, 8], teamId: 1, entries }), [6, 7, 8]);
  });

  it("splits and counts a roster", () => {
    const entries = [
      { id: 1, status: "APPROVED", origin: "INITIAL", addedAt: "2026-01-01", removedAt: null },
      { id: 2, status: "PENDING_APPROVAL", origin: "ADDED", addedAt: "2026-02-01", removedAt: null },
      { id: 3, status: "APPROVED", origin: "INITIAL", addedAt: "2026-01-01", removedAt: "2026-03-01" },
    ];
    const { current, removed } = splitRoster(entries);
    assert.deepEqual(current.map((e) => e.id), [1, 2]);
    assert.deepEqual(removed.map((e) => e.id), [3]);
    assert.deepEqual(rosterCounts(entries), {
      total: 2,
      approved: 1,
      pending: 1,
      rejected: 0,
      added: 1,
      removed: 1,
    });
  });

  it("counts games played only for approved players of an official match", () => {
    const players = [
      { id: 1, teamId: 9, userId: 101 },
      { id: 2, teamId: 9, userId: 102 },
      { id: 3, teamId: 9, userId: null },
    ];
    const entries = [
      { teamId: 9, playerId: 1, status: "APPROVED", removedAt: null },
      { teamId: 9, playerId: 2, status: "PENDING_APPROVAL", removedAt: null },
    ];
    assert.deepEqual(eligibleUserIds({ players, entries }), [101]);
  });
});

describe("league roster flow", () => {
  let db;
  beforeEach(() => {
    db = seedWorld();
  });

  it("1: a team joining with 7 players registers all 7 as approved", async () => {
    const count = await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    assert.equal(count, 7);
    const entries = db.tables.leagueRosterEntry.filter((e) => e.leagueId === LEAGUE);
    assert.equal(entries.length, 7);
    assert.ok(entries.every((e) => e.status === ROSTER_STATUS.APPROVED));
    assert.ok(entries.every((e) => e.origin === ROSTER_ORIGIN.INITIAL));
    const history = db.tables.leagueRosterChange.filter((c) => c.leagueId === LEAGUE);
    assert.equal(history.length, 7);
    assert.ok(history.every((c) => c.type === ROSTER_CHANGE.INITIAL_REGISTRATION));
  });

  it("does not treat players added before joining as new", async () => {
    const early = await db.addPlayer(BARCA, NEW_A);
    // Team not in a league yet: nothing to track.
    assert.equal(await trackPlayerAdded(db, { player: early, actorId: CAPTAIN.id }), 0);
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    const entry = entryFor(db, LEAGUE, early.id);
    assert.equal(entry.origin, ROSTER_ORIGIN.INITIAL);
    assert.equal(entry.status, ROSTER_STATUS.APPROVED);
  });

  it("2/3: two players added after joining are pending and marked as new", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    for (const user of [NEW_A, NEW_B]) {
      const player = await db.addPlayer(BARCA, user);
      assert.equal(await trackPlayerAdded(db, { player, actorId: CAPTAIN.id }), 1);
    }
    const roster = await loadTeamRoster(db, { leagueId: LEAGUE, teamId: BARCA });
    const added = roster.players.filter((e) => e.origin === ROSTER_ORIGIN.ADDED);
    assert.equal(added.length, 2);
    assert.ok(added.every((e) => e.status === ROSTER_STATUS.PENDING));
    assert.ok(added.every((e) => e.addedBy?.id === CAPTAIN.id && e.addedAt instanceof Date));
    assert.equal(roster.counts.pending, 2);
    assert.equal(roster.counts.added, 2);
    assert.equal(
      roster.history.filter((c) => c.type === ROSTER_CHANGE.PLAYER_ADDED).length,
      2,
    );

    const leagueView = await loadLeagueRosters(db, LEAGUE);
    assert.equal(leagueView.find((t) => t.team.id === BARCA).counts.pending, 2);
  });

  it("4/5/8: approval makes a player eligible, rejection and pending do not", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    const a = await db.addPlayer(BARCA, NEW_A);
    const b = await db.addPlayer(BARCA, NEW_B);
    await trackPlayerAdded(db, { player: a, actorId: CAPTAIN.id });
    await trackPlayerAdded(db, { player: b, actorId: CAPTAIN.id });

    const goalBy = (playerId) => ({ type: "GOAL", teamId: BARCA, playerId });

    // 8: pending players cannot appear in an official match.
    assert.equal(
      await findRosterEventError(db, { match: officialMatch, event: goalBy(a.id) }),
      ROSTER_ERRORS.PLAYER_NOT_APPROVED,
    );

    const approved = await reviewRosterEntry(db, {
      leagueId: LEAGUE,
      entryId: entryFor(db, LEAGUE, a.id).id,
      action: "approve",
      reviewer: ADMIN,
    });
    assert.equal(approved.status, ROSTER_STATUS.APPROVED);
    assert.equal(approved.reviewedBy.id, ADMIN.id);
    assert.equal(await findRosterEventError(db, { match: officialMatch, event: goalBy(a.id) }), null);

    await reviewRosterEntry(db, {
      leagueId: LEAGUE,
      entryId: entryFor(db, LEAGUE, b.id).id,
      action: "reject",
      reviewer: ADMIN,
    });
    const rejected = entryFor(db, LEAGUE, b.id);
    assert.equal(rejected.status, ROSTER_STATUS.REJECTED);
    assert.equal(
      await findRosterEventError(db, { match: officialMatch, event: goalBy(b.id) }),
      ROSTER_ERRORS.PLAYER_NOT_APPROVED,
    );
    // The assist slot and substitutions are checked too.
    assert.equal(
      await findRosterEventError(db, {
        match: officialMatch,
        event: { type: "SUBSTITUTION", teamId: BARCA, playerInId: b.id, playerOutId: 301 },
      }),
      ROSTER_ERRORS.PLAYER_NOT_APPROVED,
    );

    // The rejection stays in the history with the admin who made it.
    const roster = await loadTeamRoster(db, { leagueId: LEAGUE, teamId: BARCA });
    const decisions = roster.history.filter((c) =>
      [ROSTER_CHANGE.PLAYER_APPROVED, ROSTER_CHANGE.PLAYER_REJECTED].includes(c.type),
    );
    assert.equal(decisions.length, 2);
    assert.ok(decisions.every((c) => c.actor.id === ADMIN.id));
    assert.ok(roster.players.some((e) => e.playerId === b.id && e.status === "REJECTED"));

    // Only approved players count as having played.
    const userIds = await officialMatchUserIds(db, officialMatch);
    assert.ok(userIds.includes(NEW_A.id));
    assert.ok(!userIds.includes(NEW_B.id));
    // Friendlies are not official: everyone on the team counts.
    const friendly = await officialMatchUserIds(db, { ...officialMatch, matchType: "FRIENDLY" });
    assert.ok(friendly.includes(NEW_B.id));
  });

  it("keeps players already on an edited event allowed", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    const a = await db.addPlayer(BARCA, NEW_A);
    await trackPlayerAdded(db, { player: a, actorId: CAPTAIN.id });
    assert.equal(
      await findRosterEventError(db, {
        match: officialMatch,
        event: { type: "GOAL", teamId: BARCA, playerId: a.id },
        allowedIds: [a.id],
      }),
      null,
    );
  });

  it("6: removing a player closes the entry and keeps it in history", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    const leaving = 302;
    const removed = await trackPlayerRemoved(db, { playerId: leaving, actorId: CAPTAIN.id });
    assert.equal(removed, 1);
    await db.player.delete({ where: { id: leaving } });

    const roster = await loadTeamRoster(db, { leagueId: LEAGUE, teamId: BARCA });
    assert.equal(roster.players.length, 6);
    assert.equal(roster.removed.length, 1);
    const [gone] = roster.removed;
    assert.equal(gone.firstName, squad[1].firstName);
    assert.equal(gone.removedBy.id, CAPTAIN.id);
    assert.ok(gone.removedAt instanceof Date);
    const change = roster.history.find((c) => c.type === ROSTER_CHANGE.PLAYER_REMOVED);
    assert.equal(change.playerName, `${squad[1].firstName} ${squad[1].lastName}`);
    assert.equal(change.actor.id, CAPTAIN.id);
  });

  it("7: a match shows which players were added later and their status", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    await joinWithRoster(db, LEAGUE, MADRID, RIVAL_CAPTAIN.id);
    const a = await db.addPlayer(BARCA, NEW_A);
    await trackPlayerAdded(db, { player: a, actorId: CAPTAIN.id });

    const home = await loadTeamRoster(db, { leagueId: LEAGUE, teamId: BARCA, withHistory: false });
    const away = await loadTeamRoster(db, { leagueId: LEAGUE, teamId: MADRID, withHistory: false });
    assert.equal(home.history, undefined);
    const late = home.players.filter((e) => e.origin === ROSTER_ORIGIN.ADDED);
    assert.deepEqual(late.map((e) => [e.playerId, e.status]), [[a.id, ROSTER_STATUS.PENDING]]);
    assert.ok(away.players.every((e) => e.origin === ROSTER_ORIGIN.INITIAL));
  });

  it("9: a captain cannot approve their own change", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    const a = await db.addPlayer(BARCA, NEW_A);
    await trackPlayerAdded(db, { player: a, actorId: CAPTAIN.id });
    const entryId = entryFor(db, LEAGUE, a.id).id;

    await assert.rejects(
      reviewRosterEntry(db, { leagueId: LEAGUE, entryId, action: "approve", reviewer: CAPTAIN }),
      (err) => err instanceof RosterError && err.status === 403,
    );
    // Even an admin account cannot approve a change it made itself.
    const verdict = checkReview({
      entry: { status: "PENDING_APPROVAL", removedAt: null, addedById: ADMIN.id },
      action: "approve",
      reviewer: ADMIN,
      league: { createdById: ADMIN.id },
      team: { captainId: CAPTAIN.id },
    });
    assert.equal(verdict.error, ROSTER_ERRORS.OWN_CHANGE);
    assert.equal(entryFor(db, LEAGUE, a.id).status, ROSTER_STATUS.PENDING);
  });

  it("10: approval in one league does not approve the player in another", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    await joinWithRoster(db, OTHER_LEAGUE, BARCA, CAPTAIN.id);
    const a = await db.addPlayer(BARCA, NEW_A);
    assert.equal(await trackPlayerAdded(db, { player: a, actorId: CAPTAIN.id }), 2);

    await reviewRosterEntry(db, {
      leagueId: LEAGUE,
      entryId: entryFor(db, LEAGUE, a.id).id,
      action: "approve",
      reviewer: ADMIN,
    });
    assert.equal(entryFor(db, LEAGUE, a.id).status, ROSTER_STATUS.APPROVED);
    assert.equal(entryFor(db, OTHER_LEAGUE, a.id).status, ROSTER_STATUS.PENDING);
    assert.equal(
      await findRosterEventError(db, {
        match: { ...officialMatch, leagueId: OTHER_LEAGUE },
        event: { type: "GOAL", teamId: BARCA, playerId: a.id },
      }),
      ROSTER_ERRORS.PLAYER_NOT_APPROVED,
    );
    // An entry of one league cannot be reviewed through another league.
    await assert.rejects(
      reviewRosterEntry(db, {
        leagueId: LEAGUE,
        entryId: entryFor(db, OTHER_LEAGUE, a.id).id,
        action: "approve",
        reviewer: ADMIN,
      }),
      (err) => err.status === 404,
    );
  });

  it("11: existing flows keep working", async () => {
    // Finished leagues are not tracked, so adding a player there changes nothing.
    db.tables.league.find((l) => l.id === LEAGUE).status = "FINISHED";
    await db.joinLeague(LEAGUE, BARCA);
    const a = await db.addPlayer(BARCA, NEW_A);
    assert.equal(await trackPlayerAdded(db, { player: a, actorId: CAPTAIN.id }), 0);
    // Friendlies and matches outside leagues are never checked.
    assert.equal(
      await findRosterEventError(db, {
        match: { leagueId: null, matchType: "FRIENDLY" },
        event: { type: "GOAL", teamId: BARCA, playerId: a.id },
      }),
      null,
    );
    // Removing a player who is in no league is a no-op for rosters.
    assert.equal(await trackPlayerRemoved(db, { playerId: 400, actorId: RIVAL_CAPTAIN.id }), 0);
  });

  it("a decision is final and cannot be taken twice", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    const a = await db.addPlayer(BARCA, NEW_A);
    await trackPlayerAdded(db, { player: a, actorId: CAPTAIN.id });
    const entryId = entryFor(db, LEAGUE, a.id).id;
    await reviewRosterEntry(db, { leagueId: LEAGUE, entryId, action: "reject", reviewer: ADMIN });
    await assert.rejects(
      reviewRosterEntry(db, { leagueId: LEAGUE, entryId, action: "approve", reviewer: ADMIN }),
      (err) => err.status === 409 && err.message === ROSTER_ERRORS.NOT_PENDING,
    );
    // Initial players were never pending.
    await assert.rejects(
      reviewRosterEntry(db, {
        leagueId: LEAGUE,
        entryId: entryFor(db, LEAGUE, 300).id,
        action: "reject",
        reviewer: ADMIN,
      }),
      (err) => err.status === 409,
    );
  });

  it("a removed pending player can no longer be reviewed", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    const a = await db.addPlayer(BARCA, NEW_A);
    await trackPlayerAdded(db, { player: a, actorId: CAPTAIN.id });
    const entryId = entryFor(db, LEAGUE, a.id).id;
    await trackPlayerRemoved(db, { playerId: a.id, actorId: CAPTAIN.id });
    await assert.rejects(
      reviewRosterEntry(db, { leagueId: LEAGUE, entryId, action: "approve", reviewer: ADMIN }),
      (err) => err.status === 409 && err.message === ROSTER_ERRORS.ENTRY_REMOVED,
    );
  });

  it("a team that rejoins starts a fresh approved roster without duplicates", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    const a = await db.addPlayer(BARCA, NEW_A);
    await trackPlayerAdded(db, { player: a, actorId: CAPTAIN.id });
    // The team leaves (LeagueTeam row removed) and is invited again.
    db.tables.leagueTeam = db.tables.leagueTeam.filter((lt) => lt.teamId !== BARCA);
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);

    const entries = db.tables.leagueRosterEntry.filter((e) => e.leagueId === LEAGUE);
    assert.equal(entries.length, 8);
    assert.ok(entries.every((e) => e.status === ROSTER_STATUS.APPROVED && !e.removedAt));
  });
});

describe("players that reached a team without roster tracking", () => {
  let db;
  beforeEach(() => {
    db = seedWorld();
  });

  it("show up as new and pending, added by the captain", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    // Written by a backend without the roster tracking: no entry at all.
    const untracked = await db.addPlayer(BARCA, NEW_A);
    assert.equal(entryFor(db, LEAGUE, untracked.id), undefined);

    assert.equal(await reconcileLeagueRosters(db, { leagueId: LEAGUE }), 1);
    const entry = entryFor(db, LEAGUE, untracked.id);
    assert.equal(entry.origin, ROSTER_ORIGIN.ADDED);
    assert.equal(entry.status, ROSTER_STATUS.PENDING);
    assert.equal(entry.addedById, CAPTAIN.id);
    const change = db.tables.leagueRosterChange.find((c) => c.entryId === entry.id);
    assert.equal(change.type, ROSTER_CHANGE.PLAYER_ADDED);

    // Running again creates nothing.
    assert.equal(await reconcileLeagueRosters(db, { leagueId: LEAGUE }), 0);
    // And the player still cannot play until approved.
    assert.equal(
      await findRosterEventError(db, {
        match: officialMatch,
        event: { type: "GOAL", teamId: BARCA, playerId: untracked.id },
      }),
      ROSTER_ERRORS.PLAYER_NOT_APPROVED,
    );
  });

  it("count as initial when they were on the team before it joined", async () => {
    const early = await db.player.create({
      data: {
        teamId: BARCA,
        userId: NEW_B.id,
        firstName: NEW_B.firstName,
        lastName: NEW_B.lastName,
        createdAt: new Date("2026-01-01T00:00:00Z"),
      },
    });
    // The team joined without the snapshot (an older backend).
    await db.joinLeague(LEAGUE, BARCA);
    assert.equal(await reconcileLeagueRosters(db, { leagueId: LEAGUE, teamIds: [BARCA] }), 8);
    const entry = entryFor(db, LEAGUE, early.id);
    assert.equal(entry.origin, ROSTER_ORIGIN.INITIAL);
    assert.equal(entry.status, ROSTER_STATUS.APPROVED);
  });

  it("are left alone in finished leagues", async () => {
    await joinWithRoster(db, LEAGUE, BARCA, CAPTAIN.id);
    db.tables.league.find((l) => l.id === LEAGUE).status = "FINISHED";
    await db.addPlayer(BARCA, NEW_A);
    assert.equal(await reconcileLeagueRosters(db, { leagueId: LEAGUE }), 0);
  });
});

describe("roster admin access", () => {
  function runAdminMiddleware(user) {
    let status = 200;
    let passed = false;
    const res = {
      status(code) {
        status = code;
        return this;
      },
      json() {
        return this;
      },
    };
    adminMiddleware({ user }, res, () => {
      passed = true;
    });
    return { status, passed };
  }

  it("12: normal users and captains cannot reach approval routes", () => {
    assert.deepEqual(runAdminMiddleware(CAPTAIN), { status: 403, passed: false });
    assert.deepEqual(runAdminMiddleware(ADMIN), { status: 200, passed: true });
  });

  it("12: an admin of another league cannot review", () => {
    const verdict = checkReview({
      entry: { status: "PENDING_APPROVAL", removedAt: null, addedById: CAPTAIN.id },
      action: "approve",
      reviewer: OTHER_ADMIN,
      league: { createdById: ADMIN.id },
      team: { captainId: CAPTAIN.id },
    });
    assert.equal(verdict.status, 403);
    assert.equal(verdict.error, ROSTER_ERRORS.NOT_LEAGUE_ADMIN);
  });

  it("rejects unknown review actions", () => {
    assert.equal(checkReview({ action: "delete" }).status, 400);
  });
});
