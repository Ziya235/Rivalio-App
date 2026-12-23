import { prisma } from "../config/db.js";
import { parsePositiveInt } from "../utils/helpers.js";
import { isOfficialLeagueMatch } from "../utils/leagueRosterPolicy.js";
import {
  ROSTER_TX_OPTIONS,
  RosterError,
  ensureLeagueRosters,
  loadLeagueRosters,
  loadRosterEntry,
  loadTeamRoster,
  reviewRosterEntry,
} from "../services/leagueRosterService.js";

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

/** Roster data is for the league's own admin only. */
const assertLeagueOwner = async (req, res, leagueId) => {
  if (!leagueId) {
    fail(res, 400, "Invalid league id");
    return null;
  }
  const league = await prisma.league.findUnique({
    where: { id: leagueId },
    select: { id: true, name: true, status: true, createdById: true },
  });
  if (!league) {
    fail(res, 404, "League not found");
    return null;
  }
  if (league.createdById !== req.user.id) {
    fail(res, 403, "You can only manage your own league");
    return null;
  }
  return league;
};

const handleError = (res, error, where) => {
  if (error instanceof RosterError) {
    return fail(res, error.status, error.message);
  }
  console.log(`Error in ${where}:`, error);
  return fail(res, 500, "Internal server error");
};

/** GET /api/leagues/:leagueId/rosters — every team with its league roster. */
export const getLeagueRosters = async (req, res) => {
  try {
    const leagueId = parsePositiveInt(req.params.leagueId);
    const league = await assertLeagueOwner(req, res, leagueId);
    if (!league) return;

    await ensureLeagueRosters(prisma, { leagueId });
    const teams = await loadLeagueRosters(prisma, leagueId);
    return res.status(200).json({
      success: true,
      data: {
        league: { id: league.id, name: league.name, status: league.status },
        teams,
      },
    });
  } catch (error) {
    return handleError(res, error, "getLeagueRosters");
  }
};

/** GET /api/leagues/:leagueId/teams/:teamId/roster — roster and history. */
export const getTeamRoster = async (req, res) => {
  try {
    const leagueId = parsePositiveInt(req.params.leagueId);
    const teamId = parsePositiveInt(req.params.teamId);
    const league = await assertLeagueOwner(req, res, leagueId);
    if (!league) return;
    if (!teamId) return fail(res, 400, "Invalid team id");

    const membership = await prisma.leagueTeam.findUnique({
      where: { leagueId_teamId: { leagueId, teamId } },
      select: { joinedAt: true },
    });
    if (!membership) return fail(res, 404, "Team not found in this league");

    await ensureLeagueRosters(prisma, { leagueId, teamIds: [teamId] });
    const roster = await loadTeamRoster(prisma, { leagueId, teamId });
    return res.status(200).json({
      success: true,
      data: { leagueId, teamId, joinedAt: membership.joinedAt, ...roster },
    });
  } catch (error) {
    return handleError(res, error, "getTeamRoster");
  }
};

/** GET /api/leagues/:leagueId/roster-entries/:entryId — review details. */
export const getRosterEntry = async (req, res) => {
  try {
    const leagueId = parsePositiveInt(req.params.leagueId);
    const entryId = parsePositiveInt(req.params.entryId);
    const league = await assertLeagueOwner(req, res, leagueId);
    if (!league) return;
    if (!entryId) return fail(res, 400, "Invalid roster entry id");

    const entry = await loadRosterEntry(prisma, { leagueId, entryId });
    if (!entry) return fail(res, 404, "Heyət qeydi tapılmadı");
    return res.status(200).json({ success: true, data: entry });
  } catch (error) {
    return handleError(res, error, "getRosterEntry");
  }
};

const reviewHandler = (action) => async (req, res) => {
  try {
    const leagueId = parsePositiveInt(req.params.leagueId);
    const entryId = parsePositiveInt(req.params.entryId);
    const league = await assertLeagueOwner(req, res, leagueId);
    if (!league) return;
    if (!entryId) return fail(res, 400, "Invalid roster entry id");

    const entry = await prisma.$transaction(
      (tx) =>
        reviewRosterEntry(tx, { leagueId, entryId, action, reviewer: req.user }),
      ROSTER_TX_OPTIONS,
    );
    return res.status(200).json({
      success: true,
      message: action === "approve" ? "Oyunçu təsdiqləndi" : "Oyunçu rədd edildi",
      data: entry,
    });
  } catch (error) {
    return handleError(res, error, `${action}RosterEntry`);
  }
};

/** POST /api/leagues/:leagueId/roster-entries/:entryId/approve */
export const approveRosterEntry = reviewHandler("approve");

/** POST /api/leagues/:leagueId/roster-entries/:entryId/reject */
export const rejectRosterEntry = reviewHandler("reject");

/** GET /api/matches/:matchId/rosters — both teams' league rosters. */
export const getMatchRosters = async (req, res) => {
  try {
    const matchId = parsePositiveInt(req.params.matchId);
    if (!matchId) return fail(res, 400, "Invalid match id");

    const match = await prisma.match.findUnique({
      where: { id: matchId },
      select: {
        id: true,
        leagueId: true,
        matchType: true,
        homeTeamId: true,
        awayTeamId: true,
        league: { select: { createdById: true } },
        homeTeam: { select: { id: true, name: true, shortName: true, logo: true } },
        awayTeam: { select: { id: true, name: true, shortName: true, logo: true } },
      },
    });
    if (!match) return fail(res, 404, "Match not found");
    if (!match.leagueId) {
      return fail(res, 400, "Liqa heyəti yalnız liqa oyunları üçün var");
    }
    if (match.league?.createdById !== req.user.id) {
      return fail(res, 403, "You can only manage matches in your own league");
    }

    await ensureLeagueRosters(prisma, {
      leagueId: match.leagueId,
      teamIds: [match.homeTeamId, match.awayTeamId],
    });
    const [home, away] = await Promise.all(
      [match.homeTeam, match.awayTeam].map(async (team) => ({
        team,
        ...(await loadTeamRoster(prisma, {
          leagueId: match.leagueId,
          teamId: team.id,
          withHistory: false,
        })),
      })),
    );

    return res.status(200).json({
      success: true,
      data: {
        matchId: match.id,
        leagueId: match.leagueId,
        official: isOfficialLeagueMatch(match),
        home,
        away,
      },
    });
  } catch (error) {
    return handleError(res, error, "getMatchRosters");
  }
};
