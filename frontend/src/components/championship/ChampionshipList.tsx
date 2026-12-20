import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, ChevronRight, Lock, Trophy, Users } from "lucide-react";
import { fetchVisibleChampionships } from "../../api/championships";
import { mediaUrl } from "../../api/base";
import {
  championshipPhase,
  competitionPhaseClass,
} from "../../lib/competitionStatus";
import {
  currentStageLabel,
  FORMAT_LABEL,
  formatChampDate,
  toUserFacingStatus,
  userFacingChampLabel,
} from "../../lib/championshipUi";
import type { ChampionshipListItem } from "../../types/championship";
import { Button, Card } from "../ui";
import { ChampEmpty, ChampError, ChampSkeleton, TeamCrest } from "./ChampShared";

function statusBadge(status: ChampionshipListItem["status"]) {
  return competitionPhaseClass(championshipPhase(status));
}

function ChampionshipCard({
  item,
  onOpen,
}: {
  item: ChampionshipListItem;
  onOpen: () => void;
}) {
  const userStatus = userFacingChampLabel(item.status);
  const stage = currentStageLabel(item.status, item.currentStage);
  const progress = item.progress;
  const pct =
    progress && progress.total > 0
      ? Math.round((progress.finished / progress.total) * 100)
      : 0;

  return (
    <Card hover className="flex h-full flex-col p-5" onClick={onOpen}>
      <div className="flex items-start gap-3">
        {item.logo ? (
          <img
            src={mediaUrl(item.logo)}
            alt=""
            className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-default"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-muted to-surface-2 text-brand ring-1 ring-default">
            <Trophy size={22} />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-h3 text-primary">
              {item.name}
            </h3>
            {item.canView === false ? (
              <Lock size={14} className="shrink-0 text-tertiary" />
            ) : null}
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${statusBadge(item.status)}`}
            >
              {userStatus}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-secondary">
            {FORMAT_LABEL[item.format]}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <Calendar size={13} className="text-info" />
          {formatChampDate(item.startDate)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Users size={13} className="text-brand" />
          {item.teamCount} komanda
        </span>
      </div>

      {item.myTeams && item.myTeams.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.myTeams.map((team) => (
            <span
              key={team.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-default bg-success-muted px-2 py-0.5 text-xs font-semibold text-brand"
            >
              <TeamCrest name={team.name} logo={team.logo} size="sm" />
              {team.name}
            </span>
          ))}
        </div>
      ) : null}

      {progress && progress.total > 0 ? (
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-xs font-medium text-secondary">
            <span>
              {progress.finished}/{progress.total} oyun
            </span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand to-brand"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      ) : (
        <p className="mt-4 text-xs text-tertiary">Oyun hələ başlamayıb</p>
      )}

      {toUserFacingStatus(item.status) === "ONGOING" && stage ? (
        <p className="mt-3 text-xs font-semibold text-info">
          Hazırkı mərhələ: {stage}
        </p>
      ) : null}

      <div className="mt-auto pt-4">
        <Button size="sm" className="w-full" onClick={onOpen}>
          Çempionata bax
          <ChevronRight size={14} />
        </Button>
      </div>
    </Card>
  );
}

export function ChampionshipList({
  onCreateTeam,
}: {
  onCreateTeam?: () => void;
}) {
  const navigate = useNavigate();
  const [rows, setRows] = useState<ChampionshipListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchVisibleChampionships({ includeAll: true });
      setRows(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Çempionat məlumatlarını yükləmək mümkün olmadı.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <ChampSkeleton />;
  if (error) return <ChampError message={error} onRetry={() => void load()} />;
  if (rows.length === 0) {
    return (
      <ChampEmpty
        title="Çempionat yoxdur"
        hint="Public və private çempionatlar burada görünəcək."
        action={
          onCreateTeam
            ? { label: "Komanda yarat", onClick: onCreateTeam }
            : undefined
        }
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {rows.map((item) => (
        <ChampionshipCard
          key={item.id}
          item={item}
          onOpen={() => {
            if (item.canView === false) return;
            navigate(`/sports/football/championships/${item.id}`);
          }}
        />
      ))}
    </div>
  );
}
