import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isCompetitionClosed,
  resolveMatchWinner,
  winnerAfterScoreChange,
} from "../utils/matchEditPolicy.js";
import { MatchClockError, buildStatusUpdate } from "../utils/matchClock.js";
import {
  EVENT_ERRORS,
  checkEventPlayers,
  normalizeEventPlayers,
} from "../utils/matchEventPolicy.js";
import { isImageContent } from "../utils/imageContent.js";
import { cleanText, isKickoffTooSoon, isValidEmail } from "../utils/validation.js";

const semi = {
  championshipId: 1,
  stage: "SEMI_FINAL",
  status: "LIVE",
  homeTeamId: 10,
  awayTeamId: 20,
};

describe("playoff winner", () => {
  it("needs an explicit winner for a drawn playoff match", () => {
    assert.equal(resolveMatchWinner(semi, 1, 1).code, "PLAYOFF_NEED_WINNER");
    assert.equal(resolveMatchWinner(semi, 1, 1, 20).winnerTeamId, 20);
    assert.equal(resolveMatchWinner(semi, 1, 1, "10").winnerTeamId, 10);
    assert.ok(resolveMatchWinner(semi, 1, 1, 99).error);
  });

  it("takes the winner from a decisive score and rejects a contradicting pick", () => {
    assert.equal(resolveMatchWinner(semi, 2, 1).winnerTeamId, 10);
    assert.ok(resolveMatchWinner(semi, 2, 1, 20).error);
  });

  it("allows draws in the group stage and ignores non-championship matches", () => {
    const group = { ...semi, stage: "GROUP_STAGE" };
    assert.deepEqual(resolveMatchWinner(group, 1, 1), { winnerTeamId: null });
    assert.ok(resolveMatchWinner(group, 1, 1, 10).error);
    assert.deepEqual(
      resolveMatchWinner({ homeTeamId: 1, awayTeamId: 2 }, 1, 1),
      { winnerTeamId: undefined },
    );
  });

  it("blocks finishing a drawn playoff match until a winner is picked", () => {
    const now = new Date();
    const live = { ...semi, startedAt: new Date(now.getTime() - 90 * 60_000) };
    assert.throws(
      () =>
        buildStatusUpdate(live, "FINISHED", now, { homeScore: 0, awayScore: 0 }),
      (err) =>
        err instanceof MatchClockError && err.code === "PLAYOFF_NEED_WINNER",
    );
    const update = buildStatusUpdate(live, "FINISHED", now, {
      homeScore: 0,
      awayScore: 0,
      winnerTeamId: 20,
    });
    assert.equal(update.winnerTeamId, 20);
  });

  it("updates the winner when events change a finished match", () => {
    const drawn = { ...semi, homeScore: 1, awayScore: 1, winnerTeamId: null };
    assert.equal(winnerAfterScoreChange(drawn, 2, 1), 10);
    const shootout = { ...drawn, winnerTeamId: 20 };
    assert.equal(winnerAfterScoreChange(shootout, 1, 1), 20);
    const decided = { ...semi, homeScore: 2, awayScore: 1, winnerTeamId: 10 };
    assert.equal(winnerAfterScoreChange(decided, 1, 1), null);
  });

  it("knows when a competition is closed", () => {
    assert.ok(isCompetitionClosed({ kind: "league", leagueStatus: "FINISHED" }));
    assert.ok(!isCompetitionClosed({ kind: "league", leagueStatus: "ACTIVE" }));
  });
});

describe("match event players", () => {
  const players = [
    { id: 1, teamId: 10 },
    { id: 2, teamId: 10 },
    { id: 3, teamId: 20 },
    { id: 4, teamId: null },
  ];
  const check = (type, ids, extra = {}, otherEvents = []) =>
    checkEventPlayers({
      event: {
        type,
        minute: 30,
        teamId: 10,
        ...normalizeEventPlayers(type, ids),
        ...extra,
      },
      players,
      otherEvents,
    });

  it("accepts valid events", () => {
    assert.equal(check("GOAL", { playerId: 1, assistPlayerId: 2 }), null);
    assert.equal(check("SUBSTITUTION", { playerInId: 1, playerOutId: 2 }), null);
    assert.equal(check("NOTE", {}), null);
  });

  it("rejects players outside the team", () => {
    for (const playerId of [3, 4, 5]) {
      assert.equal(check("GOAL", { playerId }), EVENT_ERRORS.PLAYER_NOT_IN_TEAM);
    }
    assert.equal(
      check("GOAL", { playerId: 1, assistPlayerId: 3 }),
      EVENT_ERRORS.PLAYER_NOT_IN_TEAM,
    );
  });

  it("rejects self-assists and substituting a player for themselves", () => {
    assert.equal(
      check("GOAL", { playerId: 1, assistPlayerId: 1 }),
      EVENT_ERRORS.ASSIST_SELF,
    );
    assert.equal(
      check("SUBSTITUTION", { playerInId: 1, playerOutId: 1 }),
      EVENT_ERRORS.SUB_SAME_PLAYER,
    );
  });

  it("rejects events after a red card but not before it", () => {
    const red = [{ id: 1, type: "RED_CARD", minute: 20, playerId: 1 }];
    assert.equal(
      check("GOAL", { playerId: 1 }, {}, red),
      EVENT_ERRORS.PLAYER_SENT_OFF,
    );
    assert.equal(check("GOAL", { playerId: 1 }, { minute: 10 }, red), null);
    assert.equal(check("GOAL", { playerId: 2 }, {}, red), null);
  });
});

describe("input validation", () => {
  it("checks emails and blank names", () => {
    assert.ok(isValidEmail("a.b@mail.example.com"));
    for (const bad of ["notanemail", "a@b", "a b@c.az", "@c.az", ""]) {
      assert.ok(!isValidEmail(bad), bad);
    }
    assert.equal(cleanText("   "), "");
    assert.equal(cleanText(null), "");
  });

  it("rejects kickoffs in the past or within the hour", () => {
    const now = Date.now();
    assert.ok(isKickoffTooSoon(new Date(now - 1000), now));
    assert.ok(!isKickoffTooSoon(new Date(now + 61 * 60_000), now));
  });

  it("recognises images by content", () => {
    assert.ok(
      isImageContent(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]),
      ),
    );
    assert.ok(isImageContent(Buffer.from("RIFF1234WEBPVP8 ")));
    assert.ok(!isImageContent(Buffer.from("<script>alert(1)")));
    assert.ok(!isImageContent(Buffer.alloc(0)));
  });
});
