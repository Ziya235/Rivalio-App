import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { mediaUrl } from '../api/base'
import { buttonClass, controlClass, type ButtonSize, type ButtonVariant } from './controls'
import { DateInput } from './DateInput'
import { Select } from './Select'

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  variant?: ButtonVariant
  size?: ButtonSize
  onClick?: () => void
  fullWidth?: boolean
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  className = '',
  type = 'button',
  fullWidth,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick && (() => onClick())}
      className={`${buttonClass(variant, size)} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

const BADGE_VARIANTS = {
  neutral: 'bg-surface-3 text-secondary',
  brand: 'bg-brand-muted text-brand',
  success: 'bg-success-muted text-success',
  warning: 'bg-warning-muted text-warning',
  danger: 'bg-danger-muted text-danger',
}

export type BadgeVariant = keyof typeof BADGE_VARIANTS

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

export function Badge({ children, variant = 'brand', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${BADGE_VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
}

export function Card({ children, className = '', hover, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`rounded-lg bg-surface-1 border border-default shadow-card ${hover || onClick ? 'hover-card' : ''} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

interface AvatarProps {
  src?: string
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

export function Avatar({ src, name, size = 'md', className = '' }: AvatarProps) {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-base', xl: 'w-20 h-20 text-xl' }
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  // A photo that fails to load falls back to the initials instead of a cropped alt text.
  const [brokenSrc, setBrokenSrc] = useState<string>()
  const imageSrc = mediaUrl(src)
  if (imageSrc && imageSrc !== brokenSrc) {
    return (
      <img
        src={imageSrc}
        alt={name}
        onError={() => setBrokenSrc(imageSrc)}
        className={`${sizes[size]} rounded-full object-cover flex-shrink-0 ${className}`}
      />
    )
  }
  return (
    <div
      className={`${sizes[size]} rounded-full bg-gradient-to-br from-brand/30 to-glow-violet/30 flex items-center justify-center font-bold text-brand flex-shrink-0 ${className}`}
    >
      {initials}
    </div>
  )
}

interface InputProps {
  label?: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  type?: string
  className?: string
  icon?: ReactNode
  error?: string
  readOnly?: boolean
  disabled?: boolean
}

export function Input({
  label,
  placeholder,
  value,
  onChange,
  type = 'text',
  className = '',
  icon,
  error,
  readOnly,
  disabled,
}: InputProps) {
  const id = useId()
  const isDate = type === 'date' || type === 'datetime-local'

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-primary">
          {label}
        </label>
      )}
      {isDate ? (
        <DateInput
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          withTime={type === 'datetime-local'}
          readOnly={readOnly}
          disabled={disabled}
          invalid={Boolean(error)}
        />
      ) : (
        <div className="relative">
          {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-tertiary">{icon}</span>}
          <input
            id={id}
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            readOnly={readOnly}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`${controlClass} h-10 px-3 text-sm ${icon ? 'pl-10' : ''} ${error ? 'border-danger' : ''} ${
              readOnly ? 'cursor-default opacity-70' : ''
            }`}
          />
        </div>
      )}
      {error && (
        <span id={`${id}-error`} className="text-xs text-danger">
          {error}
        </span>
      )}
    </div>
  )
}

interface SelectFieldProps {
  label?: string
  value: string
  onChange: (v: string) => void
  options: { label: string; value: string }[]
  className?: string
}

export function SelectField({ label, value, onChange, options, className = '' }: SelectFieldProps) {
  const id = useId()
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-primary">
          {label}
        </label>
      )}
      <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </div>
  )
}

interface StatItemProps {
  label: string
  value: string | number
  sublabel?: string
  accent?: boolean
}

export function StatItem({ label, value, sublabel, accent }: StatItemProps) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className={`text-2xl font-bold ${accent ? 'text-brand' : 'text-primary'} font-display`}>
        {value}
      </span>
      <span className="text-xs text-secondary text-center">{label}</span>
      {sublabel && <span className="text-xs text-tertiary">{sublabel}</span>}
    </div>
  )
}

export function Divider({ className = '' }: { className?: string }) {
  return <div className={`h-px bg-surface-3 ${className}`} />
}

export interface TabItem<T extends string = string> {
  id: T
  label: ReactNode
}

interface TabListProps<T extends string> {
  tabs: readonly (T | TabItem<T>)[]
  active: T
  onChange: (tab: T) => void
  className?: string
}

const toItem = <T extends string>(tab: T | TabItem<T>): TabItem<T> =>
  typeof tab === 'string' ? { id: tab, label: tab } : tab

/** Keeps the active tab in view when the row scrolls sideways. */
function useActiveInView(active: string) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const row = ref.current
    const tab = row?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (row && tab) row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2
  }, [active])
  return ref
}

/** Page-level tabs: underline, one line, scrolls sideways on narrow screens. */
export function Tabs<T extends string>({ tabs, active, onChange, className = '' }: TabListProps<T>) {
  const ref = useActiveInView(active)
  return (
    <div ref={ref} className={`scroll-row relative flex border-b border-default ${className}`}>
      {tabs.map(toItem).map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 border-b-2 px-4 text-sm font-semibold whitespace-nowrap transition focus-visible:-outline-offset-2 ${
            active === tab.id ? 'border-brand text-brand' : 'border-transparent text-secondary hover:text-primary'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

/** Filters inside a page: one pill group, the active part is lime. */
export function SegmentedControl<T extends string>({ tabs, active, onChange, className = '' }: TabListProps<T>) {
  const ref = useActiveInView(active)
  return (
    <div
      ref={ref}
      className={`scroll-row relative flex w-fit max-w-full gap-1 rounded-md border border-default bg-surface-2 p-1 ${className}`}
    >
      {tabs.map(toItem).map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm px-3 text-sm font-semibold whitespace-nowrap transition focus-visible:-outline-offset-2 ${
            active === tab.id ? 'bg-brand text-on-brand' : 'text-secondary hover:bg-surface-3 hover:text-primary'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

/** Shown where a list has nothing in it yet: what it is, one sentence, one next step. */
export function EmptyState({
  icon,
  title,
  text,
  action,
  className = '',
}: {
  icon: ReactNode
  title: string
  text?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-col items-center px-4 py-10 text-center ${className}`}>
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-muted text-brand [&_svg]:h-6 [&_svg]:w-6">
        {icon}
      </span>
      <p className="text-base font-semibold text-primary">{title}</p>
      {text ? <p className="mt-1 max-w-sm text-sm text-secondary">{text}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
export function Toast({ message, type = 'success' }: { message: string; type?: 'success' | 'error' }) {
  const colors = {
    success: 'bg-brand-muted border-brand/30 text-brand',
    error: 'bg-danger-muted border-danger/30 text-danger',
  }
  return (
    <div
      className={`fixed bottom-6 right-6 z-[999] px-5 py-3 rounded-md border ${colors[type]} text-sm font-medium backdrop-blur-sm animate-count`}
    >
      {message}
    </div>
  )
}
