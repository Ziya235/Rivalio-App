import { type FormEvent, type ReactNode, useEffect } from "react";
import { Check, X } from "lucide-react";

export function AdminModal({
  open,
  title,
  onClose,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: "md" | "lg";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const widthClass = size === "lg" ? "max-w-2xl" : "max-w-lg";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Bağla"
        className="absolute inset-0 bg-overlay backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
        className={`relative z-10 flex max-h-[min(90vh,720px)] w-full ${widthClass} flex-col overflow-hidden rounded-lg border border-default bg-surface-1 shadow-overlay`}
      >
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <h2
            id="admin-modal-title"
            className="text-lg font-bold text-primary"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-tertiary hover:bg-surface-3 hover:text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? (
          <div className="flex items-center justify-end gap-3 border-t border-default px-5 py-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function ModalCancelButton({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-md border border-default bg-surface-1 px-4 py-2.5 text-sm font-semibold text-secondary hover:bg-surface-2 disabled:opacity-50"
    >
      Ləğv et
    </button>
  );
}

export function ModalSubmitButton({
  label,
  loading,
  formId,
  disabled,
}: {
  label: string;
  loading?: boolean;
  formId?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      form={formId}
      disabled={loading || disabled}
      className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-on-brand shadow-card hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Check className="h-4 w-4" />
      {loading ? "Gözləyin..." : label}
    </button>
  );
}

export function Field({
  label,
  required,
  children,
  hint,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="mb-4 block">
      <span className="mb-1.5 block text-sm font-medium text-secondary">
        {label}
        {required ? <span className="text-danger"> *</span> : null}
      </span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-tertiary">{hint}</span> : null}
    </label>
  );
}

export const inputClass =
  "w-full rounded-md border border-default bg-surface-1 px-3 py-2.5 text-sm text-primary outline-none transition placeholder:text-tertiary focus:border-brand focus:ring-2 focus:ring-brand/30";

export function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-md border border-default bg-surface-1 p-4 shadow-card">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-brand-muted text-brand">
        {icon}
      </div>
      <p className="text-2xl font-extrabold text-primary">{value}</p>
      <p className="mt-0.5 text-sm font-medium text-secondary">{label}</p>
      {sub ? <p className="mt-0.5 text-xs text-tertiary">{sub}</p> : null}
    </div>
  );
}

export type ModalFormProps = {
  onSubmit: (e: FormEvent) => void;
  children: ReactNode;
  id?: string;
};

export function ModalForm({ onSubmit, children, id }: ModalFormProps) {
  return (
    <form id={id} onSubmit={onSubmit} className="space-y-0">
      {children}
    </form>
  );
}
