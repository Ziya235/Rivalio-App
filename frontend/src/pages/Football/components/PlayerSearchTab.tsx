import { Link } from "react-router-dom";
import {
  CalendarDays,
  Check,
  Clock,
  Hourglass,
  MapPin,
  Plus,
  Send,
  Trash2,
  UserPlus,
  X, UserSearch } from "lucide-react";
import { Button, Badge, EmptyState } from "../../../components/ui";
import { mediaUrl } from "../../../api/base";
import type { PlayerSearch } from "../../../api/social";
import { formatMatchDateTime } from "../helpers";
import { MetaChip } from "./MetaChip";
import { buttonClass } from "../../../components/controls";

export function PlayerSearchTab({
  isCaptain,
  mySearches,
  otherSearches,
  userId,
  username,
  busy,
  respondingId,
  onCreate,
  onOpenTeam,
  onClose,
  onCancelRequest,
  onJoin,
  onRespond,
}: {
  isCaptain: boolean;
  mySearches: PlayerSearch[];
  otherSearches: PlayerSearch[];
  userId: number;
  username: string;
  busy: boolean;
  respondingId: number | null;
  onCreate: () => void;
  onOpenTeam: (id: number) => void;
  onClose: (searchId: number) => void;
  onCancelRequest: (requestId: number) => void;
  onJoin: (searchId: number) => void;
  onRespond: (requestId: number, action: "accept" | "reject") => void;
}) {
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="text-sm text-secondary">
          Çatışmayan oyunçu üçün açıq axtarışlar
        </p>
        {isCaptain ? (
          <Button size="sm" onClick={onCreate}>
            <Plus size={14} />
            Axtarış yarat
          </Button>
        ) : (
          <p className="text-xs text-tertiary">
            Axtarış yaratmaq üçün komanda kapitanı olmalısınız
          </p>
        )}
      </div>

      {([
        {
          title: "Sənin axtarışların",
          items: mySearches,
          mine: true,
          empty: "Hələ axtarışın yoxdur",
          text: isCaptain
            ? "Komandanda yer varsa, axtarış yarat və oyunçular sənə yazsın."
            : "Axtarışı yalnız komanda kapitanı yarada bilər.",
        },
        {
          title: "Digər axtarışlar",
          items: otherSearches,
          mine: false,
          empty: "Açıq oyunçu axtarışı yoxdur",
          text: "Komandalar oyunçu axtaranda burada görünəcək.",
        },
      ] as const).map((section) => (
        <section key={section.title} className="mb-8 last:mb-0">
          <h2
            className="mb-3 text-sm font-semibold uppercase tracking-wider text-tertiary"
          >
            {section.title}
            <span className="ml-2 font-medium normal-case tracking-normal text-tertiary">
              {section.items.length}
            </span>
          </h2>
          {section.items.length === 0 ? (
            <EmptyState
              icon={<UserSearch />}
              title={section.empty}
              text={section.text}
              action={
                section.mine ? (
                  isCaptain ? (
                    <Button variant="secondary" onClick={onCreate}>
                      Axtarış yarat
                    </Button>
                  ) : (
                    <Link to="/sports/football?tab=team" className={buttonClass("secondary")}>
                      Komandanı qur
                    </Link>
                  )
                ) : null
              }
            />
          ) : (
            <div className="space-y-4">
              {section.items.map((s) => {
                const { date, time } = formatMatchDateTime(s.scheduledAt);
                return (
                  <div
                    key={s.id}
                    className="rounded-lg border p-5 border-default bg-surface-1"
                  >
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-lg text-primary">
                          <button
                            type="button"
                            onClick={() => onOpenTeam(s.hostTeam.id)}
                            className="text-left transition-colors cursor-pointer hover:text-brand"
                          >
                            {s.hostTeam.name}
                          </button>
                          {s.status === "FULL" ? (
                            <Badge variant="success" className="ml-2 align-middle">Oyunçular tapıldı</Badge>
                          ) : null}
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <MetaChip icon={CalendarDays} label="Tarix" value={date} />
                          <MetaChip icon={Clock} label="Vaxt" value={time} />
                          <MetaChip icon={MapPin} label="Məkan" value={s.venue} />
                          <MetaChip
                            icon={UserPlus}
                            label="Yer"
                            value={`${s.spotsLeft} qalıb`}
                          />
                        </div>
                        {s.notes ? (
                          <p className="text-sm mt-2 text-secondary">{s.notes}</p>
                        ) : null}
                      </div>
                      {(s.hostTeam.captainId === userId ||
                        s.createdById === userId) &&
                      s.status === "OPEN" ? (
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={busy}
                          onClick={() => onClose(s.id)}
                        >
                          <Trash2 size={14} />
                          Elanı sil
                        </Button>
                      ) : null}
                      {!(
                        s.hostTeam.captainId === userId ||
                        s.hostTeam.captain?.username === username
                      ) ? (
                        s.myRequest?.status === "PENDING" && s.myRequest.id ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="warning" className="h-8 px-3">
                              <Hourglass size={13} />
                              Gözləyir
                            </Badge>
                            <Button
                              size="sm"
                              variant="danger"
                              disabled={busy}
                              onClick={() => void onCancelRequest(s.myRequest!.id)}
                            >
                              <X size={14} />
                              Ləğv et
                            </Button>
                          </div>
                        ) : s.myRequest?.status === "ACCEPTED" ? (
                          <Badge variant="success" className="h-8 px-3">
                            <Check size={13} />
                            Qəbul edildi
                          </Badge>
                        ) : (
                          <Button
                            size="sm"
                            disabled={
                              busy || s.status !== "OPEN" || s.spotsLeft <= 0
                            }
                            onClick={() => onJoin(s.id)}
                          >
                            <Send size={14} />
                            {s.status === "FULL"
                              ? "Sorğu qəbulu bağlanıb"
                              : "Oynamaq istəyirəm"}
                          </Button>
                        )
                      ) : null}
                    </div>
                    {s.hostTeam.captainId === userId ||
                    s.hostTeam.captain?.username === username
                      ? (() => {
                          const pending = s.requests.filter(
                            (r) => r.status === "PENDING",
                          );
                          return (
                            <div
                              className="rounded-md border border-default bg-bg"
                            >
                              {pending.length === 0 ? (
                                <p
                                  className="px-3 py-2.5 text-xs text-tertiary"
                                >
                                  {s.status === "FULL"
                                    ? "Çatışmayan oyunçular tamamlandı"
                                    : "Hələ sorğu yoxdur"}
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
                                    <Badge variant="neutral">{pending.length}</Badge>
                                  </div>
                                  <div
                                    className="max-h-56 overflow-y-auto divide-y divide-default"
                                  >
                                    {pending.map((r) => {
                                      const fullName =
                                        `${r.user.firstName} ${r.user.lastName}`.trim();
                                      return (
                                        <div
                                          key={r.id}
                                          className="flex flex-wrap items-center gap-2.5 px-3 py-2"
                                        >
                                          {r.user.image ? (
                                            <img
                                              src={mediaUrl(r.user.image)}
                                              alt=""
                                              className="h-8 w-8 shrink-0 rounded-full object-cover"
                                            />
                                          ) : (
                                            <div
                                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold bg-brand-muted text-brand"
                                            >
                                              {(r.user.firstName || r.user.username)
                                                .slice(0, 1)
                                                .toUpperCase()}
                                            </div>
                                          )}
                                          <div className="min-w-32 flex-1">
                                            <p
                                              className="truncate text-sm font-medium text-primary"
                                            >
                                              {fullName || r.user.username}
                                            </p>
                                            <p
                                              className="truncate text-xs text-tertiary"
                                            >
                                              @{r.user.username}
                                              {r.message ? ` · ${r.message}` : ""}
                                            </p>
                                          </div>
                                          <div className="ml-auto flex shrink-0 gap-1.5">
                                            <button
                                              type="button"
                                              title="Qəbul"
                                              disabled={respondingId === r.id}
                                              className={buttonClass("primary", "sm")}
                                              onClick={() => onRespond(r.id, "accept")}
                                            >
                                              <Check size={13} />
                                              Qəbul
                                            </button>
                                            <button
                                              type="button"
                                              title="Rədd"
                                              disabled={respondingId === r.id}
                                              className={buttonClass("danger", "sm")}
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
                          );
                        })()
                      : null}
                  </div>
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
