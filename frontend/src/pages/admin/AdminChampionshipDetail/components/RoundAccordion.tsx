import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { ChampionshipRound } from "../../../../lib/championshipRounds";

export function RoundAccordion({
  rounds,
  openKey,
  renderRound,
}: {
  rounds: ChampionshipRound[];
  openKey: string | null;
  renderRound: (round: ChampionshipRound) => ReactNode;
}) {
  const [open, setOpen] = useState<string | null>(openKey);

  useEffect(() => {
    setOpen(openKey);
  }, [openKey]);

  if (rounds.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-default bg-surface-1 px-4 py-12 text-center text-sm text-secondary">
        Oyun yoxdur.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {rounds.map((round) => {
        const expanded = open === round.key;
        return (
          <section key={round.key} className="overflow-hidden rounded-lg border border-default bg-surface-1 shadow-card">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? null : round.key)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface-2"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold text-primary">{round.label}</span>
                {round.status === "current" ? (
                  <span className="text-xs font-bold text-info">Cari tur</span>
                ) : null}
              </span>
              <span className="text-xs font-semibold text-tertiary">{round.matches.length} oyun</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-tertiary transition ${expanded ? "rotate-180" : ""}`}
              />
            </button>
            {expanded ? <div className="border-t border-default">{renderRound(round)}</div> : null}
          </section>
        );
      })}
    </div>
  );
}
