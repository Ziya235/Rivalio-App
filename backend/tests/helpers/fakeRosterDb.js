/**
 * A small in-memory stand-in for the Prisma models the roster service uses,
 * so the roster flows can be tested without a database. It supports only the
 * query shapes leagueRosterService.js sends.
 */

const matchValue = (value, cond) => {
  if (cond === null) return value === null || value === undefined;
  if (cond instanceof Date) return value?.getTime?.() === cond.getTime();
  if (typeof cond === "object") {
    if ("in" in cond) return cond.in.includes(value);
    if ("notIn" in cond) return value != null && !cond.notIn.includes(value);
    if ("not" in cond) return cond.not === null ? value != null : value !== cond.not;
  }
  return value === cond;
};

const matches = (row, where = {}) =>
  Object.entries(where).every(([key, cond]) => {
    if (key === "OR") return cond.some((w) => matches(row, w));
    if (key === "leagueId_teamId_playerId") return matches(row, cond);
    if (key === "leagueId_teamId") return matches(row, cond);
    return matchValue(row[key], cond);
  });

export function createFakeDb({ users = [], leagues = [], teams = [], players = [], leagueTeams = [] } = {}) {
  const tables = {
    user: users.map((u) => ({ ...u })),
    league: leagues.map((l) => ({ ...l })),
    team: teams.map((t) => ({ ...t })),
    player: players.map((p) => ({ ...p })),
    leagueTeam: leagueTeams.map((lt) => ({ joinedAt: new Date(), ...lt })),
    leagueRosterEntry: [],
    leagueRosterChange: [],
  };
  const ids = { player: 1000, leagueRosterEntry: 0, leagueRosterChange: 0, leagueTeam: 500 };

  const byId = (table, id) => tables[table].find((row) => row.id === id) ?? null;

  const relations = {
    leagueTeam: {
      league: (row) => byId("league", row.leagueId),
      team: (row) => byId("team", row.teamId),
    },
    leagueRosterEntry: {
      league: (row) => byId("league", row.leagueId),
      team: (row) => byId("team", row.teamId),
      user: (row) => byId("user", row.userId),
      addedBy: (row) => byId("user", row.addedById),
      reviewedBy: (row) => byId("user", row.reviewedById),
      removedBy: (row) => byId("user", row.removedById),
      changes: (row) => tables.leagueRosterChange.filter((c) => c.entryId === row.id),
    },
    leagueRosterChange: {
      actor: (row) => byId("user", row.actorId),
    },
  };

  const project = (table, row, select) => {
    if (!row) return null;
    if (!select) return { ...row };
    const out = {};
    for (const [key, spec] of Object.entries(select)) {
      if (!spec) continue;
      const rel = relations[table]?.[key];
      if (rel) {
        const value = rel(row);
        const inner = spec === true ? null : spec.select;
        out[key] = Array.isArray(value)
          ? value.map((v) => project("x", v, inner))
          : project("x", value, inner);
      } else {
        out[key] = row[key];
      }
    }
    return out;
  };

  const assertUnique = (table, row) => {
    if (table !== "leagueRosterEntry" || row.playerId == null) return;
    const clash = tables.leagueRosterEntry.some(
      (other) =>
        other !== row &&
        other.leagueId === row.leagueId &&
        other.teamId === row.teamId &&
        other.playerId === row.playerId,
    );
    if (clash) {
      const error = new Error("Unique constraint failed");
      error.code = "P2002";
      throw error;
    }
  };

  const model = (table) => ({
    async findMany({ where, select, orderBy } = {}) {
      const rows = tables[table].filter((row) => matches(row, where));
      if (orderBy) rows.sort((a, b) => b.id - a.id);
      return rows.map((row) => project(table, row, select));
    },
    async findFirst({ where, select } = {}) {
      return project(table, tables[table].find((row) => matches(row, where)), select);
    },
    async findUnique({ where, select } = {}) {
      return project(table, tables[table].find((row) => matches(row, where)), select);
    },
    async create({ data, select }) {
      const row = { id: ++ids[table], createdAt: new Date(), ...data };
      tables[table].push(row);
      assertUnique(table, row);
      return project(table, row, select);
    },
    async createMany({ data }) {
      for (const item of data) {
        const row = { id: ++ids[table], createdAt: new Date(), ...item };
        tables[table].push(row);
        assertUnique(table, row);
      }
      return { count: data.length };
    },
    async update({ where, data, select }) {
      const row = tables[table].find((r) => matches(r, where));
      if (!row) throw new Error(`${table} not found`);
      Object.assign(row, data);
      assertUnique(table, row);
      return project(table, row, select);
    },
    async updateMany({ where, data }) {
      const rows = tables[table].filter((r) => matches(r, where));
      rows.forEach((row) => Object.assign(row, data));
      return { count: rows.length };
    },
    async delete({ where }) {
      const index = tables[table].findIndex((r) => matches(r, where));
      const [row] = tables[table].splice(index, 1);
      // Mirrors onDelete: SetNull on LeagueRosterEntry.playerId.
      if (table === "player") {
        tables.leagueRosterEntry
          .filter((e) => e.playerId === row.id)
          .forEach((e) => {
            e.playerId = null;
          });
      }
      return row;
    },
  });

  return {
    tables,
    player: model("player"),
    leagueTeam: model("leagueTeam"),
    leagueRosterEntry: model("leagueRosterEntry"),
    leagueRosterChange: model("leagueRosterChange"),
    /** Test helper: what addPlayerByUsername / invite acceptance write. */
    async addPlayer(teamId, user) {
      return this.player.create({
        data: {
          teamId,
          userId: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          position: null,
          shirtNumber: null,
          photo: null,
        },
      });
    },
    /** Test helper: what joining a league writes before the roster snapshot. */
    async joinLeague(leagueId, teamId) {
      return this.leagueTeam.create({ data: { leagueId, teamId, joinedAt: new Date() } });
    },
  };
}
