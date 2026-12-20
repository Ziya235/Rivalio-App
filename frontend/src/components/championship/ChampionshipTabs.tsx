import { Tabs } from "../ui";
export type ChampionshipTabId = "overview" | "groups" | "matches" | "playoff" | "scorers";

export function ChampionshipTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: ChampionshipTabId; label: string }[];
  active: ChampionshipTabId;
  onChange: (id: ChampionshipTabId) => void;
}) {
  return <Tabs tabs={tabs} active={active} onChange={onChange} />;
}
