import { useCallback, useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Trophy } from "lucide-react";
import { Button, EmptyState } from "../components/ui";
import type { AppOutletContext } from "../App";
import { fetchLeagues } from "../api/leagues";
import type { League } from "../types/league";
import { leaguePhase } from "../lib/competitionStatus";
import { PhaseBadge } from "../components/CompetitionBadges";
import { SkeletonCards } from "../components/Skeleton";

/** Public leagues, open to guests as well. */
export default function PublicLeaguesPage() {
  const { isLoggedIn } = useOutletContext<AppOutletContext>();
  const muted = "text-secondary";
  const [leagues, setLeagues] = useState<League[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchLeagues();
      setLeagues(items.filter((league) => league.visibility === "PUBLIC"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Liqalar yüklənmədi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div
      className="min-h-screen pt-24 pb-20 bg-bg"
    >
      <div className="mx-auto max-w-[1100px] px-4 sm:px-6">
        <h1
          className="font-display text-h1 text-primary"
        >
          Liqalar
        </h1>
        <p className={`mt-1 mb-8 ${muted}`}>
          Hamıya açıq futbol liqaları: cədvəl, oyunlar və nəticələr.
          {isLoggedIn ? null : (
            <>
              {" "}
              Liqaya qoşulmaq üçün{" "}
              <Link
                to="/login"
                className="font-semibold text-brand"
              >
                daxil ol
              </Link>
              .
            </>
          )}
        </p>

        {loading ? (
          <SkeletonCards count={4} className="grid gap-3" />
        ) : error ? (
          <div className="py-16 text-center">
            <p className="mb-4 text-danger">{error}</p>
            <Button size="sm" onClick={() => void load()}>
              Yenidən cəhd et
            </Button>
          </div>
        ) : leagues.length === 0 ? (
          <EmptyState icon={<Trophy />} title="Hələ ictimai liqa yoxdur" text="İctimai liqa yaradılanda burada görünəcək." />
        ) : (
          <ul className="space-y-3">
            {leagues.map((league) => (
              <li key={league.id}>
                <Link
                  to={`/leagues/${league.id}`}
                  className="hover-card block rounded-lg border border-default bg-surface-1 p-5"
                >
                  <h2
                    className="flex items-center gap-2 font-semibold text-primary"
                  >
                    <Trophy
                      size={16}
                      className="shrink-0 text-brand"
                    />
                    {league.name}
                  </h2>
                  <div className={`mt-2 flex flex-wrap items-center gap-2 text-xs ${muted}`}>
                    <PhaseBadge phase={leaguePhase(league.status)} />
                    {league.season ? <span>{league.season}</span> : null}
                    {league._count?.teams != null ? (
                      <span>{league._count.teams} komanda</span>
                    ) : null}
                  </div>
                  {league.description ? (
                    <p className={`mt-2 line-clamp-2 text-sm ${muted}`}>{league.description}</p>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
