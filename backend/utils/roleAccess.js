/**
 * Access rules for the user-facing app, kept apart from the Admin Panel.
 *
 *  - Guest: no token. Only public pages; every /api route below auth answers 401.
 *  - User: full player and social features.
 *  - Admin: Admin Panel plus their own profile. No player or social features,
 *    and invisible to normal users (search, profiles, friends, chat, teams).
 *
 * The Admin Panel itself keeps using adminMiddleware / permissionMiddleware.
 */

export const ADMIN_ROLE = "ADMIN";

export const isAdminUser = (user) => user?.role === ADMIN_ROLE;

/** Prisma `where` fragment for users that normal users may see or interact with. */
export const VISIBLE_USER_WHERE = Object.freeze({ role: { not: ADMIN_ROLE } });

/**
 * Whether `viewer` may open the profile of `target` ({ id, role }).
 * Admins see only themselves; nobody else sees an admin.
 */
export const canViewUserProfile = (viewer, target) => {
  if (!viewer || !target) return false;
  if (viewer.id === target.id) return true;
  if (isAdminUser(viewer)) return false;
  return !isAdminUser(target);
};

export const ADMIN_FORBIDDEN_MESSAGE =
  "Admin accounts cannot use player or social features";

/** An error the services throw when the other side of an action is an admin. */
export const hiddenUserError = (message = "User not found") => {
  const error = new Error(message);
  error.status = 404;
  return error;
};
