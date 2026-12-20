import { Button, SelectField } from "../../../components/ui";
import type { TeamSummary } from "../../../api/teams";
import { Modal, ModalSubmitButton } from "./Modal";

export function JoinTeamModal({
  open,
  busy,
  targetName,
  teams,
  teamId,
  onTeamIdChange,
  onClose,
  onSubmit,
}: {
  open: boolean;
  busy: boolean;
  targetName: string;
  teams: TeamSummary[];
  teamId: string;
  onTeamIdChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  return (
    <Modal
      open={open}
      title="Komanda seçin"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Bağla
          </Button>
          <ModalSubmitButton label={busy ? "Göndərilir..." : "Dəvət göndər"} loading={busy} disabled={!teamId} onClick={onSubmit} />
        </>
      }
    >
      <p className="mb-3 text-sm text-secondary">
        {targetName} üçün hansı komanda ilə dəvət göndərmək istəyirsiniz?
      </p>
      <SelectField
        label="Komanda"
        value={teamId}
        onChange={onTeamIdChange}
        options={teams.map((team) => ({ label: team.name, value: String(team.id) }))}
      />
    </Modal>
  );
}
