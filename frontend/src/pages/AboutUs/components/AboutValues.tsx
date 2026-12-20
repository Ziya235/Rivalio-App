import { VALUES } from '../data'

export function AboutValues() {
  return (
    <div className="mb-20">
      <h2 className="font-display text-h2 mb-8 text-primary">
        Dəyərlərimiz
      </h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {VALUES.map((item) => (
          <div
            key={item.title}
            className="rounded-lg p-6 bg-surface-1 border border-default"
          >
            <item.icon
              size={22}
              className="mb-4 text-brand"
            />
            <h3 className="text-h3 mb-2 text-primary">
              {item.title}
            </h3>
            <p className="text-sm leading-relaxed text-secondary">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
