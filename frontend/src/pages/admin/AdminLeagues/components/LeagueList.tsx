import { Trophy } from "lucide-react";
import { CompetitionTable } from "../../../../components/admin/CompetitionTable";
import { EmptyState } from "../../../../components/ui";
import { leaguePhase } from "../../../../lib/competitionStatus";
import type { League } from "../../../../types/league";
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
  return (
    <CompetitionTable
      title="Mövcud liqalar"
      noun="liqa"
      nameLabel="Liqanın adı"
      dateLabel="Yaradılıb"
      loading={loading}
      error={error}
      rows={leagues.map((league) => ({
        id: league.id,
        to: `/admin/football/leagues/${league.id}`,
        name: league.name,
        logo: league.logo,
        teams: league._count.teams,
        date: league.createdAt,
        visibility: league.visibility,
        phase: leaguePhase(league.status),
        keywords: `${league.season || ""}\n${league.description || ""}`,
      }))}
      empty={
        <EmptyState
          icon={<Trophy />}
          title="Hələ liqa yoxdur"
          text="İlk liqanı yarat, sonra komandaları dəvət et."
          action={<CreateLeagueButton onClick={onCreate} />}
        />
      }
    />
  );
}
