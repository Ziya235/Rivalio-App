import { Plus } from "lucide-react";
import { buttonClass } from "../../../../components/controls";

export function CreateChampionshipButton({
  onClick,
  className = "shadow-card",
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${buttonClass("primary", "md")} ${className}`}
    >
      <Plus className="h-4 w-4" />
      Çempionat yarat
    </button>
  );
}
