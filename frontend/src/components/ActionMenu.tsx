import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Ellipsis } from 'lucide-react'
import { Popover } from './Popover'

export interface ActionItem {
  label: string
  icon?: ReactNode
  to?: string
  onClick?: () => void
  danger?: boolean
  disabled?: boolean
}

/** Row actions behind one "…" button. */
export function ActionMenu({ items, label = 'Əməliyyatlar' }: { items: ActionItem[]; label?: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  const entries = () => [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]

  useEffect(() => {
    if (open) entries()[0]?.focus()
  }, [open])

  const close = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Tab') return close()
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const list = entries()
    const index = list.indexOf(document.activeElement as HTMLElement)
    list[(index + (event.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]?.focus()
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-tertiary hover:bg-surface-3 hover:text-primary"
      >
        <Ellipsis aria-hidden="true" className="h-4 w-4" />
      </button>
      {open ? (
        <Popover anchorRef={buttonRef} onClose={close} align="end">
          <div ref={menuRef} role="menu" aria-label={label} onKeyDown={onKeyDown} className="min-w-44 p-1">
            {items.map((item) => {
              const className = `flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-sm px-3 text-left text-sm font-medium focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:h-4 [&_svg]:w-4 ${
                item.danger ? 'text-danger hover:bg-danger-muted' : 'text-primary hover:bg-surface-3'
              }`
              return item.to ? (
                <Link key={item.label} role="menuitem" to={item.to} onClick={() => setOpen(false)} className={className}>
                  {item.icon}
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.label}
                  role="menuitem"
                  type="button"
                  disabled={item.disabled}
                  onClick={() => {
                    close()
                    item.onClick?.()
                  }}
                  className={className}
                >
                  {item.icon}
                  {item.label}
                </button>
              )
            })}
          </div>
        </Popover>
      ) : null}
    </>
  )
}
