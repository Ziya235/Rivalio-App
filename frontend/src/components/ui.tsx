import { type ReactNode } from 'react'
import { mediaUrl } from '../api/base'

interface ButtonProps {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
  disabled?: boolean
  className?: string
  type?: 'button' | 'submit'
  fullWidth?: boolean
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled,
  className = '',
  type = 'button',
  fullWidth,
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-md transition-all duration-200 cursor-pointer select-none disabled:opacity-40 disabled:cursor-not-allowed'

  const variants = {
    primary:
      'bg-brand text-on-brand hover:bg-brand-hover active:scale-[0.98]',
    secondary:
      'bg-surface-2 text-primary border border-default hover:bg-surface-3 active:scale-[0.98]',
    outline:
      'bg-transparent text-primary border border-strong hover:border-brand hover:text-brand active:scale-[0.98]',
    ghost: 'bg-transparent text-secondary hover:text-primary hover:bg-surface-2 active:scale-[0.98]',
    danger:
      'bg-danger-muted text-danger border border-danger/30 hover:border-danger active:scale-[0.98]',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  )
}

interface BadgeProps {
  children: ReactNode
  variant?: 'public' | 'private' | 'pending' | 'accepted' | 'rejected' | 'lime' | 'purple' | 'blue' | 'orange'
  className?: string
}

export function Badge({ children, variant = 'lime', className = '' }: BadgeProps) {
  const variants = {
    public: 'bg-success-muted text-success border border-success/30',
    private: 'bg-danger-muted text-danger border border-danger/30',
    pending: 'bg-warning-muted text-warning border border-warning/30',
    accepted: 'bg-success-muted text-success border border-success/30',
    rejected: 'bg-danger-muted text-danger border border-danger/30',
    lime: 'bg-brand-muted text-brand border border-brand/30',
    purple: 'bg-surface-2 text-secondary border border-default',
    blue: 'bg-info-muted text-info border border-info/30',
    orange: 'bg-warning-muted text-warning border border-warning/30',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${variants[variant]} ${className}`}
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
      className={`rounded-lg bg-surface-1 border border-default shadow-card ${hover ? 'hover-card cursor-pointer' : ''} ${className}`}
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

  const imageSrc = mediaUrl(src)
  if (imageSrc) {
    return (
      <img
        src={imageSrc}
        alt={name}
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
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-sm font-medium text-primary">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-tertiary">{icon}</span>}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
          disabled={disabled}
          className={`w-full rounded-md px-4 py-2.5 text-sm transition-all bg-surface-2 border border-default text-primary placeholder:text-tertiary ${icon ? 'pl-10' : ''} ${error ? 'border-danger/30' : ''} ${
            readOnly || disabled
              ? 'opacity-70 cursor-default focus:outline-none'
              : 'focus:outline-none focus:border-brand/30'
          }`}
        />
      </div>
      {error && <span className="text-xs text-danger">{error}</span>}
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
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-sm font-medium text-primary">{label}</label>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md px-4 py-2.5 text-sm appearance-none cursor-pointer bg-surface-2 border border-default text-primary"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-surface-2">
            {o.label}
          </option>
        ))}
      </select>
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

interface TabsProps {
  tabs: string[]
  active: string
  onChange: (t: string) => void
  className?: string
}

export function Tabs({ tabs, active, onChange, className = '' }: TabsProps) {
  return (
    <div className={`flex gap-0 overflow-x-auto border-b border-default ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`shrink-0 whitespace-nowrap px-5 py-3 text-sm font-semibold transition-all duration-200 border-b-2 ${
            active === tab
              ? 'border-brand text-brand'
              : 'border-transparent text-secondary hover:text-primary'
          }`}
        >
          {tab}
        </button>
      ))}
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
