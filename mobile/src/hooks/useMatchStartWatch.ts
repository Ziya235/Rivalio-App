import { useEffect, useState } from "react";
import { startWatchDelay, startWatchRemaining } from "../utils/matchStartWatch";

// setTimeout overflows above ~24.8 days; a page open that long just re-checks on refresh.
const MAX_TIMER_MS = 24 * 60 * 60_000;

/** True while a SCHEDULED match is inside its kick-off window (see matchStartWatch). */
export function useMatchStartWatch(match: { status: string; scheduledAt?: string | null } | null | undefined): boolean {
  const status = match?.status;
  const scheduledAt = match?.scheduledAt ?? null;
  const [watching, setWatching] = useState(false);

  useEffect(() => {
    const target = status ? { status, scheduledAt } : null;
    const delay = startWatchDelay(target, Date.now());
    if (delay == null || delay > MAX_TIMER_MS) {
      setWatching(false);
      return;
    }
    let stopTimer: ReturnType<typeof setTimeout> | null = null;
    const begin = () => {
      setWatching(true);
      stopTimer = setTimeout(() => setWatching(false), Math.min(startWatchRemaining(target, Date.now()), MAX_TIMER_MS));
    };
    const startTimer = delay > 0 ? setTimeout(begin, delay) : null;
    if (delay === 0) begin();
    return () => {
      if (startTimer) clearTimeout(startTimer);
      if (stopTimer) clearTimeout(stopTimer);
    };
  }, [status, scheduledAt]);

  return watching;
}
