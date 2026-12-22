import { ADMIN_FORBIDDEN_MESSAGE, isAdminUser } from "../utils/roleAccess.js";

/**
 * Use after authMiddleware on player and social routes (teams, challenges,
 * friends, chat, other users' profiles). Admins get 403; the Admin Panel's
 * own routes never use this.
 */
export const rejectAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
  if (isAdminUser(req.user)) {
    return res.status(403).json({ success: false, message: ADMIN_FORBIDDEN_MESSAGE });
  }
  next();
};
