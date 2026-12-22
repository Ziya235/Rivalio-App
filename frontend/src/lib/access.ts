import type { User } from '../types/auth.ts'

/**
 * Who is looking at the user-facing app. The Admin Panel (/admin) has its own
 * rules in AdminLayout and is not covered here.
 *
 *  - guest: Main, Sport, FAQ, About, Login, Register.
 *  - user:  everything.
 *  - admin: the guest pages plus their own profile; no player or social pages.
 */
export type AccessRole = 'guest' | 'user' | 'admin'

/**
 * public:  anyone.
 * account: any signed-in account, admins included (the own profile page).
 * player:  signed-in normal users only (leagues, teams, challenges, chat, people).
 */
export type RouteAccess = 'public' | 'account' | 'player'

export type AccessDecision = 'allow' | 'login' | 'deny'

export function accessRole(user: Pick<User, 'role'> | null | undefined): AccessRole {
  if (!user) return 'guest'
  return user.role === 'ADMIN' ? 'admin' : 'user'
}

export function routeDecision(access: RouteAccess, role: AccessRole): AccessDecision {
  if (access === 'public') return 'allow'
  if (role === 'guest') return 'login'
  if (access === 'player' && role === 'admin') return 'deny'
  return 'allow'
}

/** Player and social features (teams, challenges, friends, chat) are for normal users only. */
export const canUsePlayerFeatures = (role: AccessRole) => role === 'user'
