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

export function competitionPhaseClass(phase: CompetitionPhase): string {
  if (phase === "ONGOING") {
    return "bg-success-muted text-success ring-1 ring-success/30";
  }
  if (phase === "FINISHED") {
    return "bg-info-muted text-info ring-1 ring-info/30";
  }
  return "bg-warning-muted text-warning ring-1 ring-warning/30";
}

export function competitionPhaseBadgeClass(phase: CompetitionPhase): string {
  if (phase === "ONGOING") {
    return "border-success/30 bg-success-muted text-success";
  }
  if (phase === "FINISHED") {
    return "border-info/30 bg-info-muted text-info";
  }
  return "border-warning/30 bg-warning-muted text-warning";
}

export function visibilityLabel(visibility: string | null | undefined): string {
  return visibility === "PUBLIC" ? "İctimai" : "Özəl";
}

export function visibilityBadgeClass(visibility: string | null | undefined): string {
  if (visibility === "PUBLIC") {
    return "border-info/30 bg-info-muted text-info";
  }
  return "border-default bg-surface-2 text-secondary";
}
