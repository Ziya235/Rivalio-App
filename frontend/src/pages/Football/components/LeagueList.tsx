import { useMemo, useState } from "react";
import { Check, Hourglass, Lock, Send, Trophy, X } from "lucide-react";
import { Button, SelectField } from "../../../components/ui";
import type { TeamSummary } from "../../../api/teams";
import type { League } from "../../../types/league";
import {
  competitionPhaseBadgeClass,
  leaguePhase,
  leagueStatusLabel,
  visibilityBadgeClass,
  visibilityLabel,
  type CompetitionPhase,
} from "../../../lib/competitionStatus";
import { JoinTeamModal } from "./JoinTeamModal";

const VISIBILITY_OPTIONS = [
  { label: "Hamısı", value: "" },
  { label: "İctimai", value: "PUBLIC" },
  { label: "Özəl", value: "PRIVATE" },
];

const STATUS_OPTIONS = [
  { label: "Hamısı", value: "" },
  { label: "Planlaşdırılır", value: "PLANNED" },
  { label: "Davam edir", value: "ONGOING" },
  { label: "Başa çatıb", value: "FINISHED" },
];

export function LeagueList({
  items,
  emptyText,
  hint,
  isCaptain,
  captainTeams,
  myTeams,
  busy,
  joiningLeagueId,
  onOpen,
  onJoin,
  onCancel,
}: {
  items: League[];
  emptyText: string;
  hint: string;
  isCaptain: boolean;
  captainTeams: TeamSummary[];
  myTeams: TeamSummary[];
  busy: boolean;
  joiningLeagueId: number | null;
  onOpen: (league: League) => void;
  onJoin: (leagueId: number, teamId: number) => void;
  onCancel: (requestId: number) => void;
}) {
  const [visibilityFilter, setVisibilityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pick, setPick] = useState<{ league: League; teams: TeamSummary[] } | null>(null);
  const [pickedTeamId, setPickedTeamId] = useState("");

  const teamInLeague = (leagueId: number, teamId: number) =>
    myTeams.some(
      (team) =>
        team.id === teamId &&
        team.leagueMemberships?.some((m) => m.league.id === leagueId),
    );

  const pendingJoinFor = (league: League, teamId: number) =>
    league.myJoinRequests?.find(
      (request) => request.teamId === teamId && request.status === "PENDING",
    );

  const filtered = useMemo(() => {
    return items.filter((league) => {
      if (visibilityFilter === "PUBLIC" && league.visibility !== "PUBLIC") return false;
      if (visibilityFilter === "PRIVATE" && league.visibility === "PUBLIC") return false;
      if (statusFilter && leaguePhase(league.status) !== (statusFilter as CompetitionPhase)) {
        return false;
      }
      return true;
    });
  }, [items, visibilityFilter, statusFilter]);

  const requestJoin = (league: League, teams: TeamSummary[]) => {
    if (captainTeams.length <= 1) {
      const team = teams[0] ?? captainTeams[0];
      if (team) onJoin(league.id, team.id);
      return;
    }
    setPickedTeamId(String(teams[0]?.id ?? ""));
    setPick({ league, teams });
  };

  return (
    <div className="mt-6">
      <p className="mb-3 text-sm text-secondary">{hint}</p>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SelectField
          label="Liqa növü"
          value={visibilityFilter}
          onChange={setVisibilityFilter}
          options={VISIBILITY_OPTIONS}
        />
        <SelectField
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={STATUS_OPTIONS}
        />
      </div>

      <p className="mb-4 text-sm text-secondary">
        Liqada iştirak etmək üçün dəvət göndərin.
      </p>
      {!isCaptain ? (
        <p className="mb-4 text-xs text-warning">
          Liqaya dəvət göndərmək üçün komanda kapitanı olmalısınız
        </p>
      ) : null}

      {items.length === 0 ? (
        <p className="py-10 text-center text-tertiary">
          {emptyText}
        </p>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-tertiary">
          Filtrə uyğun liqa yoxdur
        </p>
      ) : (
        <div className="space-y-3">
          {filtered.map((league) => {
            const canView = league.canView !== false;
            const rows = captainTeams.map((team) => ({
              team,
              joined: teamInLeague(league.id, team.id),
              pending: pendingJoinFor(league, team.id),
            }));
            const available = rows.filter((row) => !row.joined && !row.pending).map((row) => row.team);
            const pendingRows = rows.filter((row) => row.pending);
            const anyJoined = rows.some((row) => row.joined);
            const canRequest =
              isCaptain &&
              league.status === "DRAFT" &&
              !anyJoined &&
              pendingRows.length === 0 &&
              available.length > 0;

            return (
              <div
                key={league.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-5 border-default bg-surface-1"
              >
                <button
                  type="button"
                  className="min-w-0 text-left"
                  onClick={() => onOpen(league)}
                >
                  <h3
                    className={`flex cursor-pointer items-center gap-2 font-semibold transition-colors ${
                      canView
                        ? "text-primary hover:text-brand"
                        : "text-secondary"
                    }`}
                  >
                    <Trophy
                      size={16}
                      className="shrink-0 text-brand"
                    />
                    {league.name}
                    {!canView ? (
                      <Lock
                        size={13}
                        className="text-tertiary"
                      />
                    ) : null}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${visibilityBadgeClass(league.visibility)}`}
                    >
                      {visibilityLabel(league.visibility)}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${competitionPhaseBadgeClass(leaguePhase(league.status))}`}
                    >
                      {leagueStatusLabel(league.status)}
                    </span>
                    {league.season ? (
                      <span className="text-xs text-secondary">
                        {league.season}
                      </span>
                    ) : null}
                    {league._count?.teams != null ? (
                      <span className="text-xs text-secondary">
                        {league._count.teams} komanda
                      </span>
                    ) : null}
                  </div>
                  {league.description ? (
                    <p
                      className="mt-2 line-clamp-2 text-sm text-secondary"
                    >
                      {league.description}
                    </p>
                  ) : null}
                </button>
                {anyJoined ? (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold border-success/30 bg-success-muted text-success"
                  >
                    <Check size={13} />
                    Qoşulub
                  </span>
                ) : canRequest || pendingRows.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {pendingRows.length > 0 ? (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold border-warning/30 bg-warning-muted text-warning"
                      >
                        <Hourglass size={13} />
                        Gözləyir
                      </span>
                    ) : null}
                    {canRequest ? (
                      <Button
                        size="sm"
                        disabled={busy && joiningLeagueId === league.id}
                        onClick={() => requestJoin(league, available)}
                      >
                        <Send size={14} />
                        Dəvət göndər
                      </Button>
                    ) : null}
                    {pendingRows.map((row) =>
                      row.pending ? (
                        <Button
                          key={row.pending.id}
                          size="sm"
                          variant="danger"
                          disabled={busy}
                          onClick={() => onCancel(row.pending!.id)}
                        >
                          <X size={14} />
                          {pendingRows.length > 1 ? `Ləğv et · ${row.team.name}` : "Ləğv et"}
                        </Button>
                      ) : null,
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <JoinTeamModal
        open={Boolean(pick)}
        busy={busy && joiningLeagueId === pick?.league.id}
        targetName={pick?.league.name ?? ""}
        teams={pick?.teams ?? []}
        teamId={pickedTeamId}
        onTeamIdChange={setPickedTeamId}
        onClose={() => setPick(null)}
        onSubmit={() => {
          if (!pick || !pickedTeamId) return;
          onJoin(pick.league.id, Number(pickedTeamId));
          setPick(null);
        }}
      />
    </div>
  );
}
