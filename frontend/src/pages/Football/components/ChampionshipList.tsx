import { useMemo, useState } from "react";
import { Check, Hourglass, Lock, Send, Trophy, X } from "lucide-react";
import { Button, SelectField } from "../../../components/ui";
import type { TeamSummary } from "../../../api/teams";
import type { ChampionshipListItem } from "../../../types/championship";
import {
  championshipPhase,
  championshipStatusLabel,
  competitionPhaseBadgeClass,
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

export function ChampionshipList({
  items,
  emptyText,
  hint,
  isCaptain,
  captainTeams,
  busy,
  joiningChampionshipId,
  onOpen,
  onJoin,
  onCancel,
}: {
  items: ChampionshipListItem[];
  emptyText: string;
  hint: string;
  isCaptain: boolean;
  captainTeams: TeamSummary[];
  busy: boolean;
  joiningChampionshipId: number | null;
  onOpen: (item: ChampionshipListItem) => void;
  onJoin: (championshipId: number, teamId: number) => void;
  onCancel: (requestId: number) => void;
}) {
  const [visibilityFilter, setVisibilityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pick, setPick] = useState<{
    item: ChampionshipListItem;
    teams: TeamSummary[];
  } | null>(null);
  const [pickedTeamId, setPickedTeamId] = useState("");

  const teamInChampionship = (item: ChampionshipListItem, teamId: number) =>
    Boolean(
      item.teams?.some((row) => row.teamId === teamId) ||
        item.myTeams?.some((team) => team.id === teamId),
    );

  const pendingChampJoinFor = (item: ChampionshipListItem, teamId: number) =>
    item.myJoinRequests?.find(
      (request) => request.teamId === teamId && request.status === "PENDING",
    );

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (visibilityFilter === "PUBLIC" && item.visibility !== "PUBLIC") return false;
      if (visibilityFilter === "PRIVATE" && item.visibility === "PUBLIC") return false;
      if (statusFilter && championshipPhase(item.status) !== (statusFilter as CompetitionPhase)) {
        return false;
      }
      return true;
    });
  }, [items, visibilityFilter, statusFilter]);

  const requestJoin = (item: ChampionshipListItem, teams: TeamSummary[]) => {
    if (captainTeams.length <= 1) {
      const team = teams[0] ?? captainTeams[0];
      if (team) onJoin(item.id, team.id);
      return;
    }
    setPickedTeamId(String(teams[0]?.id ?? ""));
    setPick({ item, teams });
  };

  return (
    <div className="mt-6">
      <p className="mb-3 text-sm text-secondary">{hint}</p>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SelectField
          label="Çempionat növü"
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
        Çempionatda iştirak etmək üçün dəvət göndərin.
      </p>
      {!isCaptain ? (
        <p className="mb-4 text-xs text-warning">
          Çempionata dəvət göndərmək üçün komanda kapitanı olmalısınız
        </p>
      ) : null}

      {items.length === 0 ? (
        <p className="py-10 text-center text-tertiary">
          {emptyText}
        </p>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-tertiary">
          Filtrə uyğun çempionat yoxdur
        </p>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const canView = item.canView !== false;
            const rows = captainTeams.map((team) => ({
              team,
              joined: teamInChampionship(item, team.id),
              pending: pendingChampJoinFor(item, team.id),
            }));
            const available = rows.filter((row) => !row.joined && !row.pending).map((row) => row.team);
            const pendingRows = rows.filter((row) => row.pending);
            const anyJoined = rows.some((row) => row.joined);
            const canRequest =
              isCaptain &&
              item.status === "DRAFT" &&
              !anyJoined &&
              pendingRows.length === 0 &&
              available.length > 0;

            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-5 border-default bg-surface-1"
              >
                <button
                  type="button"
                  className="min-w-0 text-left"
                  onClick={() => onOpen(item)}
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
                    {item.name}
                    {!canView ? (
                      <Lock
                        size={13}
                        className="text-tertiary"
                      />
                    ) : null}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${visibilityBadgeClass(item.visibility)}`}
                    >
                      {visibilityLabel(item.visibility)}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${competitionPhaseBadgeClass(championshipPhase(item.status))}`}
                    >
                      {championshipStatusLabel(item.status)}
                    </span>
                    <span className="text-xs text-secondary">
                      {item.teamCount} komanda
                    </span>
                  </div>
                  {item.description ? (
                    <p
                      className="mt-2 line-clamp-2 text-sm text-secondary"
                    >
                      {item.description}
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
                        disabled={busy && joiningChampionshipId === item.id}
                        onClick={() => requestJoin(item, available)}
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
                          onClick={() => onCancel(row.pending.id)}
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
        busy={busy && joiningChampionshipId === pick?.item.id}
        targetName={pick?.item.name ?? ""}
        teams={pick?.teams ?? []}
        teamId={pickedTeamId}
        onTeamIdChange={setPickedTeamId}
        onClose={() => setPick(null)}
        onSubmit={() => {
          if (!pick || !pickedTeamId) return;
          onJoin(pick.item.id, Number(pickedTeamId));
          setPick(null);
        }}
      />
    </div>
  );
}
