import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Trophy } from "lucide-react";
import { PLAYOFF_STAGES, STAGE_LABEL, playoffPlaceholders } from "../../lib/championshipUi";
import { parsePlayoffNotes } from "../../lib/playoffBracket";
import type { MatchStage } from "../../types/championship";
import type { Match } from "../../types/match";
import { PublicMatchLine } from "./PublicMatchLine";
import { useLiveClock } from "./useLiveClock";

export function ChampionshipPlayoff({
  matches,
  currentStage,
  onOpenMatch,
}: {
  matches: Match[];
  currentStage: MatchStage | null;
  onOpenMatch: (match: Match) => void;
}) {
  const playoffMatches = useMemo(
    () => matches.filter((match) => match.stage && match.stage !== "GROUP_STAGE"),
    [matches],
  );
  const byStage = useMemo(() => {
    const map = new Map<MatchStage, Match[]>();
    for (const stage of PLAYOFF_STAGES) map.set(stage, []);
    for (const match of playoffMatches) {
      const stage = match.stage as MatchStage;
      if (!map.has(stage)) continue;
      map.get(stage)!.push(match);
    }
    for (const rows of map.values()) {
      rows.sort((left, right) => (left.round ?? 0) - (right.round ?? 0) || left.id - right.id);
    }
    return map;
  }, [playoffMatches]);
  const placeholders = useMemo(() => playoffPlaceholders(playoffMatches), [playoffMatches]);
  const visible = PLAYOFF_STAGES.filter(
    (stage) => (byStage.get(stage)?.length ?? 0) > 0 || (placeholders.get(stage)?.length ?? 0) > 0,
  );
  const fallback = currentStage && visible.includes(currentStage) ? currentStage : (visible.at(-1) ?? null);
  const [picked, setPicked] = useState<MatchStage | null>(null);
  const active = picked && visible.includes(picked) ? picked : fallback;
  const activeIndex = active ? visible.indexOf(active) : -1;
  const tabRefs = useRef<Partial<Record<MatchStage, HTMLButtonElement | null>>>({});
  const stageMatches = active ? (byStage.get(active) ?? []) : [];
  const stagePlaceholders = active ? (placeholders.get(active) ?? []) : [];
  const nowMs = useLiveClock(stageMatches.some((match) => match.status === "LIVE"));

  useEffect(() => {
    if (!active) return;
    tabRefs.current[active]?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [active]);

  const seeds = useMemo(() => {
    const map = new Map<number, { seed: number; name: string; detail: string }>();
    for (const match of playoffMatches) {
      const meta = parsePlayoffNotes(match.notes);
      for (const side of [
        { team: match.homeTeam, seed: meta?.homeSeed, detail: meta?.homeLabel },
        { team: match.awayTeam, seed: meta?.awaySeed, detail: meta?.awayLabel },
      ]) {
        if (side.seed == null || map.has(side.team.id)) continue;
        map.set(side.team.id, { seed: side.seed, name: side.team.name, detail: side.detail ?? "" });
      }
    }
    return [...map.values()].sort((left, right) => left.seed - right.seed);
  }, [playoffMatches]);

  if (playoffMatches.length === 0 && visible.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-default bg-surface-1 px-6 py-16 text-center shadow-card">
        <Trophy className="mx-auto mb-3 h-10 w-10 text-tertiary" />
        <p className="text-sm text-secondary">Pley-off hələ başlamayıb.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Əvvəlki mərhələ"
          disabled={activeIndex <= 0}
          onClick={() => setPicked(visible[activeIndex - 1] ?? null)}
          className="rounded-md border border-default bg-surface-1 p-2 text-secondary hover:bg-surface-2 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
          {visible.map((stage) => {
            const selected = stage === active;
            return (
              <button
                key={stage}
                type="button"
                ref={(node) => {
                  tabRefs.current[stage] = node;
                }}
                onClick={() => setPicked(stage)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold ${
                  selected ? "bg-inverse text-inverse" : "bg-surface-1 text-secondary ring-1 ring-default hover:bg-surface-2"
                }`}
              >
                {STAGE_LABEL[stage]}
                {stage === currentStage && !selected ? (
                  <span className="ml-1.5 text-caption uppercase text-info">Cari</span>
                ) : null}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-label="Növbəti mərhələ"
          disabled={activeIndex < 0 || activeIndex >= visible.length - 1}
          onClick={() => setPicked(visible[activeIndex + 1] ?? null)}
          className="rounded-md border border-default bg-surface-1 p-2 text-secondary hover:bg-surface-2 disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <section className="overflow-hidden rounded-lg border border-default bg-surface-1 shadow-card">
        <div className="border-b border-default px-4 py-3">
          <p className="text-caption uppercase text-tertiary">Pley-off</p>
          <h2 className="text-lg font-extrabold text-primary">{active ? STAGE_LABEL[active] : "Pley-off"}</h2>
        </div>
        {stageMatches.length === 0 && stagePlaceholders.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-secondary">Bu mərhələdə oyun yoxdur.</p>
        ) : (
          <>
            <ul className="divide-y divide-default">
              {stageMatches.map((match) => (
                <li key={match.id}>
                  <PublicMatchLine match={match} nowMs={nowMs} onOpen={onOpenMatch} />
                </li>
              ))}
            </ul>
            {stagePlaceholders.length > 0 ? (
              <ul className="divide-y divide-default border-t border-default">
                {stagePlaceholders.map((item) => (
                  <li key={item.key} className="px-4 py-3 text-sm font-semibold text-secondary">
                    <p className="text-caption uppercase text-tertiary">Gözlənilir</p>
                    <p className="mt-1">
                      {item.homeLabel}
                      <span className="mx-2 text-tertiary">— : —</span>
                      {item.awayLabel}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        )}
      </section>

      {seeds.length > 0 ? (
        <section className="rounded-lg border border-default bg-surface-1 px-4 py-3 shadow-card">
          <h3 className="mb-3 text-sm font-extrabold text-primary">Püşk yerləri (#)</h3>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {seeds.map((seed) => (
              <div key={seed.seed} className="flex w-40 shrink-0 items-center gap-2 rounded-md border border-default bg-surface-2 px-3 py-2">
                <span className="text-sm font-black text-primary">#{seed.seed}</span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-primary">{seed.name}</span>
                  {seed.detail ? <span className="block truncate text-xs text-tertiary">{seed.detail}</span> : null}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
