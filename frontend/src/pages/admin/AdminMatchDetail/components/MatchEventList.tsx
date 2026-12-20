import { ArrowLeftRight, CircleDot, NotebookPen, Pencil, Trash2, ListPlus } from "lucide-react";
import type { Match, MatchEvent, MatchEventType } from "../../../../types/match";
import { eventTitle, playerName } from "../helpers";
import { EmptyState } from "../../../../components/ui";

function eventIcon(type: MatchEventType) {
  switch (type) {
    case "GOAL":
    case "OWN_GOAL":
      return <CircleDot className="h-4 w-4 text-success" />;
    case "YELLOW_CARD":
      return <span className="h-3.5 w-2.5 rounded-[2px] bg-card-yellow" />;
    case "RED_CARD":
      return <span className="h-3.5 w-2.5 rounded-[2px] bg-card-red" />;
    case "SUBSTITUTION":
      return <ArrowLeftRight className="h-4 w-4 text-info" />;
    default:
      return <NotebookPen className="h-4 w-4 text-secondary" />;
  }
}

function eventDetail(event: MatchEvent): string {
  if (event.type === "SUBSTITUTION") {
    return `${playerName(event.playerOut)} → ${playerName(event.playerIn)}`;
  }
  if (event.type === "NOTE") return event.note || "—";
  const who = playerName(event.player);
  return event.assistPlayer ? `${who} · asist: ${playerName(event.assistPlayer)}` : who;
}

function EventRow({
  event,
  side,
  canManage,
  busy,
  onEdit,
  onDelete,
}: {
  event: MatchEvent;
  side: "home" | "away";
  canManage: boolean;
  busy: boolean;
  onEdit: (event: MatchEvent) => void;
  onDelete: (event: MatchEvent) => void;
}) {
  const away = side === "away";

  return (
    <li className={`flex items-start gap-2 px-3 py-3 ${away ? "flex-row-reverse text-right" : ""}`}>
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-2">
        {eventIcon(event.type)}
      </span>
      <div className="min-w-0 flex-1">
        <div className={`flex flex-wrap items-center gap-2 ${away ? "justify-end" : ""}`}>
          <span className="text-xs font-bold tabular-nums text-secondary">{event.minute}&apos;</span>
          <span className="text-sm font-semibold text-primary">{eventTitle(event)}</span>
        </div>
        <p className="mt-0.5 text-sm text-secondary">{eventDetail(event)}</p>
      </div>
      {canManage ? (
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={busy}
            onClick={() => onEdit(event)}
            className="rounded-md p-1.5 text-tertiary hover:bg-surface-3 hover:text-primary disabled:opacity-50"
            title="Dəyiş"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onDelete(event)}
            className="rounded-md p-1.5 text-tertiary hover:bg-danger-muted hover:text-danger disabled:opacity-50"
            title="Sil"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </li>
  );
}

function EventColumn({
  name,
  side,
  events,
  canManage,
  busy,
  onEdit,
  onDelete,
}: {
  name: string;
  side: "home" | "away";
  events: MatchEvent[];
  canManage: boolean;
  busy: boolean;
  onEdit: (event: MatchEvent) => void;
  onDelete: (event: MatchEvent) => void;
}) {
  const away = side === "away";

  return (
    <section className={away ? "" : "border-r border-default"}>
      <h3 className={`border-b border-default px-3 py-2.5 font-display text-lg font-bold text-primary ${away ? "text-right" : "text-left"}`}>
        {name}
      </h3>
      {events.length === 0 ? (
        <p className={`px-3 py-8 text-sm text-tertiary ${away ? "text-right" : "text-left"}`}>
          Hadisə yoxdur
        </p>
      ) : (
        <ul className="divide-y divide-default">
          {events.map((event) => (
            <EventRow
              key={event.id}
              event={event}
              side={side}
              canManage={canManage}
              busy={busy}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

export function MatchEventList({
  match,
  events,
  canManage,
  busy,
  onEdit,
  onDelete,
}: {
  match: Match;
  events: MatchEvent[];
  canManage: boolean;
  busy: boolean;
  onEdit: (event: MatchEvent) => void;
  onDelete: (event: MatchEvent) => void;
}) {
  const ordered = [...events].sort((left, right) => left.minute - right.minute || left.id - right.id);
  const homeEvents = ordered.filter((event) => event.teamId === match.homeTeamId);
  const awayEvents = ordered.filter((event) => event.teamId === match.awayTeamId);
  const unassigned = ordered.filter(
    (event) => event.teamId !== match.homeTeamId && event.teamId !== match.awayTeamId,
  );

  return (
    <div className="overflow-hidden rounded-md border border-default bg-surface-1 shadow-card">
      <div className="border-b border-default px-4 py-3">
        <h2 className="font-display text-xl font-bold text-primary">Hadisələr</h2>
      </div>
      {ordered.length === 0 ? (
        <EmptyState icon={<ListPlus />} title="Hələ hadisə yoxdur" text="Qol və ya kart əlavə edərək başla." />
      ) : (
        <div className="grid grid-cols-2">
          <EventColumn
            name={match.homeTeam.name}
            side="home"
            events={homeEvents}
            canManage={canManage}
            busy={busy}
            onEdit={onEdit}
            onDelete={onDelete}
          />
          <EventColumn
            name={match.awayTeam.name}
            side="away"
            events={awayEvents}
            canManage={canManage}
            busy={busy}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      )}
      {unassigned.length > 0 ? (
        <ul className="divide-y divide-default border-t border-default">
          {unassigned.map((event) => (
            <EventRow
              key={event.id}
              event={event}
              side="home"
              canManage={canManage}
              busy={busy}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      ) : null}
    </div>
  );
}
