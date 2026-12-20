import { useMemo, useState } from "react";
import { Search, SearchX, Trophy } from "lucide-react";
import { inputClass } from "../../../../components/admin/AdminModal";
import type { League } from "../../../../types/league";
import { LeagueTable } from "./LeagueTable";
import { EmptyState } from "../../../../components/ui";
import { SkeletonRows } from "../../../../components/Skeleton";
import { CreateLeagueButton } from "./CreateLeagueButton";

export function LeagueList({
  leagues,
  loading,
  error,
  onCreate,
}: {
  leagues: League[];
  loading: boolean;
  error: string | null;
  onCreate: () => void;
}) {
  const [search, setSearch] = useState("");
  const query = search.trim();

  const filtered = useMemo(() => {
    const needle = query.toLowerCase();
    if (!needle) return leagues;
    return leagues.filter(
      (league) =>
        league.name.toLowerCase().includes(needle) ||
        (league.season || "").toLowerCase().includes(needle) ||
        (league.description || "").toLowerCase().includes(needle),
    );
  }, [leagues, query]);

  return (
    <div className="overflow-clip rounded-lg border border-default bg-surface-1 shadow-card">
      <div className="flex flex-col gap-3 border-b border-default px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-bold text-primary">Mövcud liqalar</h2>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Liqa axtar"
            placeholder="Axtarış..."
            className={`${inputClass} pl-9`}
          />
        </div>
      </div>

      {loading ? (
        <SkeletonRows />
      ) : error ? (
        <p className="px-4 py-12 text-center text-sm text-danger">{error}</p>
      ) : filtered.length === 0 ? (
        query ? (
          <EmptyState icon={<SearchX />} title="Nəticə tapılmadı" text={`"${query}" üzrə liqa yoxdur.`} />
        ) : (
          <EmptyState
            icon={<Trophy />}
            title="Hələ liqa yoxdur"
            text="İlk liqanı yarat, sonra komandaları dəvət et."
            action={<CreateLeagueButton onClick={onCreate} />}
          />
        )
      ) : (
        <LeagueTable leagues={filtered} />
      )}
    </div>
  );
}
