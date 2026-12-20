import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type OptionHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Popover } from './Popover'
import { controlClass } from './controls'

interface Option {
  value: string
  label: ReactNode
  text: string
  disabled?: boolean
}

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((part) => (typeof part === 'string' || typeof part === 'number' ? String(part) : ''))
    .join('')
}

function readOptions(children: ReactNode): Option[] {
  return Children.toArray(children)
    .filter((child): child is ReactElement<OptionHTMLAttributes<HTMLOptionElement>> => isValidElement(child))
    .map(({ props }) => {
      const text = textOf(props.children)
      return { value: String(props.value ?? text), label: props.children, text, disabled: props.disabled }
    })
}

/**
 * Brand replacement for <select>. It takes the same <option> children and calls
 * onChange with the same event shape, so forms keep their handlers unchanged.
 */
export function Select({
  id,
  value,
  onChange,
  children,
  required,
  disabled,
  size = 'md',
  className = '',
  'aria-label': ariaLabel,
}: {
  id?: string
  value: string | number
  onChange: (event: { target: { value: string } }) => void
  children: ReactNode
  required?: boolean
  disabled?: boolean
  size?: 'sm' | 'md'
  className?: string
  'aria-label'?: string
}) {
  const listId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const typed = useRef({ text: '', at: 0 })
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const options = readOptions(children)
  const current = String(value)
  const selectedIndex = options.findIndex((option) => option.value === current)
  const selected = options[selectedIndex]
  const isPlaceholder = !selected || selected.value === ''

  useEffect(() => {
    if (!open || active < 0) return
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const openList = () => {
    if (disabled) return
    setActive(selectedIndex >= 0 ? selectedIndex : options.findIndex((option) => !option.disabled))
    setOpen(true)
  }

  const choose = (index: number) => {
    const option = options[index]
    if (!option || option.disabled) return
    setOpen(false)
    triggerRef.current?.focus()
    if (option.value !== current) onChange({ target: { value: option.value } })
  }

  const step = (from: number, delta: number) => {
    let index = from + delta
    while (options[index]?.disabled) index += delta
    return options[index] ? index : from
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (disabled) return
    const { key } = event
    if (!open) {
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Enter' || key === ' ') {
        event.preventDefault()
        openList()
      }
      return
    }
    if (key === 'Tab') {
      setOpen(false)
      return
    }
    if (key === 'Enter' || (key === ' ' && Date.now() - typed.current.at > 700)) {
      event.preventDefault()
      choose(active)
      return
    }
    const moves: Record<string, () => number> = {
      ArrowDown: () => step(active, 1),
      ArrowUp: () => step(active, -1),
      Home: () => step(-1, 1),
      End: () => step(options.length, -1),
    }
    if (moves[key]) {
      event.preventDefault()
      setActive(moves[key]())
      return
    }
    if (key.length === 1 && !event.ctrlKey && !event.metaKey) {
      event.preventDefault()
      const now = Date.now()
      const text = (now - typed.current.at > 700 ? '' : typed.current.text) + key.toLocaleLowerCase('az')
      typed.current = { text, at: now }
      const match = options.findIndex(
        (option) => !option.disabled && option.text.toLocaleLowerCase('az').startsWith(text),
      )
      if (match >= 0) setActive(match)
    }
  }

  return (
    <div className={`relative ${className}`}>
      {required && !disabled ? (
        // Keeps the browser's own "required" check on form submit.
        <input
          tabIndex={-1}
          aria-hidden="true"
          required
          value={current}
          onChange={() => {}}
          onKeyDown={onKeyDown}
          className="peer pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
      ) : null}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`${controlClass} flex cursor-pointer items-center justify-between gap-2 text-left peer-focus:border-brand ${
          size === 'sm' ? 'h-8 px-3 text-xs' : 'h-10 px-3 text-sm'
        } ${open ? 'border-brand' : ''}`}
      >
        <span className={`truncate ${isPlaceholder ? 'text-tertiary' : ''}`}>{selected?.label ?? '—'}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-tertiary transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open ? (
        <Popover anchorRef={triggerRef} onClose={() => setOpen(false)} matchWidth>
          <div ref={listRef} id={listId} role="listbox" className="max-h-64 overflow-y-auto p-1">
            {options.map((option, index) => {
              const isSelected = index === selectedIndex
              return (
                <div
                  key={option.value}
                  id={`${listId}-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => !option.disabled && setActive(index)}
                  onClick={() => choose(index)}
                  className={`flex min-h-9 items-center justify-between gap-3 rounded-sm px-3 py-1.5 text-sm ${
                    option.disabled ? 'cursor-not-allowed text-tertiary opacity-60' : 'cursor-pointer'
                  } ${index === active ? 'bg-surface-3' : ''} ${isSelected ? 'font-semibold' : ''}`}
                >
                  <span>{option.label}</span>
                  {isSelected ? <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-brand" /> : null}
                </div>
              )
            })}
          </div>
        </Popover>
      ) : null}
    </div>
  )
}
