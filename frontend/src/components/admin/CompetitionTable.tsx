import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Search, SearchX } from "lucide-react";
import { mediaUrl } from "../../api/base";
import type { CompetitionPhase } from "../../lib/competitionStatus";
import { PhaseBadge, VisibilityBadge } from "../CompetitionBadges";
import { SkeletonRows } from "../Skeleton";
import { EmptyState } from "../ui";
import { inputClass } from "./AdminModal";

export type CompetitionRow = {
  id: number;
  to: string;
  name: string;
  logo: string | null;
  /** Short facts under the name, e.g. the format. */
  details?: string;
  teams: number;
  date: string | null;
  visibility?: "PUBLIC" | "PRIVATE";
  phase: CompetitionPhase;
  /** Extra text the search looks through. */
  keywords?: string;
};

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

function Logo({ name, logo }: { name: string; logo: string | null }) {
  if (logo) {
    return <img src={mediaUrl(logo)} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />;
  }
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-muted text-sm font-bold text-brand">
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/** The one list of leagues and championships in the admin panel. */
export function CompetitionTable({
  title,
  noun,
  nameLabel,
  dateLabel,
  rows,
  loading,
  error,
  empty,
}: {
  title: string;
  /** "liqa" or "çempionat", for the search texts. */
  noun: string;
  nameLabel: string;
  dateLabel: string;
  rows: CompetitionRow[];
  loading: boolean;
  error: string | null;
  empty: ReactNode;
}) {
  const [search, setSearch] = useState("");
  const query = search.trim();

  const visible = useMemo(() => {
    const needle = query.toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) => `${row.name}\n${row.keywords ?? ""}`.toLowerCase().includes(needle));
  }, [rows, query]);

  return (
    <section className="overflow-clip rounded-lg border border-default bg-surface-1 shadow-card">
      <div className="flex flex-col gap-3 border-b border-default px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-xl font-bold text-primary">{title}</h2>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label={`${title} üzrə axtarış`}
            placeholder="Axtarış..."
            className={`${inputClass} pl-9`}
          />
        </div>
      </div>

      {loading ? (
        <SkeletonRows />
      ) : error ? (
        <p className="px-4 py-12 text-center text-sm text-danger">{error}</p>
      ) : visible.length === 0 ? (
        query ? (
          <EmptyState icon={<SearchX />} title="Nəticə tapılmadı" text={`"${query}" üzrə ${noun} yoxdur.`} />
        ) : (
          empty
        )
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th className="lead">{nameLabel}</th>
                <th className="num hidden sm:table-cell">Komandalar</th>
                <th className="hidden pl-8 md:table-cell">{dateLabel}</th>
                <th className="hidden pl-8 sm:table-cell">Görünürlük</th>
                <th className="pl-8">Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id} className="relative">
                  <td className="lead">
                    <Link to={row.to} className="flex items-center gap-3 py-1 after:absolute after:inset-0">
                      <Logo name={row.name} logo={row.logo} />
                      <span>
                        <span className="block font-semibold text-primary">{row.name}</span>
                        {row.details ? <span className="block text-xs text-tertiary">{row.details}</span> : null}
                        <span className="block text-xs text-tertiary sm:hidden">
                          {row.teams} komanda · {row.visibility === "PRIVATE" ? "Özəl" : "İctimai"}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="num hidden text-secondary sm:table-cell">{row.teams}</td>
                  <td className="hidden pl-8 text-secondary md:table-cell">{formatDate(row.date)}</td>
                  <td className="hidden pl-8 sm:table-cell">
                    <VisibilityBadge visibility={row.visibility} />
                  </td>
                  <td className="pl-8">
                    <PhaseBadge phase={row.phase} />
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
