import {
  CalendarDays,
  Check,
  Clock,
  Hourglass,
  MapPin,
  Plus,
  Send,
  Swords,
  Trash2,
  X,
} from "lucide-react";
import { Button, SelectField } from "../../../components/ui";
import { mediaUrl } from "../../../api/base";
import type { TeamSummary } from "../../../api/teams";
import type { Challenge } from "../../../api/social";
import { formatMatchDateTime } from "../helpers";
import { MetaChip } from "./MetaChip";

export function ChallengeTab({
  isCaptain,
  captainTeams,
  myChallenges,
  otherChallenges,
  userId,
  busy,
  respondingId,
  chReqTeamById,
  onCreate,
  onOpenTeam,
  onClose,
  onCancelRequest,
  onPickTeam,
  onRequest,
  onRespond,
}: {
  isCaptain: boolean;
  captainTeams: TeamSummary[];
  myChallenges: Challenge[];
  otherChallenges: Challenge[];
  userId: number;
  busy: boolean;
  respondingId: number | null;
  chReqTeamById: Record<number, string>;
  onCreate: () => void;
  onOpenTeam: (id: number) => void;
  onClose: (challengeId: number) => void;
  onCancelRequest: (requestId: number) => void;
  onPickTeam: (challengeId: number, teamId: string) => void;
  onRequest: (challengeId: number, teamId: string) => void;
  onRespond: (requestId: number, action: "accept" | "reject") => void;
}) {
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="text-sm text-secondary">
          Rəqib axtaran komandalar
        </p>
        {isCaptain ? (
          <Button size="sm" onClick={onCreate}>
            <Plus size={14} />
            Oyun təklifi yarat
          </Button>
        ) : (
          <p className="text-xs text-tertiary">
            Oyun təklifi yaratmaq üçün komanda kapitanı olmalısınız
          </p>
        )}
      </div>

      {([
        {
          title: "Sənin oyun təkliflərin",
          items: myChallenges,
          empty: "Hələ oyun təklifiniz yoxdur",
        },
        {
          title: "Digər oyun təklifləri",
          items: otherChallenges,
          empty: "Açıq oyun təklifi yoxdur",
        },
      ] as const).map((section) => (
        <section key={section.title} className="mb-8 last:mb-0">
          <h2
            className="mb-3 text-sm font-semibold uppercase tracking-wider text-tertiary"
          >
            {section.title}
            <span
              className="ml-2 font-medium normal-case tracking-normal text-tertiary"
            >
              {section.items.length}
            </span>
          </h2>
          {section.items.length === 0 ? (
            <p
              className="text-center py-8 text-sm text-tertiary"
            >
              {section.empty}
            </p>
          ) : (
            <div className="space-y-3">
              {section.items.map((c) => {
                const isHost = c.team.captainId === userId || c.createdById === userId;
                const pending = c.requests.filter((r) => r.status === "PENDING");
                const eligibleTeams = captainTeams.filter((t) => t.id !== c.teamId);
                const pickedTeamId =
                  eligibleTeams.length === 1
                    ? String(eligibleTeams[0].id)
                    : chReqTeamById[c.id] || "";
                const { date, time } = formatMatchDateTime(c.scheduledAt);
                return (
                  <div
                    key={c.id}
                    className="rounded-lg border p-5 border-default bg-surface-1"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold flex items-center gap-2 text-primary">
                          <Swords size={16} className="shrink-0 text-brand" />
                          <button
                            type="button"
                            onClick={() => onOpenTeam(c.team.id)}
                            className="text-left transition-colors cursor-pointer hover:text-brand"
                          >
                            {c.team.name}
                          </button>
                          <span className="font-medium text-tertiary">
                            rəqib axtarır
                          </span>
                          {c.status === "ACCEPTED" ? (
                            <span className="rounded-full border border-success/30 bg-success-muted px-2 py-0.5 text-caption uppercase text-success">
                              Rəqib tapıldı
                            </span>
                          ) : null}
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <MetaChip icon={CalendarDays} label="Tarix" value={date} />
                          <MetaChip icon={Clock} label="Vaxt" value={time} />
                          <MetaChip icon={MapPin} label="Məkan" value={c.venue} />
                        </div>
                        {c.notes ? (
                          <p className="text-sm mt-2 text-secondary">{c.notes}</p>
                        ) : null}
                      </div>
                      {isHost && c.status === "OPEN" ? (
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={busy}
                          onClick={() => onClose(c.id)}
                        >
                          <Trash2 size={14} />
                          Elanı sil
                        </Button>
                      ) : null}
                      {!isHost ? (
                        c.myRequest?.status === "PENDING" && c.myRequest.id ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold border-warning/30 bg-warning-muted text-warning"
                            >
                              <Hourglass size={13} />
                              Gözləyir
                            </span>
                            <Button
                              size="sm"
                              variant="danger"
                              disabled={busy}
                              onClick={() => void onCancelRequest(c.myRequest!.id)}
                            >
                              <X size={14} />
                              Ləğv et
                            </Button>
                          </div>
                        ) : c.myRequest?.status === "ACCEPTED" ||
                          c.status === "ACCEPTED" ? (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold border-success/30 bg-success-muted text-success"
                          >
                            <Check size={13} />
                            Qəbul edildi
                          </span>
                        ) : isCaptain && eligibleTeams.length > 0 ? (
                          <div className="flex w-full max-w-xs flex-col items-stretch gap-2 sm:w-auto">
                            {eligibleTeams.length > 1 ? (
                              <SelectField
                                value={pickedTeamId}
                                onChange={(value) => onPickTeam(c.id, value)}
                                options={[
                                  { label: "Komanda seçin", value: "" },
                                  ...eligibleTeams.map((t) => ({
                                    label: t.name,
                                    value: String(t.id),
                                  })),
                                ]}
                              />
                            ) : null}
                            <Button
                              size="sm"
                              disabled={busy || !pickedTeamId || c.status !== "OPEN"}
                              onClick={() => onRequest(c.id, pickedTeamId)}
                            >
                              <Send size={14} />
                              Sorğu göndər
                            </Button>
                          </div>
                        ) : null
                      ) : null}
                    </div>

                    {isHost ? (
                      <div
                        className="mt-4 rounded-md border border-default bg-bg"
                      >
                        {pending.length === 0 ? (
                          <p
                            className="px-3 py-2.5 text-xs text-tertiary"
                          >
                            {c.status === "ACCEPTED"
                              ? "Rəqib komanda seçildi"
                              : "Gözləyən sorğu yoxdur"}
                          </p>
                        ) : (
                          <>
                            <div
                              className="flex items-center justify-between border-b px-3 py-2 border-default"
                            >
                              <p
                                className="text-caption uppercase text-tertiary"
                              >
                                Gələn sorğular
                              </p>
                              <span
                                className="rounded-full px-2 py-0.5 text-xs font-semibold bg-surface-3 text-secondary"
                              >
                                {pending.length}
                              </span>
                            </div>
                            <div
                              className="max-h-56 overflow-y-auto divide-y divide-default"
                            >
                              {pending.map((r) => {
                                const requester = r.requestedBy;
                                const fullName = requester
                                  ? `${requester.firstName} ${requester.lastName}`.trim()
                                  : "";
                                return (
                                  <div
                                    key={r.id}
                                    className="flex items-center gap-2.5 px-3 py-2"
                                  >
                                    {r.team.logo ? (
                                      <img
                                        src={mediaUrl(r.team.logo)}
                                        alt=""
                                        className="h-8 w-8 shrink-0 rounded-md object-cover"
                                      />
                                    ) : requester?.image ? (
                                      <img
                                        src={mediaUrl(requester.image)}
                                        alt=""
                                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                                      />
                                    ) : (
                                      <div
                                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-semibold bg-brand-muted text-brand"
                                      >
                                        {r.team.name.slice(0, 1).toUpperCase()}
                                      </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                      <p
                                        className="truncate text-sm font-medium text-primary"
                                      >
                                        {r.team.name}
                                      </p>
                                      <p
                                        className="truncate text-xs text-tertiary"
                                      >
                                        {requester
                                          ? `@${requester.username}${fullName ? ` · ${fullName}` : ""}`
                                          : "Kapitan"}
                                        {r.message ? ` · ${r.message}` : ""}
                                      </p>
                                    </div>
                                    <div className="flex shrink-0 gap-1.5">
                                      <button
                                        type="button"
                                        title="Qəbul"
                                        disabled={respondingId === r.id}
                                        className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-success-muted px-2.5 text-xs font-semibold text-success transition-colors hover:border-success disabled:opacity-50"
                                        onClick={() => onRespond(r.id, "accept")}
                                      >
                                        <Check size={13} />
                                        Qəbul
                                      </button>
                                      <button
                                        type="button"
                                        title="Rədd"
                                        disabled={respondingId === r.id}
                                        className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-danger-muted px-2.5 text-xs font-semibold text-danger transition-colors hover:border-danger disabled:opacity-50"
                                        onClick={() => onRespond(r.id, "reject")}
                                      >
                                        <X size={13} />
                                        Rədd
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </>
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
