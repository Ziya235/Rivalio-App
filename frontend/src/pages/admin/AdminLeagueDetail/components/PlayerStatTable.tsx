import { mediaUrl } from "../../../../api/base";
import type { LeaguePlayerRow } from "../../../../types/league";
import { playerName } from "../helpers";
import { EmptyState } from "../../../../components/ui";
import { Target } from "lucide-react";

export function PlayerStatTable({
  rows,
  empty,
  columns,
}: {
  rows: LeaguePlayerRow[];
  empty: string;
  columns: "goals" | "assists" | "ga";
}) {
  return (
    <div className="overflow-clip rounded-lg border border-default bg-surface-1 shadow-card">
      {rows.length === 0 ? (
        <EmptyState icon={<Target />} title={empty} text="Oyunlar başlayandan sonra cədvəl dolacaq." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th className="rank">#</th>
                <th className="lead">Oyunçu</th>
                <th className="hidden sm:table-cell">Komanda</th>
                <th className="num">O</th>
                {columns === "goals" || columns === "ga" ? (
                  <th className="num">Qol</th>
                ) : null}
                {columns === "assists" || columns === "ga" ? (
                  <th className="num">Asist</th>
                ) : null}
                {columns === "ga" ? (
                  <th className="num">Cəmi</th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id}>
                  <td className="rank font-medium text-secondary">
                    {index + 1}
                  </td>
                  <td className="lead">
                    <div className="flex items-center gap-2.5">
                      {row.photo ? (
                        <img
                          src={mediaUrl(row.photo)}
                          alt=""
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-secondary">
                          {playerName(row).slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <span>
                        <span className="block font-semibold text-primary">{playerName(row)}</span>
                        <span className="block text-xs text-tertiary sm:hidden">{row.team.name}</span>
                        {row.shirtNumber != null ? (
                          <span className="text-xs text-tertiary">#{row.shirtNumber}</span>
                        ) : null}
                      </span>
                    </div>
                  </td>
                  <td className="hidden sm:table-cell text-secondary">{row.team.name}</td>
                  <td className="num text-secondary">{row.matchesPlayed}</td>
                  {columns === "goals" || columns === "ga" ? (
                    <td className="num font-bold text-primary">{row.goals}</td>
                  ) : null}
                  {columns === "assists" || columns === "ga" ? (
                    <td className="num font-bold text-primary">{row.assists}</td>
                  ) : null}
                  {columns === "ga" ? (
                    <td className="num font-extrabold text-primary">
                      {row.goals + row.assists}
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
