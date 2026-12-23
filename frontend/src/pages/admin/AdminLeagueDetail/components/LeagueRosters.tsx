import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Users } from "lucide-react";
import { fetchLeagueRosters } from "../../../../api/admin";
import { Badge, EmptyState } from "../../../../components/ui";
import { Skeleton } from "../../../../components/Skeleton";
import { RosterEntryModal, RosterList } from "../../../../components/admin/roster";
import { formatRosterDate } from "../../../../lib/rosterStatus";
import type { LeagueRosters as LeagueRostersData, RosterEntry } from "../../../../types/roster";
import { TeamMark } from "./TeamMark";

/**
 * Every team of the league with its league roster. Teams with players waiting
 * for approval come first, so the admin sees what needs a decision.
 */
export function LeagueRosters({ leagueId }: { leagueId: number }) {
  const [data, setData] = useState<LeagueRostersData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<RosterEntry | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await fetchLeagueRosters(leagueId));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Heyətlər yüklənmədi");
    }
  }, [leagueId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <p className="py-8 text-center text-sm text-danger">{error}</p>;
  if (!data) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }
  if (data.teams.length === 0) {
    return (
      <EmptyState
        icon={<Users />}
        title="Liqada hələ komanda yoxdur"
        text="Komanda liqaya qoşulanda onun heyəti ilkin təsdiqli heyət kimi burada görünəcək."
      />
    );
  }

  const teams = [...data.teams].sort(
    (a, b) => b.counts.pending - a.counts.pending || a.team.name.localeCompare(b.team.name),
  );
  const pendingTotal = teams.reduce((sum, t) => sum + t.counts.pending, 0);

  return (
    <div className="space-y-4">
      <p className="text-sm text-secondary">
        {pendingTotal > 0
          ? `${pendingTotal} oyunçu təsdiq gözləyir. Liqaya qoşulandan sonra əlavə olunan oyunçu təsdiqlənənə qədər rəsmi oyunlarda iştirak edə bilməz.`
          : "Təsdiq gözləyən oyunçu yoxdur. Liqaya qoşulandan sonra əlavə olunan oyunçular burada “Yeni” kimi görünəcək."}
      </p>
      {teams.map(({ team, joinedAt, counts, players }) => (
        <section
          key={team.id}
          className={`overflow-clip rounded-lg border bg-surface-1 shadow-card ${
            counts.pending > 0 ? "border-warning/60" : "border-default"
          }`}
        >
          <Link
            to={`/admin/football/leagues/${leagueId}/teams/${team.id}`}
            className="flex flex-wrap items-center gap-3 border-b border-default px-4 py-3 transition hover:bg-surface-2"
          >
            <span className="min-w-0 flex-1">
              <TeamMark name={team.name} logo={team.logo} />
              <span className="mt-0.5 block pl-10 text-xs text-secondary">
                {counts.total} oyunçu · qoşulub {formatRosterDate(joinedAt)}
              </span>
            </span>
            <span className="flex flex-wrap gap-1">
              {counts.pending > 0 ? <Badge variant="warning">{counts.pending} gözləmədə</Badge> : null}
              {counts.added > 0 ? <Badge variant="brand">{counts.added} yeni</Badge> : null}
              {counts.rejected > 0 ? <Badge variant="danger">{counts.rejected} rədd</Badge> : null}
              {counts.removed > 0 ? <Badge variant="neutral">{counts.removed} çıxarılıb</Badge> : null}
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-brand">
              Tarixçə
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          </Link>
          <RosterList entries={players} onSelect={setSelected} />
        </section>
      ))}

      <RosterEntryModal
        leagueId={leagueId}
        entry={selected}
        onClose={() => setSelected(null)}
        onReviewed={() => void load()}
      />
    </div>
  );
}
