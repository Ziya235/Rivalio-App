import { Link } from "react-router-dom";
import { leaguePhase } from "../../../../lib/competitionStatus";
import type { League } from "../../../../types/league";
import { formatDate } from "../helpers";
import { LeagueAvatar } from "./LeagueAvatar";
import { PhaseBadge, VisibilityBadge } from "../../../../components/CompetitionBadges";

export function LeagueTable({ leagues }: { leagues: League[] }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th className="lead">Liqanın adı</th>
            <th className="num">Komandalar</th>
            <th className="hidden pl-8 sm:table-cell">Yaradılıb</th>
            <th className="hidden pl-8 sm:table-cell">Liqa növü</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {leagues.map((league) => (
            <tr
              key={league.id}
              className="relative"
            >
              <td className="lead">
                <Link
                  to={`/admin/football/leagues/${league.id}`}
                  className="flex items-center gap-3 after:absolute after:inset-0"
                >
                  <LeagueAvatar league={league} />
                  <span className="font-semibold text-primary">{league.name}</span>
                </Link>
              </td>
              <td className="num text-secondary">{league._count.teams}</td>
              <td className="hidden pl-8 text-secondary sm:table-cell">{formatDate(league.createdAt)}</td>
              <td className="hidden pl-8 sm:table-cell">
                <VisibilityBadge visibility={league.visibility} />
              </td>
              <td>
                <PhaseBadge phase={leaguePhase(league.status)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
