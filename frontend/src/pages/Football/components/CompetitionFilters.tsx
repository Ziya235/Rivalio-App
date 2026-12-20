import { SegmentedControl } from "../../../components/ui";

const VISIBILITY = [
  { id: "", label: "Hamısı" },
  { id: "PUBLIC", label: "İctimai" },
  { id: "PRIVATE", label: "Özəl" },
];

const STATUS = [
  { id: "", label: "Hamısı" },
  { id: "PLANNED", label: "Planlaşdırılır" },
  { id: "ONGOING", label: "Davam edir" },
  { id: "FINISHED", label: "Başa çatıb" },
];

/** Type and status filters above the league and championship lists. */
export function CompetitionFilters({
  typeLabel,
  visibility,
  status,
  onVisibilityChange,
  onStatusChange,
}: {
  typeLabel: string;
  visibility: string;
  status: string;
  onVisibilityChange: (value: string) => void;
  onStatusChange: (value: string) => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap gap-x-6 gap-y-3">
      {[
        { label: typeLabel, options: VISIBILITY, value: visibility, onChange: onVisibilityChange },
        { label: "Status", options: STATUS, value: status, onChange: onStatusChange },
      ].map((filter) => (
        <div key={filter.label} role="group" aria-label={filter.label} className="min-w-0 max-w-full">
          <p className="mb-1.5 text-xs font-medium text-secondary">{filter.label}</p>
          <SegmentedControl tabs={filter.options} active={filter.value} onChange={filter.onChange} />
        </div>
      ))}
    </div>
  );
}
