import { AdminModal, ModalCancelButton } from "../../../../components/admin/AdminModal";
import { buttonClass } from "../../../../components/controls";

export function FinishLeagueModal({
  open,
  finishing,
  error,
  unfinishedCount,
  onClose,
  onConfirm,
}: {
  open: boolean;
  finishing: boolean;
  error: string | null;
  unfinishedCount: number;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const blocked = unfinishedCount > 0;

  return (
    <AdminModal
      open={open}
      title={blocked ? "Liqa bitirilə bilməz" : "Liqanı bitir"}
      onClose={() => !finishing && onClose()}
      footer={
        blocked ? (
          <button
            type="button"
            onClick={onClose}
            className={buttonClass("primary", "md")}
          >
            Bağla
          </button>
        ) : (
          <>
            <ModalCancelButton onClick={onClose} disabled={finishing} />
            <button
              type="button"
              disabled={finishing}
              onClick={onConfirm}
              className={buttonClass("primary", "md")}
            >
              {finishing ? "Bitirilir..." : "Liqanı bitir"}
            </button>
          </>
        )
      }
    >
      {blocked ? (
        <div className="space-y-2 text-sm leading-relaxed text-secondary">
          <p className="font-semibold text-primary">Liqada hələ tamamlanmamış oyunlar var.</p>
          <p>Liqanı bitirmək üçün bütün oyunlar tamamlanmalıdır.</p>
          <p className="font-medium text-primary">
            {unfinishedCount} oyun hələ keçirilməyib.
          </p>
        </div>
      ) : (
        <div className="space-y-2 text-sm leading-relaxed text-secondary">
          <p className="font-semibold text-primary">
            Liqanı bitirmək istədiyinizə əminsinizmi?
          </p>
          <p>Bu əməliyyatdan sonra liqa tamamlanmış kimi işarələnəcək.</p>
        </div>
      )}
      {error ? <p className="mt-3 text-sm font-medium text-danger">{error}</p> : null}
    </AdminModal>
  );
}
