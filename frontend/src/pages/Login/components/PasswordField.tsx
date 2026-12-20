import { Eye, EyeOff } from 'lucide-react'

export function PasswordField({
  value,
  showPass,
  onChange,
  onToggle,
}: {
  value: string
  showPass: boolean
  onChange: (value: string) => void
  onToggle: () => void
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor="login-password" className="text-sm font-medium text-primary">
          Şifrə
        </label>
        {/* There is no password reset page yet. */}
        <button type="button" disabled title="Tezliklə" className="cursor-not-allowed text-sm text-tertiary">
          Şifrəni unutdum
        </button>
      </div>
      <div className="relative">
        <input
          id="login-password"
          type={showPass ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-md px-4 py-2.5 pr-10 text-sm transition-colors bg-surface-2 border border-default text-primary placeholder:text-tertiary focus:outline-none focus:border-brand/30"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={showPass ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
          className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors text-tertiary hover:text-secondary"
        >
          {!showPass ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  )
}
