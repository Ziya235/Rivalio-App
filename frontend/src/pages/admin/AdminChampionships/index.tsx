import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Medal, Trophy } from "lucide-react";
import { AdminPageShell } from "../../../components/admin/AdminLayout";
import { StatCard } from "../../../components/admin/AdminModal";
import { fetchChampionships } from "../../../api/championships";
import { championshipPhase } from "../../../lib/competitionStatus";
import type { Championship } from "../../../types/championship";
import {
  ChampionshipList,
  CreateChampionshipButton,
  CreateChampionshipModal,
} from "./components";

export function AdminChampionshipsPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<Championship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRows(await fetchChampionships());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yüklənmədi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(
    () => ({
      total: rows.length,
      active: rows.filter((row) => championshipPhase(row.status) === "ONGOING").length,
    }),
    [rows],
  );

  const handleCreated = async (id: number) => {
    setModalOpen(false);
    await load();
    navigate(`/admin/football/championships/${id}`);
  };

  return (
    <AdminPageShell
      title="Çempionatlar"
      subtitle="Futbol çempionatlarını yaradın və qrup/playoff mərhələlərini idarə edin."
      action={<CreateChampionshipButton onClick={() => setModalOpen(true)} />}
    >
      <div className="mb-6 grid grid-cols-2 gap-2 sm:gap-4">
        <StatCard
          loading={loading}
          label="Cəmi"
          value={stats.total}
          icon={<Medal className="h-4 w-4" />}
        />
        <StatCard
          loading={loading}
          label="Davam edir"
          value={stats.active}
          icon={<Trophy className="h-4 w-4" />}
        />
      </div>

      <ChampionshipList
        rows={rows}
        loading={loading}
        error={error}
        onCreate={() => setModalOpen(true)}
      />

      <CreateChampionshipModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleCreated}
      />
    </AdminPageShell>
  );
}
