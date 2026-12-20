import type { MatchStage } from "../../../types/championship";
import type { MatchStatus } from "../../../types/match";

export const MATCH_STATUS_LABEL: Record<MatchStatus, string> = {
  SCHEDULED: "Planlı",
  LIVE: "Canlı",
  FINISHED: "Bitib",
  CANCELLED: "Ləğv",
  POSTPONED: "Təxirə",
};

export const STAGE_LABEL: Record<MatchStage, string> = {
  GROUP_STAGE: "Qrup mərhələsi",
  PRELIMINARY: "Ön mərhələ",
  ROUND_OF_16: "1/8 final",
  QUARTER_FINAL: "1/4 final",
  SEMI_FINAL: "Yarımfinal",
  FINAL: "Final",
};

export const PLAYOFF_STAGES: MatchStage[] = [
  "PRELIMINARY",
  "ROUND_OF_16",
  "QUARTER_FINAL",
  "SEMI_FINAL",
  "FINAL",
];

export const STAGE_COLUMN_CLASS: Record<MatchStage, string> = {
  GROUP_STAGE: "bg-surface-2 text-secondary",
  PRELIMINARY: "bg-surface-2 text-secondary",
  ROUND_OF_16: "bg-surface-2 text-secondary",
  QUARTER_FINAL: "bg-info-muted text-info",
  SEMI_FINAL: "bg-success-muted text-success",
  FINAL: "bg-warning-muted text-warning",
};

export type ChampScorerRow = {
  id: number;
  firstName: string;
  lastName: string;
  shirtNumber: number | null;
  photo: string | null;
  teamId: number;
  teamName: string;
  teamLogo: string | null;
  goals: number;
  assists: number;
};

export type PlayoffPlaceholder = {
  key: string;
  slot: number;
  homeLabel: string;
  awayLabel: string;
};

export type PlayoffBoardTab = "overview" | MatchStage;

export type ManagementTabId = "overview" | "groups" | "matches" | "playoff" | "stats";

export const MANAGEMENT_TABS: { id: ManagementTabId; label: string }[] = [
  { id: "overview", label: "İcmal" },
  { id: "groups", label: "Qruplar" },
  { id: "matches", label: "Bütün oyunlar" },
  { id: "playoff", label: "Pley-off" },
  { id: "stats", label: "Statistika" },
];
