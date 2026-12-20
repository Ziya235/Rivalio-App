import type { Championship } from "../../../../types/championship";
import { championshipPhase } from "../../../../lib/competitionStatus";
import type { ManagementTabId } from "../constants";
import { PhaseBadge, VisibilityBadge } from "../../../../components/CompetitionBadges";
import { Tabs } from "../../../../components/ui";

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
  return (
    <div className="mb-5 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <PhaseBadge phase={championshipPhase(championship.status)} />
        <VisibilityBadge visibility={championship.visibility} />
      </div>
      <Tabs tabs={tabs} active={activeTab} onChange={onTab} />
    </div>
  );
}
