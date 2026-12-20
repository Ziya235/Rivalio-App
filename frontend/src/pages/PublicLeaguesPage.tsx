import { BallLoader } from "../components/BallLoader";
import { useCallback, useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Trophy } from "lucide-react";
import { Button } from "../components/ui";
import type { AppOutletContext } from "../App";
import { fetchLeagues } from "../api/leagues";
import type { League } from "../types/league";
import {
  competitionPhaseBadgeClass,
  leaguePhase,
  leagueStatusLabel,
} from "../lib/competitionStatus";

/** Public leagues, open to guests as well. */
export default function PublicLeaguesPage() {
  const { isDarkMode, isLoggedIn } = useOutletContext<AppOutletContext>();
  const light = !isDarkMode;
  const muted = light ? "text-gray-500" : "text-white/45";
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
      className={`min-h-screen pt-24 pb-20 ${
        light
          ? "[background:linear-gradient(135deg,#E8FFF3_0%,#EAF8FF_48%,#F2EDFF_100%)]"
          : "bg-[#08080e]"
      }`}
    >
      <div className="mx-auto max-w-[1100px] px-4 sm:px-6">
        <h1
          className={`font-display text-5xl font-bold ${light ? "text-gray-900" : "text-white"}`}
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
                className={`font-semibold ${light ? "text-emerald-600" : "text-[#c5f135]"}`}
              >
                daxil olun
              </Link>
              .
            </>
          )}
        </p>

        {loading ? (
          <p className={`py-16 text-center ${muted}`}><BallLoader /></p>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="mb-4 text-rose-400">{error}</p>
            <Button size="sm" onClick={() => void load()}>
              Yenidən cəhd et
            </Button>
          </div>
        ) : leagues.length === 0 ? (
          <p className={`py-16 text-center ${muted}`}>Hələ açıq liqa yoxdur</p>
        ) : (
          <ul className="space-y-3">
            {leagues.map((league) => (
              <li key={league.id}>
                <Link
                  to={`/leagues/${league.id}`}
                  className={`block rounded-2xl border p-5 transition-colors ${
                    light
                      ? "border-gray-200 bg-white/70 backdrop-blur-sm hover:border-emerald-300"
                      : "border-white/10 bg-[#101017] hover:border-[#c5f135]/40"
                  }`}
                >
                  <h2
                    className={`flex items-center gap-2 font-semibold ${light ? "text-gray-900" : "text-white"}`}
                  >
                    <Trophy
                      size={16}
                      className={`shrink-0 ${light ? "text-emerald-500" : "text-[#c5f135]"}`}
                    />
                    {league.name}
                  </h2>
                  <div className={`mt-2 flex flex-wrap items-center gap-2 text-xs ${muted}`}>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${competitionPhaseBadgeClass(leaguePhase(league.status), light)}`}
                    >
                      {leagueStatusLabel(league.status)}
                    </span>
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
