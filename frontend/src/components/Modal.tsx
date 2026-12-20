import { useEffect, useId, type ReactNode } from 'react'
import { Check, X } from 'lucide-react'
import { Button } from './ui'

/** The one dialog used on both the user and the admin side. */
export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
  size = 'md',
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  size?: 'md' | 'lg'
}) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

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
        aria-labelledby={titleId}
        className={`relative z-10 flex max-h-[min(90vh,720px)] w-full flex-col overflow-hidden rounded-lg border border-default bg-surface-1 shadow-overlay ${
          size === 'lg' ? 'max-w-2xl' : 'max-w-lg'
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-default px-5 py-4">
          <h2 id={titleId} className="text-h3 text-primary">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Bağla"
            onClick={onClose}
            className="-mr-1.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-tertiary hover:bg-surface-3 hover:text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? (
          <div className="flex items-center justify-end gap-3 border-t border-default px-5 py-4">{footer}</div>
        ) : null}
      </div>
    </div>
  )
}

export function ModalCancelButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button variant="secondary" onClick={onClick} disabled={disabled}>
      Ləğv et
    </Button>
  )
}

export function ModalSubmitButton({
  label,
  loading,
  formId,
  disabled,
  onClick,
}: {
  label: string
  loading?: boolean
  formId?: string
  disabled?: boolean
  /** For dialogs without a form; with formId the button submits that form. */
  onClick?: () => void
}) {
  return (
    <Button type={onClick ? 'button' : 'submit'} form={formId} onClick={onClick} disabled={loading || disabled}>
      <Check className="h-4 w-4" />
      {loading ? 'Gözləyin...' : label}
    </Button>
  )
}
