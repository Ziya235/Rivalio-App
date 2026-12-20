import { LOGIN_STATS } from '../data'
import { BrandMark } from './BrandMark'

export function LoginHero() {
  return (
    <div data-theme="dark" className="relative hidden min-h-0 overflow-hidden lg:block">
      <img
        src="https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=900&h=700&fit=crop&auto=format"
        alt="Sports"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-bg/80 via-bg/50 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-12">
        <div className="mb-4">
          <div className="mb-6">
            <BrandMark />
          </div>
          <h2 className="font-display text-h1 text-primary mb-3">
            Oyunun sənin
            <br />
            <span className="text-brand">üçün başlasın</span>
          </h2>
          <p className="text-secondary text-base max-w-sm">
            Rivalio-ya qoşul. Oyunçu tap, komanda qur, rəqib axtar.
          </p>
        </div>
        <div className="flex gap-4">
          {LOGIN_STATS.map((s) => (
            <div
              key={s}
              className="bg-surface-3 rounded-md px-3 py-2 text-xs text-primary font-medium"
            >
              {s}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
