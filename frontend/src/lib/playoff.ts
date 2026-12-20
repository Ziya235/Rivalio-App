import type { Match } from "../types/match";

/** A level championship playoff match, where the score alone gives no winner. */
export function isDrawnPlayoff(match: Match): boolean {
  return (
    Boolean(match.championshipId) &&
    Boolean(match.stage) &&
    match.stage !== "GROUP_STAGE" &&
    match.homeScore === match.awayScore
  );
}

/** Name of the team that won a finished, level playoff match, if picked. */
export function penaltyWinnerName(match: Match): string | null {
  if (match.status !== "FINISHED" || !isDrawnPlayoff(match)) return null;
  if (match.winnerTeamId === match.homeTeamId) return match.homeTeam.name;
  if (match.winnerTeamId === match.awayTeamId) return match.awayTeam.name;
  return null;
}
