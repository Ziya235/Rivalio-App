import { STEPS } from '../data'

export function AboutSteps() {
  return (
    <div className="mb-20">
      <h2 className="font-display text-h2 mb-8 text-primary">
        Necə işləyir
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STEPS.map((step) => (
          <div
            key={step.num}
            className="rounded-lg p-6 bg-surface-1 border border-default"
          >
            <div
              className="font-display text-2xl font-bold mb-3 text-brand"
            >
              {step.num}
            </div>
            <h3 className="text-h3 mb-2 text-primary">
              {step.title}
            </h3>
            <p className="text-sm leading-relaxed text-secondary">
              {step.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
