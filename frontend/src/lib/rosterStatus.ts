import type {
  RosterChange,
  RosterChangeType,
  RosterEntry,
  RosterStatus,
} from "../types/roster";

/** Badge variants of components/ui.tsx, named here to keep this file plain. */
type Variant = "neutral" | "brand" | "success" | "warning" | "danger";

export type RosterTag = "NEW" | "PENDING" | "APPROVED" | "REJECTED" | "REMOVED";

export const ROSTER_TAG: Record<RosterTag, { label: string; variant: Variant }> = {
  NEW: { label: "Yeni", variant: "brand" },
  PENDING: { label: "Gözləmədə", variant: "warning" },
  APPROVED: { label: "Təsdiqli", variant: "success" },
  REJECTED: { label: "Rədd edilib", variant: "danger" },
  REMOVED: { label: "Çıxarılıb", variant: "neutral" },
};

const STATUS_TAG: Record<RosterStatus, RosterTag> = {
  PENDING_APPROVAL: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
};

type EntryLike = Pick<RosterEntry, "origin" | "status" | "removedAt">;

/** Added after the team joined the league. */
export const isNewEntry = (entry: EntryLike) => entry.origin === "ADDED";

export const isPendingEntry = (entry: EntryLike) =>
  !entry.removedAt && entry.status === "PENDING_APPROVAL";

/** May play official league matches: approved and still on the roster. */
export const isEligibleEntry = (entry: EntryLike) =>
  !entry.removedAt && entry.status === "APPROVED";

/** The badges shown next to a player, in display order. */
export function rosterTags(entry: EntryLike): RosterTag[] {
  const tags: RosterTag[] = [];
  if (isNewEntry(entry)) tags.push("NEW");
  tags.push(entry.removedAt ? "REMOVED" : STATUS_TAG[entry.status]);
  return tags;
}

export const rosterEntryName = (entry: Pick<RosterEntry, "firstName" | "lastName">) =>
  `${entry.firstName} ${entry.lastName}`.trim();

export const CHANGE_LABEL: Record<RosterChangeType, string> = {
  INITIAL_REGISTRATION: "İlkin heyətə yazıldı",
  PLAYER_ADDED: "Heyətə əlavə olundu",
  PLAYER_REMOVED: "Heyətdən çıxarıldı",
  PLAYER_APPROVED: "Təsdiqləndi",
  PLAYER_REJECTED: "Rədd edildi",
};

export const CHANGE_VARIANT: Record<RosterChangeType, Variant> = {
  INITIAL_REGISTRATION: "neutral",
  PLAYER_ADDED: "brand",
  PLAYER_REMOVED: "neutral",
  PLAYER_APPROVED: "success",
  PLAYER_REJECTED: "danger",
};

export type HistoryItem =
  | { kind: "initial"; key: string; createdAt: string; names: string[]; actor: RosterChange["actor"] }
  | { kind: "change"; key: string; change: RosterChange };

/**
 * The initial registration writes one record per player at the same moment;
 * shown as one line, so the history starts with "registered N players".
 * `history` comes newest first.
 */
export function groupHistory(history: RosterChange[]): HistoryItem[] {
  const items: HistoryItem[] = [];
  for (const change of history) {
    const last = items[items.length - 1];
    if (change.type === "INITIAL_REGISTRATION") {
      if (last?.kind === "initial" && last.createdAt === change.createdAt) {
        last.names.push(change.playerName ?? "");
        continue;
      }
      items.push({
        kind: "initial",
        key: `initial-${change.id}`,
        createdAt: change.createdAt,
        names: [change.playerName ?? ""],
        actor: change.actor,
      });
      continue;
    }
    items.push({ kind: "change", key: `change-${change.id}`, change });
  }
  return items;
}

export function formatRosterDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("az-AZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const personName = (person: { firstName: string; lastName: string } | null) =>
  person ? `${person.firstName} ${person.lastName}`.trim() : "Sistem";
