import { Star } from 'lucide-react'
import { TESTIMONIALS } from '../data'

export function TestimonialsSection() {
  return (
    <section className="py-12 bg-bg">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="font-display text-h2 sm:text-h1 text-primary mb-3">
            İstifadəçilər nə deyir?
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="bg-surface-1 border border-default shadow-card rounded-lg p-6 hover-card">
              {/* Stars */}
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} size={14} className="fill-current text-brand" />
                ))}
              </div>
              <p className="text-secondary text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="text-primary font-semibold text-sm">{t.name}</div>
                  <div className="text-tertiary text-xs">
                    {t.city} · {t.sport}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
