import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ROSTER_TAG,
  groupHistory,
  isEligibleEntry,
  isNewEntry,
  isPendingEntry,
  personName,
  rosterTags,
} from "./rosterStatus.ts";
import type { RosterChange } from "../types/roster.ts";

const initial = { origin: "INITIAL", status: "APPROVED", removedAt: null } as const;
const pending = { origin: "ADDED", status: "PENDING_APPROVAL", removedAt: null } as const;
const approvedNew = { origin: "ADDED", status: "APPROVED", removedAt: null } as const;
const rejected = { origin: "ADDED", status: "REJECTED", removedAt: null } as const;
const removed = { origin: "INITIAL", status: "APPROVED", removedAt: "2026-12-01T10:00:00Z" } as const;

describe("roster badges", () => {
  it("marks initial players approved and later ones new", () => {
    assert.deepEqual(rosterTags(initial), ["APPROVED"]);
    assert.deepEqual(rosterTags(pending), ["NEW", "PENDING"]);
    assert.deepEqual(rosterTags(approvedNew), ["NEW", "APPROVED"]);
    assert.deepEqual(rosterTags(rejected), ["NEW", "REJECTED"]);
    assert.deepEqual(rosterTags(removed), ["REMOVED"]);
  });

  it("gives every tag a label and a colour", () => {
    assert.equal(ROSTER_TAG.NEW.label, "Yeni");
    assert.equal(ROSTER_TAG.PENDING.variant, "warning");
    assert.equal(ROSTER_TAG.REJECTED.variant, "danger");
    assert.equal(ROSTER_TAG.APPROVED.variant, "success");
  });

  it("lets only approved players on the roster play", () => {
    assert.equal(isEligibleEntry(initial), true);
    assert.equal(isEligibleEntry(approvedNew), true);
    assert.equal(isEligibleEntry(pending), false);
    assert.equal(isEligibleEntry(rejected), false);
    assert.equal(isEligibleEntry(removed), false);
    assert.equal(isPendingEntry(pending), true);
    assert.equal(isNewEntry(initial), false);
  });
});

describe("roster history", () => {
  const at = "2026-12-01T10:00:00.000Z";
  const change = (id: number, type: RosterChange["type"], createdAt = at): RosterChange => ({
    id,
    type,
    entryId: id,
    playerName: `Oyunçu ${id}`,
    createdAt,
    actor: null,
  });

  it("groups the initial registration into one line", () => {
    const items = groupHistory([
      change(9, "PLAYER_APPROVED", "2026-12-03T10:00:00.000Z"),
      change(8, "PLAYER_ADDED", "2026-12-02T10:00:00.000Z"),
      change(3, "INITIAL_REGISTRATION"),
      change(2, "INITIAL_REGISTRATION"),
      change(1, "INITIAL_REGISTRATION"),
    ]);
    assert.equal(items.length, 3);
    const last = items[2];
    assert.equal(last.kind, "initial");
    if (last.kind === "initial") assert.equal(last.names.length, 3);
  });

  it("names the system when no person acted", () => {
    assert.equal(personName(null), "Sistem");
    assert.equal(personName({ firstName: "Liqa", lastName: "Admin" }), "Liqa Admin");
  });
});
