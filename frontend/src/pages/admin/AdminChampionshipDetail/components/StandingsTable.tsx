import type { StandingRow } from "../../../../types/championship";
import { RankMark, StandingsCells, StandingsHeadCells } from "../../../../components/Standings";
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
            <StandingsHeadCells />
            <th className="hidden text-center! md:table-cell">Forma</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const qualifies = row.rank <= qualifyCount;
            const form = formByTeam[row.teamId] ?? [];
            return (
              <tr key={row.teamId} className={qualifies ? "is-qualified" : undefined}>
                <td className="rank">
                  <RankMark rank={row.rank} qualifies={qualifies} />
                </td>
                <td className="lead">
                  <TeamMark name={row.team.name} logo={row.team.logo} size="sm" />
                </td>
                <StandingsCells row={{ ...row, diff: row.goalDiff }} />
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
