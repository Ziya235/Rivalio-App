import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import jwt from "jsonwebtoken";

import {
  VISIBLE_USER_WHERE,
  canViewUserProfile,
  isAdminUser,
} from "../utils/roleAccess.js";
import { rejectAdmin } from "../middlewares/roleMiddleware.js";

const ADMIN = { id: 1, role: "ADMIN" };
const OTHER_ADMIN = { id: 2, role: "ADMIN" };
const USER = { id: 10, role: "USER" };
const OTHER_USER = { id: 11, role: "USER" };

describe("role helpers", () => {
  it("recognises admins", () => {
    assert.equal(isAdminUser(ADMIN), true);
    assert.equal(isAdminUser(USER), false);
    assert.equal(isAdminUser(null), false);
  });

  it("filters admins out of user-facing queries", () => {
    assert.deepEqual(VISIBLE_USER_WHERE, { role: { not: "ADMIN" } });
  });

  it("lets users see users, and admins only themselves", () => {
    assert.equal(canViewUserProfile(USER, OTHER_USER), true);
    assert.equal(canViewUserProfile(USER, USER), true);
    assert.equal(canViewUserProfile(USER, ADMIN), false);
    assert.equal(canViewUserProfile(ADMIN, ADMIN), true);
    assert.equal(canViewUserProfile(ADMIN, USER), false);
    assert.equal(canViewUserProfile(ADMIN, OTHER_ADMIN), false);
    assert.equal(canViewUserProfile(null, USER), false);
  });
});

function runMiddleware(user) {
  let status = 200;
  let body = null;
  let passed = false;
  const res = {
    status(code) {
      status = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };
  rejectAdmin({ user }, res, () => {
    passed = true;
  });
  return { status, body, passed };
}

describe("rejectAdmin middleware", () => {
  it("passes normal users through", () => {
    assert.equal(runMiddleware(USER).passed, true);
  });

  it("answers 403 to admins", () => {
    const result = runMiddleware(ADMIN);
    assert.equal(result.passed, false);
    assert.equal(result.status, 403);
    assert.equal(result.body.success, false);
  });

  it("answers 401 when no user is attached", () => {
    const result = runMiddleware(null);
    assert.equal(result.passed, false);
    assert.equal(result.status, 401);
  });
});

// —— HTTP: the real routers, with only the auth user lookup stubbed ——

process.env.DATABASE_URL = "postgresql://test:test@127.0.0.1:5432/test";
process.env.JWT_SECRET = "role-access-test-secret";

const { default: express } = await import("express");
const { prisma } = await import("../config/db.js");
const routes = {
  leagueGet: (await import("../routes/leagueGetRoutes.js")).default,
  team: (await import("../routes/teamRoutes.js")).default,
  player: (await import("../routes/playerRoutes.js")).default,
  match: (await import("../routes/matchRoutes.js")).default,
  social: (await import("../routes/socialMatchRoutes.js")).default,
  user: (await import("../routes/userRoutes.js")).default,
  friend: (await import("../routes/friendRoutes.js")).default,
  conversation: (await import("../routes/conversationRoutes.js")).default,
  champPublic: (await import("../routes/championshipPublicRoutes.js")).default,
};

const accounts = new Map(
  [ADMIN, USER].map((account) => [
    account.id,
    {
      ...account,
      username: `u${account.id}`,
      firstName: "Test",
      lastName: "User",
      permissions: [],
    },
  ]),
);

// authMiddleware only needs prisma.user.findUnique; everything rejected below
// is rejected before a controller runs, so no other query is made.
const stubUser = {
  findUnique: async ({ where }) => accounts.get(where.id) ?? null,
  count: async ({ where }) =>
    where.id.in.filter((id) => accounts.has(id) && accounts.get(id).role !== "ADMIN")
      .length,
};
Object.defineProperty(prisma, "user", { value: stubUser, configurable: true });

const app = express();
app.use(express.json());
app.use("/api/leagues", routes.leagueGet);
app.use("/api", routes.team);
app.use("/api", routes.player);
app.use("/api", routes.match);
app.use("/api", routes.social);
app.use("/api/users", routes.user);
app.use("/api/friends", routes.friend);
app.use("/api/conversations", routes.conversation);
app.use("/api/championships/public", routes.champPublic);

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server?.close());

const tokenFor = (account) => jwt.sign({ userId: account.id }, process.env.JWT_SECRET);

async function call(method, path, account) {
  const headers = { "Content-Type": "application/json" };
  if (account) headers.Authorization = `Bearer ${tokenFor(account)}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: method === "GET" ? undefined : "{}",
  });
  return res.status;
}

describe("guest API access", () => {
  const guestBlocked = [
    ["GET", "/api/leagues"],
    ["GET", "/api/leagues/1"],
    ["GET", "/api/leagues/1/standings"],
    ["GET", "/api/leagues/1/teams/1"],
    ["GET", "/api/leagues/1/matches"],
    ["GET", "/api/matches/1"],
    ["GET", "/api/teams"],
    ["GET", "/api/teams/1"],
    ["GET", "/api/players/1"],
    ["GET", "/api/challenges"],
    ["GET", "/api/users/1"],
    ["GET", "/api/friends"],
    ["GET", "/api/conversations"],
    ["GET", "/api/championships/public"],
  ];

  for (const [method, path] of guestBlocked) {
    it(`${method} ${path} -> 401`, async () => {
      assert.equal(await call(method, path, null), 401);
    });
  }
});

describe("admin is refused player and social APIs", () => {
  const adminBlocked = [
    ["POST", "/api/teams"],
    ["POST", "/api/teams/1/players/by-username"],
    ["POST", "/api/teams/1/player-invites"],
    ["DELETE", "/api/teams/1/players/1"],
    ["POST", "/api/team-player-invites/1/respond"],
    ["POST", "/api/team-invites/1/respond"],
    ["POST", "/api/leagues/1/join-requests"],
    ["POST", "/api/championships/1/join-requests"],
    ["GET", "/api/challenges"],
    ["POST", "/api/challenges"],
    ["POST", "/api/challenges/1/requests"],
    ["POST", "/api/challenge-requests/1/respond"],
    ["POST", "/api/player-searches"],
    ["POST", "/api/player-searches/1/requests"],
    ["POST", "/api/friendlies"],
    ["GET", "/api/players/1"],
    ["GET", "/api/users/search?q=a"],
    ["GET", "/api/users/10"],
    ["GET", "/api/friends"],
    ["POST", "/api/friends/requests"],
    ["PATCH", "/api/friends/requests/1/accept"],
    ["GET", "/api/conversations"],
    ["POST", "/api/conversations/direct/10"],
    ["GET", "/api/conversations/1/messages"],
    ["GET", "/api/championships/public"],
  ];

  for (const [method, path] of adminBlocked) {
    it(`${method} ${path} -> 403`, async () => {
      assert.equal(await call(method, path, ADMIN), 403);
    });
  }
});

/** Middleware names on the matching route, to check wiring without a database. */
function chainFor(router, method, path) {
  const layer = router.stack.find(
    (item) => item.route?.path === path && item.route.methods[method.toLowerCase()],
  );
  assert.ok(layer, `route ${method} ${path} exists`);
  const routerLevel = router.stack.filter((item) => !item.route).map((item) => item.name);
  return [...routerLevel, ...layer.route.stack.map((item) => item.name)];
}

describe("Admin Panel routes stay open to admins", () => {
  const panelRoutes = [
    [routes.leagueGet, "GET", "/"],
    [routes.leagueGet, "GET", "/:leagueId"],
    [routes.leagueGet, "GET", "/:leagueId/teams/:teamId"],
    [routes.match, "GET", "/matches/:matchId"],
    [routes.match, "GET", "/leagues/:leagueId/matches"],
    [routes.team, "GET", "/teams"],
    [routes.team, "GET", "/teams/:teamId"],
    [routes.team, "POST", "/uploads/image"],
    [routes.team, "POST", "/league-join-requests/:requestId/respond"],
    [routes.team, "POST", "/championship-join-requests/:requestId/respond"],
  ];

  for (const [router, method, path] of panelRoutes) {
    it(`${method} ${path} requires a login but not a non-admin`, () => {
      const chain = chainFor(router, method, path);
      assert.ok(chain.includes("authMiddleware"));
      assert.ok(!chain.includes("rejectAdmin"));
    });
  }
});

describe("normal users keep the player and social APIs", () => {
  const userRoutes = [
    ["POST", "/api/teams"],
    ["POST", "/api/challenges"],
    ["POST", "/api/friends/requests"],
    ["POST", "/api/conversations/direct/11"],
    ["GET", "/api/users/11"],
  ];

  // These reach the controller, which then fails on the stubbed database;
  // what matters is that the role gate let the user through.
  for (const [method, path] of userRoutes) {
    it(`${method} ${path} passes the role gate`, async () => {
      const status = await call(method, path, USER);
      assert.notEqual(status, 401);
      assert.notEqual(status, 403);
    });
  }
});

describe("admins are invisible to normal users", () => {
  it("opening an admin's profile URL -> 404", async () => {
    assert.equal(await call("GET", `/api/users/${ADMIN.id}`, USER), 404);
  });

  it("friend request to an admin -> 404", async () => {
    const res = await fetch(`${baseUrl}/api/friends/requests`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenFor(USER)}`,
      },
      body: JSON.stringify({ receiverId: ADMIN.id }),
    });
    assert.equal(res.status, 404);
  });

  it("messaging an admin -> 404", async () => {
    assert.equal(await call("POST", `/api/conversations/direct/${ADMIN.id}`, USER), 404);
  });

  it("friendship status of an admin -> 404", async () => {
    assert.equal(await call("GET", `/api/friends/status/${ADMIN.id}`, USER), 404);
  });
});
