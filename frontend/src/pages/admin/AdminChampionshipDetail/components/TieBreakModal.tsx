import { AdminModal, ModalCancelButton } from "../../../../components/admin/AdminModal";
import type { PlayoffTieGroup } from "../../../../types/championship";

export function TieBreakModal({
  tieGroups,
  tieOrders,
  busy,
  onClose,
  onMove,
  onSubmit,
}: {
  tieGroups: PlayoffTieGroup[] | null;
  tieOrders: Record<string, number[]>;
  busy: boolean;
  onClose: () => void;
  onMove: (groupId: string, index: number, dir: -1 | 1) => void;
  onSubmit: () => void;
}) {
  return (
    <AdminModal
      open={tieGroups != null}
      title="Playoff bərabərliyi"
      onClose={onClose}
      footer={
        <>
          <ModalCancelButton onClick={onClose} disabled={busy} />
          <button
            type="button"
            disabled={busy}
            onClick={onSubmit}
            className="inline-flex items-center rounded-md bg-warning-solid px-3 py-2 text-sm font-semibold text-on-solid hover:brightness-90 disabled:opacity-50"
          >
            Sıralamanı təsdiq  et
          </button>
        </>
      }
    >
      <p className="mb-4 text-sm text-secondary">
        Bütün statistikalar eynidir. Yuxarıdakı komanda daha yüksək seed alır.
      </p>
      {tieGroups?.map((group) => {
        const order = tieOrders[group.id] ?? group.teams.map((team) => team.teamId);
        return (
          <div key={group.id} className="mb-4">
            <p className="mb-2 text-sm font-bold text-primary">{group.title}</p>
            <ul className="space-y-1.5">
              {order.map((teamId, index) => {
                const team = group.teams.find((item) => item.teamId === teamId);
                if (!team) return null;
                return (
                  <li
                    key={teamId}
                    className="flex items-center justify-between rounded-md bg-surface-2 px-3 py-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-primary">
                        {index + 1}. {team.name}
                      </p>
                      <p className="text-xs text-secondary">
                        {team.points} xal · TF {team.goalDiff} · {team.goalsFor} qol · {team.won}{" "}
                        qələbə
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => onMove(group.id, index, -1)}
                        className="rounded-sm px-2 py-1 text-xs font-semibold text-secondary hover:bg-surface-1 disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={index === order.length - 1}
                        onClick={() => onMove(group.id, index, 1)}
                        className="rounded-sm px-2 py-1 text-xs font-semibold text-secondary hover:bg-surface-1 disabled:opacity-30"
                      >
                        ↓
                      </button>
                      
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </AdminModal>
  );
}
