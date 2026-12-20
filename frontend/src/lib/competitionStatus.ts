import type { ChampionshipStatus } from "../types/championship";
import type { League } from "../types/league";

export type CompetitionPhase = "PLANNED" | "ONGOING" | "FINISHED";

export const COMPETITION_PHASE_LABEL: Record<CompetitionPhase, string> = {
  PLANNED: "Planlaşdırılır",
  ONGOING: "Davam edir",
  FINISHED: "Başa çatıb",
};

export function championshipPhase(status: ChampionshipStatus): CompetitionPhase {
  if (status === "COMPLETED" || status === "FINISHED" || status === "CANCELLED") {
    return "FINISHED";
  }
  if (status === "GROUP_STAGE" || status === "PLAYOFF" || status === "REGISTRATION") {
    return "ONGOING";
  }
  return "PLANNED";
}

export function leaguePhase(status: League["status"]): CompetitionPhase {
  if (status === "ACTIVE") return "ONGOING";
  if (status === "FINISHED" || status === "CANCELLED") return "FINISHED";
  return "PLANNED";
}

export function championshipStatusLabel(status: ChampionshipStatus): string {
  return COMPETITION_PHASE_LABEL[championshipPhase(status)];
}

export function leagueStatusLabel(status: League["status"]): string {
  return COMPETITION_PHASE_LABEL[leaguePhase(status)];
}

export function visibilityLabel(visibility: string | null | undefined): string {
  return visibility === "PUBLIC" ? "İctimai" : "Özəl";
}

/** Badge colours for a single match. */
export const MATCH_STATUS_VARIANT = {
  SCHEDULED: "warning",
  LIVE: "danger",
  FINISHED: "neutral",
  CANCELLED: "neutral",
  POSTPONED: "neutral",
} as const;
