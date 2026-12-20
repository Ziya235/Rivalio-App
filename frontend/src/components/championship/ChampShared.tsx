import { mediaUrl } from "../../api/base";
import { teamInitialTone } from "../../lib/teamAvatar";

export function TeamCrest({
  name,
  logo,
  size = "md",
  className = "",
}: {
  name: string;
  logo?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dim =
    size === "lg" ? "h-12 w-12 text-base" : size === "sm" ? "h-7 w-7 text-xs" : "h-9 w-9 text-xs";
  const imageSrc = mediaUrl(logo);
  if (imageSrc) {
    return (
      <img
        src={imageSrc}
        alt=""
        className={`${dim} shrink-0 rounded-full object-cover ${className}`}
      />
    );
  }
  return (
    <span
      className={`${dim} inline-flex shrink-0 items-center justify-center rounded-full font-bold ${teamInitialTone(name)} ${className}`}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

function Pulse({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-md bg-surface-3 ${className}`} />
  );
}

export function ChampSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-52 animate-pulse rounded-lg border border-default bg-surface-1"
        />
      ))}
    </div>
  );
}

export function ChampionshipDetailSkeleton() {
  return (
    <div role="status" aria-label="Yüklənir" className="pb-8">
      <span className="sr-only">Yüklənir...</span>
      <div className="-mx-4 border-b border-default bg-surface-1 px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="mb-3 flex items-center gap-2">
          <Pulse className="h-3 w-12" />
          <Pulse className="h-3 w-2" />
          <Pulse className="h-3 w-24" />
          <Pulse className="h-3 w-2" />
          <Pulse className="h-3 w-28" />
        </div>
        <Pulse className="mb-4 h-4 w-40" />
        <div className="flex items-start gap-4">
          <Pulse className="h-16 w-16 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-3 pt-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <Pulse className="h-7 w-48 sm:w-72" />
              <Pulse className="h-5 w-16 rounded-full" />
              <Pulse className="h-5 w-16 rounded-full" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Pulse className="h-3.5 w-28" />
              <Pulse className="h-3.5 w-36" />
              <Pulse className="h-3.5 w-24" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-hidden border-b border-default pb-px">
        {["w-24", "w-20", "w-20", "w-24", "w-20"].map((width, i) => (
          <Pulse key={i} className={`h-9 ${width} rounded-t-xl`} />
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-default bg-surface-1 p-4 shadow-card"
          >
            <Pulse className="h-6 w-6 rounded-sm" />
            <Pulse className="mt-3 h-6 w-28" />
            <Pulse className="mt-2 h-3 w-16" />
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-default bg-surface-1 p-4 shadow-card"
          >
            <Pulse className="h-3 w-24" />
            <div className="mt-4 flex items-center gap-3">
              <Pulse className="h-8 w-8 rounded-full" />
              <Pulse className="h-4 flex-1" />
              <Pulse className="h-6 w-12" />
              <Pulse className="h-4 flex-1" />
              <Pulse className="h-8 w-8 rounded-full" />
            </div>
            <Pulse className="mx-auto mt-3 h-3 w-40" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChampError({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-lg border border-danger/30 bg-danger-muted px-5 py-10 text-center">
      <p className="text-sm font-medium text-danger">
        {message || "Çempionat məlumatlarını yükləmək mümkün olmadı."}
      </p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex rounded-md bg-danger-solid px-4 py-2 text-sm font-semibold text-on-solid hover:brightness-90"
        >
          Yenidən cəhd et
        </button>
      ) : null}
    </div>
  );
}

export function ChampEmpty({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="rounded-lg border border-dashed border-default bg-surface-1 px-5 py-12 text-center">
      <p className="text-base font-semibold text-primary">{title}</p>
      {hint ? <p className="mt-1 text-sm text-secondary">{hint}</p> : null}
      {action ? (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-4 inline-flex rounded-md bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-hover"
        >
          {action.label}
        </button>
      ) : null}
    </div>
  );
}
