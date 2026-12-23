import { Badge } from "../../ui";
import {
  CHANGE_LABEL,
  CHANGE_VARIANT,
  formatRosterDate,
  groupHistory,
  personName,
} from "../../../lib/rosterStatus";
import type { RosterChange } from "../../../types/roster";

/** Every roster change of a team in a league, newest first. */
export function RosterHistory({ history }: { history: RosterChange[] }) {
  const items = groupHistory(history);
  if (items.length === 0) {
    return <p className="px-4 py-6 text-center text-sm text-tertiary">Hələ dəyişiklik yoxdur</p>;
  }

  return (
    <ol className="divide-y divide-default">
      {items.map((item) => {
        if (item.kind === "initial") {
          return (
            <li key={item.key} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-start sm:gap-3">
              <Badge variant="neutral">İlkin heyət</Badge>
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-semibold text-primary">
                  Liqaya qoşulanda {item.names.length} oyunçu ilkin heyətə yazıldı
                </span>
                <span className="block text-xs text-secondary">{item.names.join(", ")}</span>
              </span>
              <span className="shrink-0 text-xs text-tertiary">
                {formatRosterDate(item.createdAt)} · {personName(item.actor)}
              </span>
            </li>
          );
        }
        const { change } = item;
        return (
          <li key={item.key} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
            <Badge variant={CHANGE_VARIANT[change.type]}>{CHANGE_LABEL[change.type]}</Badge>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-primary">
              {change.playerName || "—"}
            </span>
            <span className="shrink-0 text-xs text-tertiary">
              {formatRosterDate(change.createdAt)} · {personName(change.actor)}
              {change.actor?.role === "ADMIN" ? " (admin)" : ""}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
