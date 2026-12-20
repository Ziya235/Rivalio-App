import { Plus } from "lucide-react";
import { buttonClass } from "../../../../components/controls";

export function CreateLeagueButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={buttonClass("primary", "md")}
    >
      <Plus className="h-4 w-4" />
      Liqa yarat
    </button>
  );
}
