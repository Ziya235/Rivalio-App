import type { Championship } from "../../../../types/championship";
import {
  championshipPhase,
  championshipStatusLabel,
  competitionPhaseClass,
} from "../../../../lib/competitionStatus";
import type { ManagementTabId } from "../constants";

export function ChampionshipHeader({
  championship,
  tabs,
  activeTab,
  onTab,
}: {
  championship: Championship;
  tabs: { id: ManagementTabId; label: string }[];
  activeTab: ManagementTabId;
  onTab: (id: ManagementTabId) => void;
}) {
  const phase = championshipPhase(championship.status);

  return (
    <div className="mb-5 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex rounded-sm px-2.5 py-1 text-xs font-semibold ${competitionPhaseClass(phase)}`}
        >
          {championshipStatusLabel(championship.status)}
        </span>
        <span
          className={`inline-flex rounded-sm px-2.5 py-1 text-xs font-semibold ${
            championship.visibility === "PUBLIC"
              ? "bg-info-muted text-info ring-1 ring-info/30"
              : "bg-surface-2 text-secondary ring-1 ring-default"
          }`}
        >
          {championship.visibility === "PUBLIC" ? "İctimai" : "Özəl"}
        </span>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTab(tab.id)}
            className={`shrink-0 rounded-md px-3.5 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? "bg-inverse text-inverse"
                : "bg-surface-1 text-secondary ring-1 ring-default hover:bg-surface-2"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
