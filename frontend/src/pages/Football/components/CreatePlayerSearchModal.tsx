import type { FormEvent } from "react";
import { Input, SelectField } from "../../../components/ui";
import { Modal, ModalCancelButton, ModalSubmitButton } from "./Modal";

export function CreatePlayerSearchModal({
  open,
  busy,
  captainOptions,
  psTeamId,
  psVenue,
  psWhen,
  psNeeded,
  psNotes,
  onClose,
  onSubmit,
  onTeamIdChange,
  onVenueChange,
  onWhenChange,
  onNeededChange,
  onNotesChange,
}: {
  open: boolean;
  busy: boolean;
  captainOptions: { label: string; value: string }[];
  psTeamId: string;
  psVenue: string;
  psWhen: string;
  psNeeded: string;
  psNotes: string;
  onClose: () => void;
  onSubmit: () => void;
  onTeamIdChange: (value: string) => void;
  onVenueChange: (value: string) => void;
  onWhenChange: (value: string) => void;
  onNeededChange: (value: string) => void;
  onNotesChange: (value: string) => void;
}) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void onSubmit();
  };

  return (
    <Modal
      open={open}
      title="Yoldaşlıq oyunu üçün oyunçu axtar"
      onClose={onClose}
      footer={
        <>
          <ModalCancelButton onClick={onClose} disabled={busy} />
          <ModalSubmitButton label="Yarat" loading={busy} disabled={!psVenue.trim()} onClick={() => void onSubmit()} />
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <SelectField
          label="Öz komandanız"
          value={psTeamId}
          onChange={onTeamIdChange}
          options={captainOptions}
        />
        <Input
          label="Yer *"
          value={psVenue}
          onChange={onVenueChange}
          placeholder="Azfar Arena"
        />
        <Input
          label="Tarix / saat"
          type="datetime-local"
          value={psWhen}
          onChange={onWhenChange}
        />
        <Input
          label="Lazım olan oyunçu sayı *"
          value={psNeeded}
          onChange={onNeededChange}
          type="number"
        />
        <Input
          label="Qeyd"
          value={psNotes}
          onChange={onNotesChange}
          placeholder="5v5, qapıçı lazımdır..."
        />
      </form>
    </Modal>
  );
}
