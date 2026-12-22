import express from "express";
import {
  cancelChallenge,
  cancelChallengeRequest,
  createChallenge,
  listMyChallengeNotifications,
  listChallenges,
  requestChallenge,
  respondChallengeRequest,
} from "../controllers/challengeController.js";
import {
  cancelPlayerSearchRequest,
  createFriendly,
  createPlayerSearch,
  listMyPlayerSearchNotifications,
  listPlayerSearches,
  requestJoinPlayerSearch,
  respondPlayerSearchRequest,
  cancelPlayerSearch,
} from "../controllers/playerSearchController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { rejectAdmin } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.get("/challenges", authMiddleware, rejectAdmin, listChallenges);
router.get(
  "/me/challenge-notifications",
  authMiddleware,
  rejectAdmin,
  listMyChallengeNotifications,
);
router.post("/challenges", authMiddleware, rejectAdmin, createChallenge);
router.post("/challenges/:challengeId/requests", authMiddleware, rejectAdmin, requestChallenge);
router.post(
  "/challenge-requests/:requestId/respond",
  authMiddleware,
  rejectAdmin,
  respondChallengeRequest,
);
router.post(
  "/challenge-requests/:requestId/cancel",
  authMiddleware,
  rejectAdmin,
  cancelChallengeRequest,
);
router.delete("/challenges/:challengeId", authMiddleware, rejectAdmin, cancelChallenge);

router.get("/player-searches", authMiddleware, rejectAdmin, listPlayerSearches);
router.get(
  "/me/player-search-notifications",
  authMiddleware,
  rejectAdmin,
  listMyPlayerSearchNotifications,
);
router.post("/player-searches", authMiddleware, rejectAdmin, createPlayerSearch);
router.delete("/player-searches/:searchId", authMiddleware, rejectAdmin, cancelPlayerSearch);
router.post("/friendlies", authMiddleware, rejectAdmin, createFriendly);
router.post(
  "/player-searches/:searchId/requests",
  authMiddleware,
  rejectAdmin,
  requestJoinPlayerSearch,
);
router.post(
  "/player-search-requests/:requestId/respond",
  authMiddleware,
  rejectAdmin,
  respondPlayerSearchRequest,
);
router.post(
  "/player-search-requests/:requestId/cancel",
  authMiddleware,
  rejectAdmin,
  cancelPlayerSearchRequest,
);

export default router;
