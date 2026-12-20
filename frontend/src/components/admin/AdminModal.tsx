import { Children, cloneElement, isValidElement, useId, type FormEvent, type ReactElement, type ReactNode } from "react";
import { controlClass } from "../controls";
import { Skeleton } from "../Skeleton";

export { Modal as AdminModal, ModalCancelButton, ModalSubmitButton } from "../Modal";

/** Label, control and hint. The label is tied to the first element among the children. */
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
  const id = useId();
  const items = Children.toArray(children);
  const control = items.findIndex((child) => isValidElement(child));

  return (
    <div data-field className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-secondary">
        {label}
        {required ? <span className="text-danger"> *</span> : null}
      </label>
      {items.map((child, index) =>
        index === control ? cloneElement(child as ReactElement<{ id?: string }>, { id }) : child,
      )}
      {hint ? <span className="mt-1 block text-xs text-tertiary">{hint}</span> : null}
    </div>
  );
}

export const inputClass = `${controlClass} min-h-10 px-3 py-2 text-sm`;


export function StatCard({
  label,
  value,
  sub,
  icon,
  loading,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: ReactNode;
  loading?: boolean;
}) {
  return (
    <div className="rounded-lg border border-default bg-surface-1 p-4 shadow-card">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-brand-muted text-brand">
        {icon}
      </div>
      {loading ? (
        <Skeleton className="h-7 w-12" />
      ) : (
        <p className="text-2xl font-extrabold text-primary">{value}</p>
      )}
      <p className="mt-0.5 text-sm font-medium text-secondary">{label}</p>
      {sub && !loading ? <p className="mt-0.5 text-xs text-tertiary">{sub}</p> : null}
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
