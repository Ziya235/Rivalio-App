import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "react-toastify";
import { AdminModal, ModalCancelButton } from "../AdminModal";
import { Avatar } from "../../ui";
import { InfoList } from "../../InfoList";
import { Skeleton } from "../../Skeleton";
import { buttonClass } from "../../controls";
import { fetchRosterEntry, reviewRosterEntry } from "../../../api/admin";
import {
  formatRosterDate,
  isNewEntry,
  isPendingEntry,
  personName,
  rosterEntryName,
} from "../../../lib/rosterStatus";
import type { RosterEntry, RosterEntryDetail } from "../../../types/roster";
import { RosterTags } from "./RosterTags";
import { RosterHistory } from "./RosterHistory";

const ORIGIN_LABEL = {
  INITIAL: "İlkin heyət (liqaya qoşulanda)",
  ADDED: "Liqaya qoşulandan sonra əlavə olunub",
} as const;

const STATUS_LABEL = {
  PENDING_APPROVAL: "Admin təsdiqini gözləyir",
  APPROVED: "Təsdiqlənib, rəsmi oyunlarda oynaya bilər",
  REJECTED: "Rədd edilib, rəsmi oyunlarda oynaya bilməz",
} as const;

/**
 * Player details of one roster entry, with Approve and Reject for a pending
 * player. The backend decides; this only shows the buttons when they apply.
 */
export function RosterEntryModal({
  leagueId,
  entry,
  onClose,
  onReviewed,
}: {
  leagueId: number;
  /** The row that was clicked; details load from the server. */
  entry: RosterEntry | null;
  onClose: () => void;
  onReviewed: (entry: RosterEntry) => void;
}) {
  const [detail, setDetail] = useState<RosterEntryDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);

  const entryId = entry?.id ?? null;
  useEffect(() => {
    setDetail(null);
    setError(null);
    setConfirmReject(false);
    if (entryId == null) return;
    let cancelled = false;
    fetchRosterEntry(leagueId, entryId)
      .then((data) => {
        if (!cancelled) setDetail(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Məlumat yüklənmədi");
      });
    return () => {
      cancelled = true;
    };
  }, [leagueId, entryId]);

  const review = async (action: "approve" | "reject") => {
    if (!entry) return;
    setBusy(action);
    setError(null);
    try {
      const updated = await reviewRosterEntry(leagueId, entry.id, action);
      toast.success(action === "approve" ? "Oyunçu təsdiqləndi" : "Oyunçu rədd edildi");
      onReviewed(updated);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Əməliyyat alınmadı");
    } finally {
      setBusy(null);
    }
  };

  const shown = detail ?? entry;
  const canReview = Boolean(detail && isPendingEntry(detail));

  return (
    <AdminModal
      open={entry != null}
      title="Oyunçu məlumatı"
      size="lg"
      onClose={() => !busy && onClose()}
      footer={
        canReview ? (
          confirmReject ? (
            <>
              <ModalCancelButton onClick={() => setConfirmReject(false)} disabled={busy != null} />
              <button
                type="button"
                disabled={busy != null}
                onClick={() => void review("reject")}
                className={buttonClass("danger", "md")}
              >
                {busy === "reject" ? "Gözlə..." : "Bəli, rədd et"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={busy != null}
                onClick={() => setConfirmReject(true)}
                className={buttonClass("secondary", "md")}
              >
                <X className="h-4 w-4" />
                Rədd et
              </button>
              <button
                type="button"
                disabled={busy != null}
                onClick={() => void review("approve")}
                className={buttonClass("primary", "md")}
              >
                <Check className="h-4 w-4" />
                {busy === "approve" ? "Gözlə..." : "Təsdiqlə"}
              </button>
            </>
          )
        ) : (
          <button type="button" onClick={onClose} className={buttonClass("secondary", "md")}>
            Bağla
          </button>
        )
      }
    >
      {shown ? (
        <>
          <div className="mb-4 flex items-center gap-3">
            <Avatar
              src={shown.photo ?? shown.user?.image ?? undefined}
              name={rosterEntryName(shown)}
              size="lg"
            />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-primary">{rosterEntryName(shown)}</p>
              {shown.user?.username ? (
                <p className="text-sm text-secondary">@{shown.user.username}</p>
              ) : null}
              <div className="mt-1">
                <RosterTags entry={shown} />
              </div>
            </div>
          </div>

          {confirmReject ? (
            <p className="mb-4 rounded-md border border-danger/40 bg-danger-muted px-3 py-2 text-sm text-danger">
              Rədd edilən oyunçu bu liqanın rəsmi oyunlarında iştirak edə bilməz. Qərar tarixçədə qalır.
            </p>
          ) : null}

          {detail ? (
            <>
              <InfoList
                items={[
                  { label: "Komanda", value: detail.team.name },
                  { label: "Liqa", value: detail.league.name },
                  { label: "Heyətə necə düşüb", value: ORIGIN_LABEL[detail.origin] },
                  {
                    label: "Status",
                    value: detail.removedAt ? "Heyətdən çıxarılıb" : STATUS_LABEL[detail.status],
                  },
                  {
                    label: isNewEntry(detail) ? "Əlavə olunma tarixi" : "Heyətə yazılma tarixi",
                    value: formatRosterDate(detail.addedAt),
                  },
                  { label: "Kim əlavə edib", value: personName(detail.addedBy) },
                  ...(detail.reviewedAt
                    ? [
                        {
                          label: "Qərar",
                          value: `${formatRosterDate(detail.reviewedAt)} · ${personName(detail.reviewedBy)}`,
                        },
                      ]
                    : []),
                  ...(detail.removedAt
                    ? [
                        {
                          label: "Çıxarılıb",
                          value: `${formatRosterDate(detail.removedAt)} · ${personName(detail.removedBy)}`,
                        },
                      ]
                    : []),
                  { label: "Mövqe", value: detail.position },
                  {
                    label: "Forma nömrəsi",
                    value: detail.shirtNumber != null ? String(detail.shirtNumber) : null,
                  },
                  {
                    label: "Doğum tarixi",
                    value: detail.user?.dateOfBirth
                      ? new Date(detail.user.dateOfBirth).toLocaleDateString("az-AZ")
                      : null,
                  },
                  { label: "İş yeri", value: detail.user?.workplace },
                  { label: "Təhsil", value: detail.user?.school },
                  { label: "Haqqında", value: detail.user?.bio, wide: true },
                ]}
              />
              <h3 className="mb-1 mt-5 text-sm font-semibold text-primary">Bu oyunçunun tarixçəsi</h3>
              <div className="rounded-md border border-default">
                <RosterHistory history={detail.changes} />
              </div>
            </>
          ) : error ? null : (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-2/3" />
            </div>
          )}
          {error ? <p className="mt-3 text-sm font-medium text-danger">{error}</p> : null}
        </>
      ) : null}
    </AdminModal>
  );
}
