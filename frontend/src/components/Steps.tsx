export interface Step {
  num: string
  title: string
  desc: string
}

/** "Necə işləyir" row, shared by the home page and "Haqqımızda". */
export function Steps({ steps }: { steps: Step[] }) {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute top-10 right-[12.5%] left-[12.5%] hidden h-px bg-gradient-to-r from-transparent via-brand/20 to-transparent lg:block"
      />
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <li key={step.num} className="relative flex items-start gap-4 sm:flex-col sm:items-center sm:gap-0 sm:text-center">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-default bg-surface-1 font-display text-xl font-bold text-brand sm:mb-5 sm:h-20 sm:w-20 sm:text-h2">
              {step.num}
            </span>
            <div>
              <h3 className="mb-2 text-h3 text-primary">{step.title}</h3>
              <p className="text-sm leading-relaxed text-secondary">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
