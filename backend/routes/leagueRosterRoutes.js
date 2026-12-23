import express from "express";
import {
  approveRosterEntry,
  getLeagueRosters,
  getMatchRosters,
  getRosterEntry,
  getTeamRoster,
  rejectRosterEntry,
} from "../controllers/leagueRosterController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminMiddleware } from "../middlewares/adminMiddleware.js";
import { permissionMiddleware } from "../middlewares/permissionMiddleware.js";

// League roster tracking: Admin Panel only. Each handler also checks that the
// admin created the league, so another league's admin is refused too.
const router = express.Router();

router.get(
  "/leagues/:leagueId/rosters",
  authMiddleware,
  adminMiddleware,
  getLeagueRosters,
);
router.get(
  "/leagues/:leagueId/teams/:teamId/roster",
  authMiddleware,
  adminMiddleware,
  getTeamRoster,
);
router.get(
  "/leagues/:leagueId/roster-entries/:entryId",
  authMiddleware,
  adminMiddleware,
  getRosterEntry,
);
router.post(
  "/leagues/:leagueId/roster-entries/:entryId/approve",
  authMiddleware,
  adminMiddleware,
  permissionMiddleware("football", "update"),
  approveRosterEntry,
);
router.post(
  "/leagues/:leagueId/roster-entries/:entryId/reject",
  authMiddleware,
  adminMiddleware,
  permissionMiddleware("football", "update"),
  rejectRosterEntry,
);
router.get(
  "/matches/:matchId/rosters",
  authMiddleware,
  adminMiddleware,
  getMatchRosters,
);

export default router;
