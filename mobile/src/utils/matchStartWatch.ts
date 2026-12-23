/**
 * A scheduled match turns LIVE only when the admin presses "Oyunu başlat"
 * (the backend has no automatic start and emits no socket event for it), so a
 * match page left open must look again around kick-off. It does so only in a
 * window near the scheduled time instead of polling all day.
 */
export const START_WATCH_LEAD_MS = 15 * 60_000; // start looking 15 min early (admins may start a bit early)
export const START_WATCH_WINDOW_MS = 3 * 60 * 60_000; // ...until 3 h after kick-off
export const START_WATCH_INTERVAL_MS = 30_000;
export const LIVE_POLL_INTERVAL_MS = 12_000;

type WatchedMatch = { status: string; scheduledAt?: string | null };

/** Milliseconds until the page should start checking: 0 = now, null = never (any more). */
export function startWatchDelay(match: WatchedMatch | null | undefined, nowMs: number): number | null {
  if (!match || match.status !== "SCHEDULED" || !match.scheduledAt) return null;
  const kickoff = Date.parse(match.scheduledAt);
  if (Number.isNaN(kickoff)) return null;
  if (nowMs >= kickoff + START_WATCH_WINDOW_MS) return null;
  return Math.max(0, kickoff - START_WATCH_LEAD_MS - nowMs);
}

/** Milliseconds until the watch window closes (only meaningful while watching). */
export function startWatchRemaining(match: WatchedMatch | null | undefined, nowMs: number): number {
  if (!match?.scheduledAt) return 0;
  return Math.max(0, Date.parse(match.scheduledAt) + START_WATCH_WINDOW_MS - nowMs);
}
