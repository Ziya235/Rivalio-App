import { ChevronRight } from "lucide-react";
import { Avatar } from "../../ui";
import {
  formatRosterDate,
  isNewEntry,
  isPendingEntry,
  personName,
  rosterEntryName,
} from "../../../lib/rosterStatus";
import type { RosterEntry } from "../../../types/roster";
import { RosterTags } from "./RosterTags";

type Stats = { goals: number; assists: number };

/**
 * A team's league roster. Rows of players added after the team joined, and
 * especially pending ones, stand out; every row opens the review details.
 */
export function RosterList({
  entries,
  onSelect,
  stats,
  removed = false,
  empty = "Heyətdə oyunçu yoxdur",
}: {
  entries: RosterEntry[];
  onSelect?: (entry: RosterEntry) => void;
  /** Goals and assists by player id, shown on the right when given. */
  stats?: Map<number, Stats>;
  /** The list of removed players: shows when and by whom. */
  removed?: boolean;
  empty?: string;
}) {
  if (entries.length === 0) {
    return <p className="px-4 py-6 text-center text-sm text-tertiary">{empty}</p>;
  }

  return (
    <ul className="divide-y divide-default">
      {entries.map((entry) => {
        const pending = isPendingEntry(entry);
        const rejected = !entry.removedAt && entry.status === "REJECTED";
        const tone = pending
          ? "border-l-warning bg-warning-muted/40"
          : rejected
            ? "border-l-danger bg-danger-muted/30"
            : isNewEntry(entry) && !removed
              ? "border-l-brand"
              : "border-l-transparent";
        const meta = removed
          ? `Çıxarılıb ${formatRosterDate(entry.removedAt)} · ${personName(entry.removedBy)}`
          : isNewEntry(entry)
            ? `Əlavə olunub ${formatRosterDate(entry.addedAt)} · ${personName(entry.addedBy)}`
            : [entry.position, entry.shirtNumber != null ? `#${entry.shirtNumber}` : null]
                .filter(Boolean)
                .join(" · ");
        const stat = entry.playerId != null ? stats?.get(entry.playerId) : undefined;

        const content = (
          <>
            <Avatar src={entry.photo ?? entry.user?.image ?? undefined} name={rosterEntryName(entry)} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className={`truncate font-semibold ${removed ? "text-secondary" : "text-primary"}`}>
                  {rosterEntryName(entry)}
                </span>
                <RosterTags entry={entry} hideApproved={!removed} />
              </span>
              {meta ? <span className="mt-0.5 block truncate text-xs text-secondary">{meta}</span> : null}
            </span>
            {stats ? (
              <span className="flex shrink-0 gap-4 text-right text-sm tabular-nums">
                <span>
                  <span className="block font-semibold text-primary">{stat?.goals ?? 0}</span>
                  <span className="text-xs text-tertiary">Qol</span>
                </span>
                <span>
                  <span className="block font-semibold text-primary">{stat?.assists ?? 0}</span>
                  <span className="text-xs text-tertiary">Asist</span>
                </span>
              </span>
            ) : null}
            {onSelect ? <ChevronRight className="h-4 w-4 shrink-0 text-tertiary" /> : null}
          </>
        );

        return (
          <li key={entry.id} className={`border-l-4 ${tone}`}>
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(entry)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-surface-2"
              >
                {content}
              </button>
            ) : (
              <div className="flex items-center gap-3 px-4 py-3">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
