import express from "express";
import {
  deletePlayer,
  getPlayerProfile,
} from "../controllers/playerController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { rejectAdmin } from "../middlewares/roleMiddleware.js";
import { adminMiddleware } from "../middlewares/adminMiddleware.js";
import { permissionMiddleware } from "../middlewares/permissionMiddleware.js";

const router = express.Router();

router.get("/players/:playerId", authMiddleware, rejectAdmin, getPlayerProfile);

router.delete(
  "/leagues/:leagueId/teams/:teamId/players/:playerId",
  authMiddleware,
  adminMiddleware,
  permissionMiddleware("football", "update"),
  deletePlayer,
);

export default router;
