import { STATS } from '../data'

export function AboutStats() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-20">
      {STATS.map((stat) => (
        <div
          key={stat.label}
          className="rounded-lg p-6 bg-surface-1 border border-default"
        >
          <div
            className="font-display text-h1 mb-1 text-brand"
          >
            {stat.value}
          </div>
          <div className="text-sm text-tertiary">{stat.label}</div>
        </div>
      ))}
    </div>
  )
}
