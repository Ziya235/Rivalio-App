import { Link } from "react-router-dom";
import { Trash2, Trophy, Users } from "lucide-react";
import type { League } from "../../../../types/league";
import type { StandingRow } from "../../../../types/league";
import { formatDiff } from "../helpers";
import { TeamMark } from "./TeamMark";
import { EmptyState } from "../../../../components/ui";
import { ActionMenu } from "../../../../components/ActionMenu";

export function LeagueStandings({
  leagueId,
  leagueStatus,
  standings,
  deletingId,
  onRemove,
}: {
  leagueId: number;
  leagueStatus: League["status"];
  standings: StandingRow[];
  deletingId: number | null;
  onRemove: (team: { teamId: number; name: string }) => void;
}) {
  return (
    <div className="overflow-clip rounded-lg border border-default bg-surface-1 shadow-card">
      <div className="flex items-center gap-2 border-b border-default px-4 py-3">
        <Trophy className="h-4 w-4 text-brand" />
        <h2 className="text-base font-bold text-primary">Turnir cədvəli</h2>
      </div>
      {standings.length === 0 ? (
        <EmptyState icon={<Trophy />} title="Hələ komanda yoxdur" text="Mövcud komandanı liqaya dəvət et." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th className="rank">#</th>
                <th className="lead">Komanda</th>
                <th className="num" title="Oyun sayı">
                  O
                </th>
                <th className="num hidden sm:table-cell" title="Qələbə">
                  Q
                </th>
                <th className="num hidden sm:table-cell" title="Heç-heçə">
                  He
                </th>
                <th className="num hidden sm:table-cell" title="Məğlubiyyət">
                  M
                </th>
                <th className="num hidden sm:table-cell" title="Vurulan : buraxılan qollar">
                  Qol
                </th>
                <th className="num" title="Qol fərqi">
                  +
                </th>
                <th className="num" title="Xal">
                  Xal
                </th>
                <th className="w-12">
                  <span className="sr-only">Əməliyyatlar</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row, index) => (
                <tr key={row.teamId}>
                  <td className="rank font-medium text-secondary">
                    {index + 1}
                  </td>
                  <td className="lead">
                    <Link
                      to={`/admin/football/leagues/${leagueId}/teams/${row.teamId}`}
                      className="group block"
                    >
                      <TeamMark name={row.teamName} logo={row.logo} size="sm" />
                    </Link>
                  </td>
                  <td className="num text-secondary">
                    {row.played}
                  </td>
                  <td className="num hidden sm:table-cell text-secondary">
                    {row.wins}
                  </td>
                  <td className="num hidden sm:table-cell text-secondary">
                    {row.draws}
                  </td>
                  <td className="num hidden sm:table-cell text-secondary">
                    {row.losses}
                  </td>
                  <td className="num hidden sm:table-cell text-secondary">
                    {row.goalsFor}:{row.goalsAgainst}
                  </td>
                  <td className="num text-secondary">
                    {formatDiff(row.goalDifference)}
                  </td>
                  <td className="num font-bold text-primary">
                    {row.points}
                  </td>
                  <td>
                    <ActionMenu
                      label={`${row.teamName}: əməliyyatlar`}
                      items={[
                        {
                          label: "Oyunçular",
                          icon: <Users />,
                          to: `/admin/football/leagues/${leagueId}/teams/${row.teamId}`,
                        },
                        ...(leagueStatus === "DRAFT"
                          ? [
                              {
                                label: "Liqadan çıxar",
                                icon: <Trash2 />,
                                danger: true,
                                disabled: deletingId === row.teamId,
                                onClick: () => onRemove({ teamId: row.teamId, name: row.teamName }),
                              },
                            ]
                          : []),
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
