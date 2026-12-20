import { STATS } from '../data'

export function StatsSection() {
  return (
    <section className="py-12 bg-bg">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="bg-surface-1 border border-default shadow-card rounded-lg p-4 sm:p-6 text-center hover-card"
            >
              <div className="font-display text-h1 text-brand mb-2">
                {s.value}
              </div>
              <div className="text-secondary text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
