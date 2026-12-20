import type { ChampionshipGroup } from "../../../../types/championship";

export type GroupCardInfo = {
  id: number;
  name: string;
  leader: string | null;
  doneRounds: number;
  totalRounds: number;
};

export function GroupSelector({
  groups,
  cards,
  activeId,
  onSelect,
}: {
  groups: ChampionshipGroup[];
  cards: GroupCardInfo[];
  activeId: number | null;
  onSelect: (id: number) => void;
}) {
  const info = new Map(cards.map((card) => [card.id, card]));

  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex w-max min-w-full gap-3">
        {groups.map((group) => {
          const card = info.get(group.id);
          const selected = group.id === activeId;
          const progress =
            card && card.totalRounds > 0
              ? `${card.doneRounds}/${card.totalRounds} tur`
              : "0 tur";
          return (
            <button
              key={group.id}
              type="button"
              onClick={() => onSelect(group.id)}
              className={`flex min-w-[14rem] flex-1 items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition ${
                selected
                  ? "border-brand bg-brand-muted shadow-card"
                  : "border-default bg-surface-1 hover:border-strong"
              }`}
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-extrabold text-primary">{group.name}</span>
                <span className="mt-0.5 block truncate text-xs text-secondary">
                  Lider: {card?.leader ?? "—"}
                </span>
              </span>
              <span
                className={`shrink-0 rounded-full px-2 py-1 text-xs font-bold ${
                  selected ? "bg-brand-muted text-brand" : "bg-surface-2 text-secondary"
                }`}
              >
                {progress}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
