import { Badge } from "../../ui";
import { ROSTER_TAG, rosterTags } from "../../../lib/rosterStatus";
import type { RosterEntry } from "../../../types/roster";

/** Yeni / Gözləmədə / Təsdiqli / Rədd edilib / Çıxarılıb badges of one player. */
export function RosterTags({
  entry,
  hideApproved = false,
}: {
  entry: Pick<RosterEntry, "origin" | "status" | "removedAt">;
  /** Initial approved players are the norm; the roster page can skip that badge. */
  hideApproved?: boolean;
}) {
  const tags = rosterTags(entry).filter(
    (tag) => !(hideApproved && tag === "APPROVED" && entry.origin === "INITIAL"),
  );
  if (tags.length === 0) return null;
  return (
    <span className="flex flex-wrap items-center gap-1">
      {tags.map((tag) => (
        <Badge key={tag} variant={ROSTER_TAG[tag].variant}>
          {ROSTER_TAG[tag].label}
        </Badge>
      ))}
    </span>
  );
}
