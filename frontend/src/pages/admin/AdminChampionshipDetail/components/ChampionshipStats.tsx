import { type ReactNode } from "react";
import { CircleDot, Handshake, Target } from "lucide-react";
import { mediaUrl } from "../../../../api/base";
import type { ChampScorerRow } from "../constants";
import { playerDisplayName } from "../helpers";
import { EmptyState } from "../../../../components/ui";

export function ChampionshipStatsBlock({
  players,
}: {
  players: ChampScorerRow[];
}) {
  const goalRows = [...players]
    .filter((row) => row.goals > 0)
    .sort(
      (a, b) =>
        b.goals - a.goals ||
        b.assists - a.assists ||
        playerDisplayName(a).localeCompare(playerDisplayName(b), "az"),
    );
  const assistRows = [...players]
    .filter((row) => row.assists > 0)
    .sort(
      (a, b) =>
        b.assists - a.assists ||
        b.goals - a.goals ||
        playerDisplayName(a).localeCompare(playerDisplayName(b), "az"),
    );

  return (
    <div className="space-y-4">
      <ChampionshipPlayerStatTable
        title="Ən çox qol"
        icon={<CircleDot className="h-4 w-4 text-success" />}
        rows={goalRows}
        value="goals"
        empty="Hələ qol yoxdur."
      />
      <ChampionshipPlayerStatTable
        title="Ən çox asist"
        icon={<Handshake className="h-4 w-4 text-info" />}
        rows={assistRows}
        value="assists"
        empty="Hələ asist yoxdur."
      />
    </div>
  );
}

export function ChampionshipPlayerStatTable({
  title,
  icon,
  rows,
  value,
  empty,
}: {
  title: string;
  icon: ReactNode;
  rows: ChampScorerRow[];
  value: "goals" | "assists";
  empty: string;
}) {
  return (
    <section className="overflow-clip rounded-lg border border-default bg-surface-1 shadow-card">
      <div className="flex items-center gap-2 border-b border-default px-4 py-3">
        {icon}
        <h3 className="font-display text-lg font-bold text-primary">{title}</h3>
      </div>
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
                <th className="num">
                  {value === "goals" ? "Qol" : "Asist"}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id}>
                  <td className="rank font-bold text-tertiary">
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
                          {playerDisplayName(row).slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <span>
                        <span className="block font-semibold text-primary">
                          {playerDisplayName(row)}
                        </span>
                        <span className="block text-xs text-tertiary sm:hidden">{row.teamName}</span>
                        {row.shirtNumber != null ? (
                          <span className="text-xs text-tertiary">
                            #{row.shirtNumber}
                          </span>
                        ) : null}
                      </span>
                    </div>
                  </td>
                  <td className="hidden sm:table-cell">
                    <div className="flex items-center gap-2">
                      {row.teamLogo ? (
                        <img
                          src={mediaUrl(row.teamLogo)}
                          alt=""
                          className="h-5 w-5 rounded-full object-cover"
                        />
                      ) : null}
                      <span className="truncate text-secondary">
                        {row.teamName}
                      </span>
                    </div>
                  </td>
                  <td className="num text-base font-black text-primary">
                    {value === "goals" ? row.goals : row.assists}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
