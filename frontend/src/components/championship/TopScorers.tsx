import { Link } from "react-router-dom";
import { playerFullName } from "../../lib/championshipUi";
import type { PlayerStatistics } from "../../types/championship";
import { mediaUrl } from "../../api/base";
import { ChampEmpty, TeamCrest } from "./ChampShared";

function PlayerStatTable({
  title,
  rows,
  value,
  empty,
}: {
  title: string;
  rows: PlayerStatistics[];
  value: "goals" | "assists";
  empty: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="overflow-clip rounded-lg border border-default bg-surface-1 shadow-card">
        <div className="border-b border-default px-4 py-3">
          <p className="text-sm font-bold text-primary">{title}</p>
        </div>
        <ChampEmpty title={empty} />
      </div>
    );
  }

  return (
    <div className="overflow-clip rounded-lg border border-default bg-surface-1 shadow-card">
      <div className="border-b border-default px-4 py-3">
        <p className="text-sm font-bold text-primary">{title}</p>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th className="rank">#</th>
              <th className="lead">Oyunçu</th>
              <th className="hidden sm:table-cell">Komanda</th>
              <th className="num">
                {value === "goals" ? "Qol" : "Asist"}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${value}-${row.id}`}>
                <td className="rank font-bold text-tertiary">
                  {index + 1}
                </td>
                <td className="lead">
                  <Link
                    to={`/players/${row.id}`}
                    className="flex items-center gap-2.5 hover:text-brand"
                  >
                    {row.photo ? (
                      <img
                        src={mediaUrl(row.photo)}
                        alt=""
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-secondary">
                        {playerFullName(row).slice(0, 1)}
                      </span>
                    )}
                    <span>
                      <span className="block font-semibold text-primary">
                        {playerFullName(row)}
                      </span>
                      <span className="block text-xs text-tertiary sm:hidden">{row.team.name}</span>
                      {row.shirtNumber != null ? (
                        <span className="text-xs text-tertiary">
                          #{row.shirtNumber}
                        </span>
                      ) : null}
                    </span>
                  </Link>
                </td>
                <td className="hidden sm:table-cell">
                  <span className="flex items-center gap-2 text-secondary">
                    <TeamCrest
                      name={row.team.name}
                      logo={row.team.logo}
                      size="sm"
                    />
                    {row.team.name}
                  </span>
                </td>
                <td className="num font-black text-primary">
                  {value === "goals" ? row.goals : row.assists}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TopScorers({ rows }: { rows: PlayerStatistics[] }) {
  const goalRows = [...rows]
    .filter((row) => row.goals > 0)
    .sort(
      (a, b) =>
        b.goals - a.goals ||
        b.assists - a.assists ||
        playerFullName(a).localeCompare(playerFullName(b), "az"),
    );
  const assistRows = [...rows]
    .filter((row) => row.assists > 0)
    .sort(
      (a, b) =>
        b.assists - a.assists ||
        b.goals - a.goals ||
        playerFullName(a).localeCompare(playerFullName(b), "az"),
    );

  return (
    <div className="space-y-4">
      <PlayerStatTable
        title="Ən çox qol"
        rows={goalRows}
        value="goals"
        empty="Hələ qol yoxdur."
      />
      <PlayerStatTable
        title="Ən çox asist"
        rows={assistRows}
        value="assists"
        empty="Hələ asist yoxdur."
      />
    </div>
  );
}
