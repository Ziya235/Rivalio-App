import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildGroupPlayoffPlan,
  groupLetterFromName,
  pickGroupsTopTwo,
} from "../utils/championshipBracket.js";

const row = (teamId, points = 2) => ({
  teamId,
  points,
  goalDiff: 0,
  goalsFor: 0,
  won: 0,
  team: { name: `T${teamId}` },
});
const group = (name, ...standings) => ({ groupName: name, standings });

function tiesOf(fn) {
  try {
    fn();
  } catch (error) {
    assert.equal(error.code, "PLAYOFF_TIE");
    return error.ties.map((tie) => tie.teams.map((t) => t.teamId));
  }
  return null;
}

/** The admin client: confirms every reported tie until the playoff starts. */
function resolve(blocks, choose) {
  const orders = [];
  for (let step = 1; step <= 5; step++) {
    const start = () => {
      const picks = pickGroupsTopTwo(blocks, orders);
      return buildGroupPlayoffPlan(
        picks.map((pick, i) => ({ ...pick, letter: "ABCD"[i], name: blocks[i].groupName })),
        { tieOrders: orders },
      );
    };
    const ties = tiesOf(start);
    if (!ties) return { plan: start(), picks: pickGroupsTopTwo(blocks, orders), step };
    orders.push(...ties.map(choose));
  }
  throw new Error("tie-break never finishes");
}

describe("playoff tie-breaks", () => {
  it("reports every tied team of every group at once", () => {
    const blocks = [group("Qrup A", row(1), row(2), row(3)), group("Qrup B", row(4), row(5))];
    assert.deepEqual(tiesOf(() => pickGroupsTopTwo(blocks)), [[1, 2, 3], [4, 5]]);
  });

  it("starts after a single confirmation with two groups", () => {
    const blocks = [group("Qrup A", row(1), row(2), row(3)), group("Qrup B", row(4), row(5), row(6))];
    const { picks, step } = resolve(blocks, (ids) => [...ids].reverse());
    assert.equal(step, 2);
    assert.deepEqual(picks.map((p) => [p.first.teamId, p.second.teamId]), [[3, 2], [6, 5]]);
  });

  it("keeps group orders when three groups also tie with each other", () => {
    const blocks = [
      group("Qrup A", row(1), row(2)),
      group("Qrup B", row(3), row(4)),
      group("Qrup C", row(5), row(6)),
    ];
    const { plan, picks, step } = resolve(blocks, (ids) => [...ids].reverse());
    assert.equal(step, 3);
    assert.deepEqual(picks.map((p) => p.first.teamId), [2, 4, 6]);
    assert.deepEqual(plan.seeds.map((s) => s.teamId), [6, 4, 2, 5, 3, 1]);
  });

  it("accepts the single flat order older clients send", () => {
    const blocks = [group("Qrup A", row(1), row(2), row(3)), group("Qrup B", row(4), row(5))];
    const picks = pickGroupsTopTwo(blocks, [3, 1, 2, 5, 4]);
    assert.deepEqual(picks.map((p) => [p.first.teamId, p.second.teamId]), [[3, 1], [5, 4]]);
  });

  it("ignores ties below second place", () => {
    const blocks = [group("Qrup A", row(1, 9), row(2, 6), row(3), row(4))];
    assert.equal(tiesOf(() => pickGroupsTopTwo(blocks)), null);
  });

  it("asks only about the teams tied for second place", () => {
    const blocks = [group("Qrup A", row(1, 9), row(2), row(3), row(4))];
    assert.deepEqual(tiesOf(() => pickGroupsTopTwo(blocks)), [[2, 3, 4]]);
  });

  it("reads the group letter from old and new names", () => {
    assert.equal(groupLetterFromName("Group B"), "B");
    assert.equal(groupLetterFromName("Qrup C"), "C");
  });
});
