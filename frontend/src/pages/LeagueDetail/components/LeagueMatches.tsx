import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Crosshair, Radio } from "lucide-react";
import { mediaUrl } from "../../../api/base";
import { formatMatchStamp } from "../../../lib/championshipUi";
import { livePlayingMinute } from "../../../lib/matchClock";
import {
  buildLeagueRounds,
  getCurrentRound,
  ROUND_STATUS_LABEL,
  type LeagueRoundGroup,
} from "../../../lib/leagueRounds";
import type { Match, MatchStatus } from "../../../types/match";

type MatchView = "all" | "live" | "current";

function statusBadgeClass(status: MatchStatus): string {
  switch (status) {
    case "LIVE":
      return "bg-danger-muted text-danger ring-1 ring-danger/30";
    case "FINISHED":
      return "bg-success-muted text-success ring-1 ring-success/30";
    case "CANCELLED":
    case "POSTPONED":
      return "bg-surface-2 text-tertiary ring-1 ring-default";
    default:
      return "bg-info-muted text-info ring-1 ring-info/30";
  }
}

const STATUS_LABEL: Record<MatchStatus, string> = {
  SCHEDULED: "Planlı",
  LIVE: "Canlı",
  FINISHED: "Bitib",
  CANCELLED: "Ləğv",
  POSTPONED: "Təxirə",
};

function chipClass(round: LeagueRoundGroup, selected: boolean): string {
  if (selected) {
    return "border-brand bg-brand text-on-brand";
  }
  if (round.status === "completed") {
    return "border-success/30 bg-success-muted text-success hover:border-success";
  }
  if (round.status === "current") {
    return "border-info/30 bg-info-muted text-info hover:border-info";
  }
  return "border-default bg-surface-2 text-secondary hover:bg-surface-3";
}

function RoundNavigation({
  rounds,
  activeKey,
  onSelect,
}: {
  rounds: LeagueRoundGroup[];
  activeKey: string;
  onSelect: (key: string) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const activeIndex = Math.max(
    0,
    rounds.findIndex((round) => round.key === activeKey),
  );
  const completedCount = rounds.filter((round) => round.status === "completed").length;
  const arrowClass = `inline-flex h-[4.25rem] w-16 shrink-0 items-center justify-center rounded-md border disabled:cursor-not-allowed disabled:opacity-40 border-default bg-surface-2 text-secondary hover:bg-surface-3`;

  useEffect(() => {
    const scroller = scrollerRef.current;
    const item = itemRefs.current[activeKey];
    if (!scroller || !item) return;
    const scrollerRect = scroller.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    const delta =
      itemRect.left - scrollerRect.left - (scrollerRect.width - itemRect.width) / 2;
    scroller.scrollBy({ left: delta, behavior: "smooth" });
  }, [activeKey]);

  const selectByOffset = (offset: number) => {
    const next = rounds[activeIndex + offset];
    if (next) onSelect(next.key);
  };

  return (
    <div className="flex items-start gap-2">
      <button
        type="button"
        aria-label="Əvvəlki tur"
        disabled={activeIndex <= 0}
        onClick={() => selectByOffset(-1)}
        className={arrowClass}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <div ref={scrollerRef} className="min-w-0 flex-1 overflow-x-auto pb-0.5">
        <div className="inline-flex min-w-full flex-col">
          <div className="flex gap-2">
            {rounds.map((round) => {
              const selected = round.key === activeKey;
              return (
                <button
                  key={round.key}
                  type="button"
                  ref={(node) => {
                    itemRefs.current[round.key] = node;
                  }}
                  onClick={() => onSelect(round.key)}
                  title={ROUND_STATUS_LABEL[round.status]}
                  className={`flex h-[4.25rem] w-16 shrink-0 flex-col items-center justify-center rounded-md border transition ${chipClass(round, selected)}`}
                >
                  <span className="text-xs font-semibold tracking-wide opacity-70">TUR</span>
                  <span className="text-lg font-bold leading-none tabular-nums">
                    {round.round ?? "—"}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-surface-3">
            <div
              className="h-full rounded-full bg-success"
              style={{
                width: `${rounds.length === 0 ? 0 : (completedCount / rounds.length) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-label="Növbəti tur"
        disabled={activeIndex >= rounds.length - 1}
        onClick={() => selectByOffset(1)}
        className={arrowClass}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}

function MatchRow({
  match,
  onOpen,
  nowMs,
}: {
  match: Match;
  onOpen: (match: Match) => void;
  nowMs: number;
}) {
  const muted = "text-secondary";
  const soft = "text-secondary";
  const pending = match.status === "SCHEDULED" || match.status === "POSTPONED";
  const playingMinute = livePlayingMinute(match, nowMs);

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(match)}
        className="flex w-full cursor-pointer flex-col gap-3 px-4 py-4 text-left transition sm:flex-row sm:items-center sm:gap-4 hover:bg-surface-2"
      >
        <div className={`flex w-full shrink-0 items-center gap-2 text-xs sm:w-44 sm:flex-col sm:items-start sm:gap-1 ${muted}`}>
          <span className={`inline-flex items-center gap-1 font-medium ${soft}`}>
            <Calendar className="h-3.5 w-3.5" />
            {formatMatchStamp(match.scheduledAt)}
          </span>
          <span className="truncate">{match.venue || "Meydan yoxdur"}</span>
        </div>
        <div className="grid min-w-0 flex-1 grid-cols-[1fr_auto_1fr] items-center gap-3">
          <TeamSide name={match.homeTeam.name} logo={match.homeTeam.logo} align="right" />
          <div className="min-w-[4.5rem] text-center">
            {pending ? (
              <span
                className="inline-flex min-w-14 items-center justify-center rounded-md border border-dashed px-2 py-1 text-sm font-bold tracking-wide border-strong text-tertiary"
              >
                vs
              </span>
            ) : (
              <span
                className="inline-flex min-w-14 items-center justify-center rounded-md px-2 py-1 text-sm font-black tabular-nums bg-inverse text-inverse"
              >
                {match.homeScore} : {match.awayScore}
              </span>
            )}
            {playingMinute != null ? (
              <span className="mt-0.5 flex items-center justify-center gap-1 text-xs font-semibold text-danger">
                <Radio className="h-3 w-3 animate-pulse" />
                {playingMinute}&apos;
              </span>
            ) : null}
          </div>
          <TeamSide name={match.awayTeam.name} logo={match.awayTeam.logo} />
        </div>
        <div className="flex items-center justify-end sm:w-28">
          <span className={`inline-flex rounded-sm px-2 py-0.5 text-xs font-semibold ${statusBadgeClass(match.status)}`}>
            {STATUS_LABEL[match.status]}
          </span>
        </div>
      </button>
    </li>
  );
}

function TeamSide({
  name,
  logo,
  align = "left",
}: {
  name: string;
  logo: string | null;
  align?: "left" | "right";
}) {
  const mark = logo ? (
    <img src={mediaUrl(logo)} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
  ) : (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-brand-muted text-brand"
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );

  return (
    <div className={`flex min-w-0 items-center gap-2 ${align === "right" ? "flex-row-reverse text-right" : ""}`}>
      {mark}
      <span className="truncate font-semibold text-primary">{name}</span>
    </div>
  );
}

function statusTone(status: LeagueRoundGroup["status"]): string {
  if (status === "completed") {
    return "bg-success-muted text-success";
  }
  if (status === "current") {
    return "bg-info-muted text-info";
  }
  return "bg-surface-3 text-secondary";
}

function RoundCard({
  round,
  onOpen,
  nowMs,
}: {
  round: LeagueRoundGroup;
  onOpen: (match: Match) => void;
  nowMs: number;
}) {
  const card = "border-default bg-surface-1";
  const border = "border-default";

  return (
    <section className={`overflow-hidden rounded-lg border ${card}`}>
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 ${border}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-primary">
              {round.label}
            </h3>
            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusTone(round.status)}`}>
              {ROUND_STATUS_LABEL[round.status]}
            </span>
          </div>
          {round.dateLabel ? (
            <p className="mt-0.5 text-xs text-secondary">
              {round.dateLabel}
            </p>
          ) : null}
        </div>
        <span className="text-xs font-semibold text-tertiary">
          {round.matches.length} oyun
        </span>
      </div>
      <ul className="divide-y divide-default">
        {round.matches.map((match) => (
          <MatchRow key={match.id} match={match} onOpen={onOpen} nowMs={nowMs} />
        ))}
      </ul>
    </section>
  );
}

function EmptyMatches({ text }: { text: string }) {
  return (
    <section className="overflow-hidden rounded-lg border border-default bg-surface-1">
      <p className="px-4 py-8 text-center text-sm text-secondary">{text}</p>
    </section>
  );
}

export function LeagueMatches({
  leagueId,
  matches,
  onOpenMatch,
}: {
  leagueId: number;
  matches: Match[];
  onOpenMatch: (match: Match) => void;
}) {
  const [matchView, setMatchView] = useState<MatchView>("current");
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState(() => Date.now());
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setMatchView("current");
    setPickedKey(null);
  }, [leagueId]);

  useEffect(() => {
    setFetchedAt(Date.now());
    setNowMs(Date.now());
  }, [matches]);

  const hasLive = matches.some((match) => match.status === "LIVE");
  useEffect(() => {
    if (!hasLive) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasLive]);

  const serverNow = matches.find((match) => match.serverNow)?.serverNow;
  const clockOffset = serverNow ? new Date(serverNow).getTime() - fetchedAt : 0;
  const alignedNow = nowMs + (Number.isNaN(clockOffset) ? 0 : clockOffset);

  const liveMatches = useMemo(
    () =>
      matches
        .filter((match) => match.status === "LIVE")
        .sort(
          (left, right) =>
            (left.round ?? Number.MAX_SAFE_INTEGER) -
              (right.round ?? Number.MAX_SAFE_INTEGER) || left.id - right.id,
        ),
    [matches],
  );
  const rounds = useMemo(() => buildLeagueRounds(matches), [matches]);
  const current = getCurrentRound(rounds);
  const active = rounds.find((round) => round.key === pickedKey) ?? current ?? null;
  const completedCount = rounds.filter((round) => round.status === "completed").length;

  const pillClass = (activePill: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
      activePill
        ? "bg-info-muted text-info ring-1 ring-info/30"
        : "bg-surface-2 text-secondary ring-1 ring-default hover:bg-surface-3"
    }`;

  return (
    <div className="space-y-4">
      <section className="rounded-lg border p-4 border-default bg-surface-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setMatchView("all")} className={pillClass(matchView === "all")}>
              Bütün turlar
            </button>
            <button type="button" onClick={() => setMatchView("live")} className={pillClass(matchView === "live")}>
              <span className="h-1.5 w-1.5 rounded-full bg-danger" />
              Canlı
              {liveMatches.length > 0 ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-solid px-1.5 text-xs font-bold text-on-solid">
                  {liveMatches.length}
                </span>
              ) : null}
            </button>
            <button type="button" onClick={() => setMatchView("current")} className={pillClass(matchView === "current")}>
              <Crosshair className="h-3.5 w-3.5" />
              Cari tur
            </button>
          </div>
          {rounds.length > 0 ? (
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-success" />
                Tamamlanıb
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-info" />
                Cari
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] border border-strong" />
                Qarşıdadır
              </span>
              <span className="text-tertiary">
                {completedCount} / {rounds.length} tur
              </span>
            </div>
          ) : null}
        </div>

        {matchView === "current" && rounds.length > 0 && active ? (
          <div className="mt-4">
            <RoundNavigation
              rounds={rounds}
              activeKey={active.key}
              onSelect={setPickedKey}
            />
          </div>
        ) : null}
      </section>

      {matchView === "live" ? (
        liveMatches.length === 0 ? (
          <EmptyMatches text="Hazırda canlı oyun yoxdur." />
        ) : (
          <section className="overflow-hidden rounded-lg border border-default bg-surface-1">
            <ul className="divide-y divide-default">
              {liveMatches.map((match) => (
                <MatchRow key={match.id} match={match} onOpen={onOpenMatch} nowMs={alignedNow} />
              ))}
            </ul>
          </section>
        )
      ) : rounds.length === 0 || !active ? (
        <EmptyMatches text="Bu liqada hələ oyun yoxdur." />
      ) : matchView === "all" ? (
        <div className="space-y-4">
          {rounds.map((round) => (
            <RoundCard key={round.key} round={round} onOpen={onOpenMatch} nowMs={alignedNow} />
          ))}
        </div>
      ) : (
        <RoundCard round={active} onOpen={onOpenMatch} nowMs={alignedNow} />
      )}
    </div>
  );
}
