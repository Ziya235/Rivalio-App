import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Badge } from "../../../../components/ui";
import { RosterEntryModal, RosterList } from "../../../../components/admin/roster";
import type { MatchRosters as MatchRostersData, RosterEntry } from "../../../../types/roster";
import { TeamMark } from "../../AdminLeagueDetail/components/TeamMark";

/**
 * Both teams' league rosters on the admin match page: players added after the
 * team joined are marked, and only approved players may take part.
 */
export function MatchRosters({
  rosters,
  onReviewed,
}: {
  rosters: MatchRostersData;
  onReviewed: () => void;
}) {
  const [selected, setSelected] = useState<RosterEntry | null>(null);

  return (
    <section className="mt-6">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-brand" />
        <h2 className="font-display text-xl font-bold text-primary">Liqa heyətləri</h2>
        <p className="w-full text-sm text-secondary sm:ml-2 sm:w-auto">
          {rosters.official
            ? "Rəsmi oyunda yalnız təsdiqli oyunçular iştirak edə bilər."
            : "Yoldaşlıq oyunu: təsdiq tələbi tətbiq olunmur."}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[rosters.home, rosters.away].map(({ team, players, counts }) => (
          <div
            key={team.id}
            className={`overflow-clip rounded-lg border bg-surface-1 shadow-card ${
              counts.pending + counts.rejected > 0 ? "border-warning/60" : "border-default"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2 border-b border-default px-4 py-3">
              <span className="min-w-0 flex-1">
                <TeamMark name={team.name} logo={team.logo} />
              </span>
              <span className="flex flex-wrap gap-1">
                <Badge variant="success">{counts.approved} təsdiqli</Badge>
                {counts.added > 0 ? <Badge variant="brand">{counts.added} yeni</Badge> : null}
                {counts.pending > 0 ? <Badge variant="warning">{counts.pending} gözləmədə</Badge> : null}
                {counts.rejected > 0 ? <Badge variant="danger">{counts.rejected} rədd</Badge> : null}
              </span>
            </div>
            <RosterList entries={players} onSelect={setSelected} />
          </div>
        ))}
      </div>

      <RosterEntryModal
        leagueId={rosters.leagueId}
        entry={selected}
        onClose={() => setSelected(null)}
        onReviewed={onReviewed}
      />
    </section>
  );
}
