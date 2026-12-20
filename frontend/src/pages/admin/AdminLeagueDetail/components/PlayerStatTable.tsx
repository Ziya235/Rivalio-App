import { mediaUrl } from "../../../../api/base";
import type { LeaguePlayerRow } from "../../../../types/league";
import { playerName } from "../helpers";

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
    <div className="overflow-hidden rounded-md border border-default bg-surface-1 shadow-card">
      {rows.length === 0 ? (
        <p className="px-4 py-12 text-center text-sm text-secondary">{empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-default bg-surface-2 text-caption uppercase text-secondary">
                <th className="px-3 py-3 text-center">#</th>
                <th className="px-3 py-3">Oyunçu</th>
                <th className="px-3 py-3">Komanda</th>
                <th className="px-2 py-3 text-center">O</th>
                {columns === "goals" || columns === "ga" ? (
                  <th className="px-2 py-3 text-center">Qol</th>
                ) : null}
                {columns === "assists" || columns === "ga" ? (
                  <th className="px-2 py-3 text-center">Asist</th>
                ) : null}
                {columns === "ga" ? (
                  <th className="px-2 py-3 text-center">Cəmi</th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id} className="border-b border-default hover:bg-surface-2">
                  <td className="px-3 py-3 text-center font-medium text-secondary">
                    {index + 1}
                  </td>
                  <td className="px-3 py-3">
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
                        {row.shirtNumber != null ? (
                          <span className="text-xs text-tertiary">#{row.shirtNumber}</span>
                        ) : null}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-secondary">{row.team.name}</td>
                  <td className="px-2 py-3 text-center text-secondary">{row.matchesPlayed}</td>
                  {columns === "goals" || columns === "ga" ? (
                    <td className="px-2 py-3 text-center font-bold text-primary">{row.goals}</td>
                  ) : null}
                  {columns === "assists" || columns === "ga" ? (
                    <td className="px-2 py-3 text-center font-bold text-primary">{row.assists}</td>
                  ) : null}
                  {columns === "ga" ? (
                    <td className="px-2 py-3 text-center font-extrabold text-primary">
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
