import type { StandingRow } from "../../../../types/championship";
import { formatDiff } from "../helpers";
import { TeamMark } from "./TeamMark";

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
    return <p className="px-4 py-8 text-center text-sm text-secondary">Cədvəl hələ boşdur.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-default text-caption uppercase text-tertiary">
            <th className="w-10 px-3 py-2.5 text-center">#</th>
            <th className="px-2 py-2.5">Komanda</th>
            <th className="px-2 py-2.5 text-center">O</th>
            <th className="px-2 py-2.5 text-center">Q</th>
            <th className="px-2 py-2.5 text-center">H</th>
            <th className="px-2 py-2.5 text-center">M</th>
            <th className="px-2 py-2.5 text-center">Qol</th>
            <th className="px-2 py-2.5 text-center">+/-</th>
            <th className="px-3 py-2.5 text-center">Xal</th>
            <th className="px-2 py-2.5 text-center">Forma</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const qualifies = row.rank <= qualifyCount;
            const diff = row.goalDiff;
            const form = formByTeam[row.teamId] ?? [];
            return (
              <tr key={row.teamId} className="border-b border-default last:border-0">
                <td className="px-3 py-3 text-center">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-sm text-xs font-black ${
                      qualifies ? "bg-brand text-on-brand" : "bg-surface-2 text-secondary"
                    }`}
                  >
                    {row.rank}
                  </span>
                </td>
                <td className="px-2 py-3">
                  <TeamMark name={row.team.name} logo={row.team.logo} size="sm" />
                </td>
                <td className="px-2 py-3 text-center tabular-nums text-secondary">{row.played}</td>
                <td className="px-2 py-3 text-center tabular-nums text-secondary">{row.won}</td>
                <td className="px-2 py-3 text-center tabular-nums text-secondary">{row.drawn}</td>
                <td className="px-2 py-3 text-center tabular-nums text-secondary">{row.lost}</td>
                <td className="px-2 py-3 text-center tabular-nums text-secondary">
                  {row.goalsFor}:{row.goalsAgainst}
                </td>
                <td
                  className={`px-2 py-3 text-center text-xs font-bold tabular-nums ${
                    diff > 0 ? "text-success" : diff < 0 ? "text-danger" : "text-tertiary"
                  }`}
                >
                  {formatDiff(diff)}
                </td>
                <td className="px-3 py-3 text-center text-base font-black tabular-nums text-primary">
                  {row.points}
                </td>
                <td className="px-2 py-3">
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
