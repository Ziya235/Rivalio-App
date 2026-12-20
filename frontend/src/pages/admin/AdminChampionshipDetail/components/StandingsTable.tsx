import type { StandingRow } from "../../../../types/championship";
import { formatDiff } from "../helpers";
import { TeamMark } from "./TeamMark";
import { EmptyState } from "../../../../components/ui";
import { Table2 } from "lucide-react";

export type FormMark = "Q" | "H" | "M";

const FORM_CLASS: Record<FormMark, string> = {
  Q: "bg-success-muted text-success",
  H: "bg-surface-2 text-secondary",
  M: "bg-danger-muted text-danger",
};

export function StandingsTable({
  rows,
  formByTeam = {},
  qualifyCount = 2,
}: {
  rows: StandingRow[];
  formByTeam?: Record<number, FormMark[]>;
  qualifyCount?: number;
}) {
  if (rows.length === 0) {
    return <EmptyState icon={<Table2 />} title="Cədvəl hələ boşdur" text="Komandalar qrupa düşəndən sonra burada görünəcək." />;
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th className="rank">#</th>
            <th className="lead">Komanda</th>
            <th className="num">O</th>
            <th className="num hidden sm:table-cell">Q</th>
            <th className="num hidden sm:table-cell">H</th>
            <th className="num hidden sm:table-cell">M</th>
            <th className="num hidden sm:table-cell">Qol</th>
            <th className="num">+/-</th>
            <th className="num">Xal</th>
            <th className="hidden md:table-cell">Forma</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const qualifies = row.rank <= qualifyCount;
            const diff = row.goalDiff;
            const form = formByTeam[row.teamId] ?? [];
            return (
              <tr key={row.teamId} className={qualifies ? "is-qualified" : undefined}>
                <td className="rank">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-sm text-xs font-black ${
                      qualifies ? "bg-brand text-on-brand" : "bg-surface-2 text-secondary"
                    }`}
                  >
                    {row.rank}
                  </span>
                </td>
                <td className="lead">
                  <TeamMark name={row.team.name} logo={row.team.logo} size="sm" />
                </td>
                <td className="num text-secondary">{row.played}</td>
                <td className="num hidden sm:table-cell text-secondary">{row.won}</td>
                <td className="num hidden sm:table-cell text-secondary">{row.drawn}</td>
                <td className="num hidden sm:table-cell text-secondary">{row.lost}</td>
                <td className="num hidden sm:table-cell text-secondary">
                  {row.goalsFor}:{row.goalsAgainst}
                </td>
                <td className={`num text-xs font-bold ${ diff > 0 ? "text-success" : diff < 0 ? "text-danger" : "text-tertiary" }`}>
                  {formatDiff(diff)}
                </td>
                <td className="num text-base font-black text-primary">
                  {row.points}
                </td>
                <td className="hidden md:table-cell">
                  <div className="flex items-center justify-center gap-1">
                    {Array.from({ length: 5 }, (_, index) => {
                      const mark = form[index - (5 - form.length)];
                      if (!mark) {
                        return (
                          <span
                            key={`${row.teamId}-empty-${index}`}
                            className="inline-flex h-5 w-5 rounded-sm bg-surface-2"
                          />
                        );
                      }
                      return (
                        <span
                          key={`${row.teamId}-${index}`}
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-sm text-xs font-black ${FORM_CLASS[mark]}`}
                        >
                          {mark}
                        </span>
                      );
                    })}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
