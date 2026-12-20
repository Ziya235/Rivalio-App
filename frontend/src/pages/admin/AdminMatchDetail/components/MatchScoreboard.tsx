import { Flag, Radio } from "lucide-react";
import type { MatchClockView } from "../../../../lib/matchClock";
import type { Match } from "../../../../types/match";
import { STATUS_LABEL } from "../constants";
import { penaltyWinnerName } from "../../../../lib/playoff";
import { formatKickoff } from "../helpers";
import { TeamMark } from "./TeamMark";

export function MatchScoreboard({
  match,
  clock,
}: {
  match: Match;
  clock: MatchClockView | null;
}) {
  const liveClock = match.status === "LIVE" && clock ? clock.label : null;
  const penaltyWinner = penaltyWinnerName(match);

  return (
    <div className="mb-6 overflow-hidden rounded-lg border border-default bg-gradient-to-b from-surface-2 to-surface-1 shadow-card">
      <div className="flex items-center justify-between px-4 pt-4 sm:px-6">
        <span
          className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-semibold ${
            match.status === "LIVE"
              ? "bg-danger-muted text-danger"
              : "bg-surface-2 text-secondary"
          }`}
        >
          {match.status === "LIVE" ? (
            <Radio className="h-3.5 w-3.5 animate-pulse" />
          ) : (
            <Flag className="h-3.5 w-3.5" />
          )}
          {STATUS_LABEL[match.status]}
          {liveClock != null ? ` · ${liveClock}` : ""}
        </span>
        <span className="text-xs text-tertiary">
          {match.matchType === "FRIENDLY"
            ? "Yoldaşlıq"
            : match.matchType === "CHAMPIONSHIP"
              ? "Çempionat"
              : "Liqa oyunu"}
        </span>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-8 sm:px-8">
        <TeamMark name={match.homeTeam.name} logo={match.homeTeam.logo} />
        <div className="text-center">
          <p className="text-4xl font-black tabular-nums tracking-tight text-primary sm:text-5xl">
            {match.homeScore}
            <span className="mx-1 text-tertiary">:</span>
            {match.awayScore}
          </p>
          {liveClock != null ? (
            <p className="mt-2 text-lg font-bold tabular-nums text-danger">{liveClock}</p>
          ) : null}
          {penaltyWinner ? (
            <p className="mt-2 text-sm font-semibold text-success">
              Qalib: {penaltyWinner}
            </p>
          ) : null}
          <p className="mt-2 text-xs text-tertiary">{formatKickoff(match.scheduledAt)}</p>
        </div>
        <TeamMark name={match.awayTeam.name} logo={match.awayTeam.logo} />
      </div>
    </div>
  );
}
