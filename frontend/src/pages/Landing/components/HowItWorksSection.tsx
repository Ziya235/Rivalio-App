import { HOW_STEPS } from '../data'

export function HowItWorksSection() {
  return (
    <section className="py-24">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="font-display text-h2 sm:text-h1 text-primary mb-3">Necə işləyir?</h2>
          <p className="text-secondary text-base">4 sadə addımda idman icmasına qoşul</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-brand/20 to-transparent" />

          {HOW_STEPS.map((step) => (
            <div key={step.num} className="flex flex-col items-center text-center relative">
              <div className="w-20 h-20 rounded-lg bg-surface-1 border border-default flex flex-col items-center justify-center mb-5 relative z-10 hover:border-brand/30 transition-colors">
                <span className="font-display text-h2 text-brand">{step.num}</span>
              </div>
              <h3 className="text-h3 text-primary mb-2">{step.title}</h3>
              <p className="text-tertiary text-sm leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
