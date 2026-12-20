import { useState } from "react";
import { Radio } from "lucide-react";
import type { Match } from "../../../../types/match";
import { MatchListSection } from "./MatchListSection";

export type GroupMatchTab = "live" | "upcoming" | "finished";

export function GroupMatchesTabs({
  liveMatches,
  upcomingMatches,
  finishedMatches,
  onSelect,
  onEnter,
}: {
  liveMatches: Match[];
  upcomingMatches: Match[];
  finishedMatches: Match[];
  onSelect: (match: Match) => void;
  onEnter: (match: Match) => void;
}) {
  const [tab, setTab] = useState<GroupMatchTab>("live");

  const tabs: {
    id: GroupMatchTab;
    label: string;
    count: number;
    matches: Match[];
  }[] = [
    {
      id: "live",
      label: "Canlı",
      count: liveMatches.length,
      matches: liveMatches,
    },
    {
      id: "upcoming",
      label: "Növbəti oyunlar",
      count: upcomingMatches.length,
      matches: upcomingMatches,
    },
    {
      id: "finished",
      label: "Bitmiş",
      count: finishedMatches.length,
      matches: finishedMatches,
    },
  ];

  const active = tabs.find((t) => t.id === tab) ?? tabs[0];

  return (
    <section className="overflow-hidden rounded-md border border-default bg-surface-1 shadow-card">
      <div className="border-b border-default px-2 pt-2 sm:px-3">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((t) => {
            const isActive = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-brand text-on-brand shadow-card"
                    : "text-secondary hover:bg-surface-2"
                }`}
              >
                {t.id === "live" ? (
                  <Radio
                    className={`h-3.5 w-3.5 ${
                      liveMatches.length > 0
                        ? isActive
                          ? "animate-pulse text-danger"
                          : "text-danger"
                        : "text-tertiary"
                    }`}
                  />
                ) : null}
                <span>{t.label}</span>
                <span
                  className={`rounded-sm px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                    isActive ? "bg-surface-1 text-primary" : "bg-surface-2 text-secondary"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="max-h-[min(420px,55vh)] overflow-y-auto">
        <MatchListSection
          title={active.label}
          matches={active.matches}
          onSelect={onSelect}
          onEnter={onEnter}
          hideHeader
          compact
        />
      </div>
    </section>
  );
}
