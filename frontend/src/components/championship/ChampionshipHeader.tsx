import { Link } from "react-router-dom";
import { ArrowLeft, Calendar, Layers, Trophy, Users } from "lucide-react";
import {
  championshipPhase,
  competitionPhaseClass,
} from "../../lib/competitionStatus";
import {
  currentStageLabel,
  FORMAT_LABEL,
  formatChampDate,
  userFacingChampLabel,
} from "../../lib/championshipUi";
import type { ChampionshipListItem } from "../../types/championship";
import { mediaUrl } from "../../api/base";

function statusClass(status: ChampionshipListItem["status"]) {
  return competitionPhaseClass(championshipPhase(status));
}

export function ChampionshipHeader({
  championship,
}: {
  championship: ChampionshipListItem;
}) {
  const userStatus = userFacingChampLabel(championship.status);
  const stage = currentStageLabel(championship.status, championship.currentStage);

  return (
    <>
    <div className="-mx-4 border-b border-default bg-surface-1 px-4 py-3 sm:-mx-6 sm:px-6">
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-secondary">
          <Link to="/sports/football" className="hover:text-brand">
            Futbol
          </Link>
          <span>/</span>
          <Link
            to="/sports/football?tab=championships"
            className="hover:text-brand"
          >
            Çempionatlar
          </Link>
          <span>/</span>
          <span className="font-medium text-primary">{championship.name}</span>
        </div>

        <Link
          to="/sports/football?tab=championships"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-primary"
        >
          <ArrowLeft size={15} />
          Çempionatlara qayıt
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          {championship.logo ? (
            <img
              src={mediaUrl(championship.logo)}
              alt=""
              className="h-16 w-16 rounded-lg object-cover ring-1 ring-default"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gradient-to-br from-brand-muted to-surface-2 text-brand ring-1 ring-default">
              <Trophy size={26} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-h2 text-primary">
                {championship.name}
              </h1>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass(championship.status)}`}
              >
                {userStatus}
              </span>
              {championship.visibility ? (
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    championship.visibility === "PUBLIC"
                      ? "bg-info-muted text-info ring-1 ring-info/30"
                      : "bg-surface-2 text-secondary ring-1 ring-default"
                  }`}
                >
                  {championship.visibility === "PUBLIC" ? "Public" : "Private"}
                </span>
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} className="text-info" />
                {formatChampDate(championship.startDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers size={13} className="text-secondary" />
                {FORMAT_LABEL[championship.format]}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users size={13} className="text-brand" />
                {championship.teamCount} komanda
              </span>
              {stage ? (
                <span className="inline-flex items-center gap-1.5 text-info">
                  <Trophy size={13} />
                  {stage}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
    {championship.description ? (
      <p className="mx-auto mt-4 max-w-[1100px] text-sm text-secondary">
        {championship.description}
      </p>
    ) : null}
  </>
  );
}
