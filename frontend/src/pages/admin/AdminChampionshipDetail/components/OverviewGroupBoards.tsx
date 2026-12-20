import { RankMark, StandingsCells, StandingsHeadCells } from "../../../../components/Standings";
import type { ChampionshipGroup } from "../../../../types/championship";
import type { Match } from "../../../../types/match";
import { mediaUrl } from "../../../../api/base";
import { Badge } from "../../../../components/ui";
import { teamInitialTone } from "../../../../lib/teamAvatar";

type MiniRow = {
  teamId: number;
  name: string;
  logo: string | null;
  played: number;
  diff: number;
  points: number;
};

function isGroupMatch(match: Match): boolean {
  return !match.stage || match.stage === "GROUP_STAGE";
}

function standingsFor(group: ChampionshipGroup, matches: Match[]): MiniRow[] {
  const table = new Map<number, MiniRow & { scored: number }>();
  const ensure = (id: number, name: string, logo: string | null) => {
    const row = table.get(id) ?? { teamId: id, name, logo, played: 0, diff: 0, points: 0, scored: 0 };
    if (!row.logo && logo) row.logo = logo;
    table.set(id, row);
    return row;
  };

  for (const slot of group.teams) {
    ensure(slot.teamId, slot.team.name, slot.team.logo);
  }

  for (const match of matches) {
    if (match.groupId !== group.id || !isGroupMatch(match)) continue;
    const home = ensure(match.homeTeamId, match.homeTeam.name, match.homeTeam.logo);
    const away = ensure(match.awayTeamId, match.awayTeam.name, match.awayTeam.logo);
    if (match.status !== "FINISHED") continue;
    home.played += 1;
    away.played += 1;
    home.scored += match.homeScore;
    away.scored += match.awayScore;
    home.diff += match.homeScore - match.awayScore;
    away.diff += match.awayScore - match.homeScore;
    if (match.homeScore > match.awayScore) home.points += 3;
    else if (match.homeScore < match.awayScore) away.points += 3;
    else {
      home.points += 1;
      away.points += 1;
    }
  }

  return [...table.values()]
    .sort(
      (left, right) =>
        right.points - left.points ||
        right.diff - left.diff ||
        right.scored - left.scored ||
        left.name.localeCompare(right.name),
    )
    .map((row) => ({
      teamId: row.teamId,
      name: row.name,
      logo: row.logo,
      played: row.played,
      diff: row.diff,
      points: row.points,
    }));
}

function Mark({ name, logo }: { name: string; logo: string | null }) {
  if (logo) {
    return <img src={mediaUrl(logo)} alt="" className="h-6 w-6 shrink-0 rounded-full object-cover" />;
  }
  return (
    <span
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${teamInitialTone(name)}`}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function OverviewGroupBoards({
  groups,
  matches,
  complete,
  onOpenGroups,
}: {
  groups: ChampionshipGroup[];
  matches: Match[];
  complete: boolean;
  onOpenGroups: () => void;
}) {
  if (groups.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="font-display text-xl font-bold text-primary">Qrup mərhələsi</h2>
        <Badge variant={complete ? "neutral" : "success"}>
          {complete ? "Tamamlandı" : "Davam edir"}
        </Badge>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary">
          <span className="h-2 w-2 rounded-full bg-brand" />
          Pley-offa vəsiqə
        </span>
        <button
          type="button"
          onClick={onOpenGroups}
          className="ml-auto text-sm font-semibold text-secondary hover:text-primary"
        >
          Qruplara bax ›
        </button>
      </div>
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(17rem,1fr))]">
        {groups.map((group) => {
          const rows = standingsFor(group, matches);
          const qualifyCount = group.qualifyCount || 2;
          return (
            <article
              key={group.id}
              className="overflow-clip rounded-lg border border-default bg-surface-1 shadow-card"
            >
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="lead" colSpan={2}>
                        <h3 className="font-display text-lg font-bold tracking-normal text-primary normal-case">{group.name}</h3>
                      </th>
                      <StandingsHeadCells compact />
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center text-tertiary">Komanda yoxdur</td>
                      </tr>
                    ) : null}
                    {rows.map((row, index) => {
                      const qualifies = index < qualifyCount;
                      return (
                        <tr key={row.teamId} className={qualifies ? "is-qualified" : undefined}>
                          <td className="rank">
                            <RankMark rank={index + 1} qualifies={qualifies} />
                          </td>
                          <td className="lead">
                            <span className="flex items-center gap-2">
                              <Mark name={row.name} logo={row.logo} />
                              <span className="font-semibold text-primary">{row.name}</span>
                            </span>
                          </td>
                          <StandingsCells compact row={row} />
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
