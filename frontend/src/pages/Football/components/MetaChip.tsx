import type { LucideIcon } from "lucide-react";

export function MetaChip({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div
      className="inline-flex min-w-0 max-w-full items-center gap-2.5 rounded-md border px-2.5 py-1.5 border-default bg-surface-2"
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-muted text-brand"
      >
        <Icon size={15} />
      </span>
      <div className="min-w-0">
        <p
          className="text-caption uppercase text-tertiary"
        >
          {label}
        </p>
        <p
          title={value}
          className="truncate text-sm font-semibold tabular-nums text-primary"
        >
          {value}
        </p>
      </div>
    </div>
  );
}
