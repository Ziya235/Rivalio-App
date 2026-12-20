import type { Match } from "../types/match";

/**
 * Who won a finished match. A level playoff match is decided by the admin's
 * pick (penalties / extra time), so the score alone is not enough.
 */
export function winnerSide(match: Match): "home" | "away" | null {
  if (match.status !== "FINISHED") return null;
  if (match.homeScore !== match.awayScore) return match.homeScore > match.awayScore ? "home" : "away";
  if (match.winnerTeamId === match.homeTeamId) return "home";
  if (match.winnerTeamId === match.awayTeamId) return "away";
  return null;
}

/** Winner of a level match, or null when the score already tells it. */
export function pickedWinnerName(match: Match): string | null {
  const side = match.homeScore === match.awayScore ? winnerSide(match) : null;
  return side ? (side === "home" ? match.homeTeam : match.awayTeam).name : null;
}
