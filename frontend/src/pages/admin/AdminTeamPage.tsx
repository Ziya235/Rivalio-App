import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronRight, History, UserMinus, Users } from "lucide-react";
import { AdminPageShell } from "../../components/admin/AdminLayout";
import { fetchTeam } from "../../api/leagues";
import { fetchTeamRoster } from "../../api/admin";
import { mediaUrl } from "../../api/base";
import type { TeamDetail } from "../../types/league";
import type { RosterEntry, TeamRosterWithHistory } from "../../types/roster";
import { Badge, EmptyState } from "../../components/ui";
import { SkeletonPage } from "../../components/Skeleton";
import {
  RosterEntryModal,
  RosterHistory,
  RosterList,
} from "../../components/admin/roster";
import { formatRosterDate } from "../../lib/rosterStatus";

export function AdminTeamPage() {
  const { leagueId: leagueIdParam, teamId: teamIdParam } = useParams();
  const leagueId = Number(leagueIdParam);
  const teamId = Number(teamIdParam);

  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [roster, setRoster] = useState<TeamRosterWithHistory | null>(null);
  const [selected, setSelected] = useState<RosterEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!Number.isInteger(leagueId) || leagueId <= 0) {
      setError("Yanlış liqa");
      setLoading(false);
      return;
    }
    if (!Number.isInteger(teamId) || teamId <= 0) {
      setError("Yanlış komanda");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [data, rosterData] = await Promise.all([
        fetchTeam(leagueId, teamId),
        fetchTeamRoster(leagueId, teamId),
      ]);
      setTeam(data);
      setRoster(rosterData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Komanda yüklənmədi");
      setTeam(null);
    } finally {
      setLoading(false);
    }
  }, [leagueId, teamId]);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(
    () =>
      new Map(
        (team?.players ?? []).map((p) => [p.id, { goals: p.goals ?? 0, assists: p.assists ?? 0 }]),
      ),
    [team],
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl">
        <SkeletonPage />
      </div>
    );
  }

  if (error || !team || !roster) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-sm text-danger">
          {error || "Komanda tapılmadı"}
        </p>
        <Link
          to={`/admin/football/leagues/${leagueId}`}
          className="text-sm font-semibold text-brand"
        >
          ← Liqaya qayıt
        </Link>
      </div>
    );
  }

  return (
    <AdminPageShell
      title={team.name}
      subtitle={`${team.league.name}${
        team.city ? ` · ${team.city}` : ""
      } · Oyunçu heyəti`}
    >
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-secondary">
        <Link to="/admin/football/leagues" className="hover:text-brand">
          Liqalar
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          to={`/admin/football/leagues/${leagueId}`}
          className="hover:text-brand"
        >
          {team.league.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-primary">{team.name}</span>
      </nav>

      <div className="mb-6 flex items-center gap-4 rounded-md border border-default bg-surface-1 p-4 shadow-card">
        {team.logo ? (
          <img
            src={mediaUrl(team.logo)}
            alt=""
            className="h-14 w-14 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-muted text-lg font-bold text-brand">
            {team.name.slice(0, 1)}
          </span>
        )}
        <div>
          <p className="text-lg font-bold text-primary">{team.name}</p>
          <p className="text-sm text-secondary">
            {roster.counts.total} oyunçu
            {team.shortName ? ` · ${team.shortName}` : ""}
            {` · Liqaya qoşulub ${formatRosterDate(roster.joinedAt)}`}
          </p>
        </div>
      </div>

      {roster.counts.pending > 0 ? (
        <p className="mb-4 rounded-md border border-warning/40 bg-warning-muted px-4 py-3 text-sm text-warning">
          {roster.counts.pending} oyunçu təsdiq gözləyir. Təsdiqlənənə qədər rəsmi liqa oyunlarında
          iştirak edə bilməz. Oyunçunun üzərinə klikləyib qərar ver.
        </p>
      ) : null}

      <section className="mb-6 overflow-clip rounded-lg border border-default bg-surface-1 shadow-card">
        <div className="flex flex-wrap items-center gap-2 border-b border-default px-4 py-3">
          <Users className="h-4 w-4 text-brand" />
          <h2 className="font-display text-xl font-bold text-primary">Liqa heyəti</h2>
          <span className="ml-auto flex flex-wrap gap-1">
            <Badge variant="success">{roster.counts.approved} təsdiqli</Badge>
            {roster.counts.pending > 0 ? (
              <Badge variant="warning">{roster.counts.pending} gözləmədə</Badge>
            ) : null}
            {roster.counts.rejected > 0 ? (
              <Badge variant="danger">{roster.counts.rejected} rədd edilib</Badge>
            ) : null}
          </span>
        </div>
        {roster.players.length === 0 ? (
          <EmptyState icon={<Users />} title="Hələ oyunçu yoxdur" text="Kapitan oyunçuları dəvət edəndən sonra heyət burada görünəcək." />
        ) : (
          <RosterList entries={roster.players} stats={stats} onSelect={setSelected} />
        )}
      </section>

      <section className="mb-6 overflow-clip rounded-lg border border-default bg-surface-1 shadow-card">
        <div className="flex items-center gap-2 border-b border-default px-4 py-3">
          <UserMinus className="h-4 w-4 text-brand" />
          <h2 className="font-display text-xl font-bold text-primary">Çıxarılan oyunçular</h2>
        </div>
        <RosterList
          entries={roster.removed}
          removed
          onSelect={setSelected}
          empty="Liqaya qoşulandan sonra heç kim çıxarılmayıb"
        />
      </section>

      <section className="overflow-clip rounded-lg border border-default bg-surface-1 shadow-card">
        <div className="flex items-center gap-2 border-b border-default px-4 py-3">
          <History className="h-4 w-4 text-brand" />
          <h2 className="font-display text-xl font-bold text-primary">Heyət tarixçəsi</h2>
        </div>
        <RosterHistory history={roster.history} />
      </section>

      <RosterEntryModal
        leagueId={leagueId}
        entry={selected}
        onClose={() => setSelected(null)}
        onReviewed={() => {
          fetchTeamRoster(leagueId, teamId)
            .then(setRoster)
            .catch(() => void load());
        }}
      />
    </AdminPageShell>
  );
}
