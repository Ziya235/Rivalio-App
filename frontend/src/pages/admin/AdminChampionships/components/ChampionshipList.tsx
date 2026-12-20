import { Medal } from "lucide-react";
import { CompetitionTable } from "../../../../components/admin/CompetitionTable";
import { EmptyState } from "../../../../components/ui";
import { championshipPhase } from "../../../../lib/competitionStatus";
import type {
  Championship,
  ChampionshipFormat,
  ChampionshipMatchFormat,
} from "../../../../types/championship";
import { CreateChampionshipButton } from "./CreateChampionshipButton";

const FORMAT_LABEL: Record<ChampionshipFormat, string> = {
  GROUP_AND_PLAYOFF: "Qrup + Pley-off",
  PLAYOFF_ONLY: "Yalnız Pley-off",
};

const MATCH_FORMAT_LABEL: Record<ChampionshipMatchFormat, string> = {
  SINGLE: "1 oyun",
  HOME_AWAY: "Ev-səfər",
};

export function ChampionshipList({
  rows,
  loading,
  error,
  onCreate,
}: {
  rows: Championship[];
  loading: boolean;
  error: string | null;
  onCreate: () => void;
}) {
  return (
    <CompetitionTable
      title="Mövcud çempionatlar"
      noun="çempionat"
      nameLabel="Çempionatın adı"
      dateLabel="Başlama"
      loading={loading}
      error={error}
      rows={rows.map((championship) => ({
        id: championship.id,
        to: `/admin/football/championships/${championship.id}`,
        name: championship.name,
        logo: championship.logo,
        details: `${FORMAT_LABEL[championship.format]} · ${MATCH_FORMAT_LABEL[championship.matchFormat ?? "SINGLE"]}`,
        teams: championship.teamCount,
        date: championship.startDate,
        visibility: championship.visibility,
        phase: championshipPhase(championship.status),
        keywords: championship.description || "",
      }))}
      empty={
        <EmptyState
          icon={<Medal />}
          title="Hələ çempionat yoxdur"
          text="İlk çempionatı yarat, sonra komandaları və qrupları qur."
          action={<CreateChampionshipButton onClick={onCreate} />}
        />
      }
    />
  );
}
