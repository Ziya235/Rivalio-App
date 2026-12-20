import { FEATURES } from '../data'

export function FeaturesSection() {
  return (
    <section className="py-24 bg-bg">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="font-display text-h2 sm:text-h1 text-primary mb-3">
            Rivalio ilə nələr edə bilərsən?
          </h2>
          <p className="text-secondary text-base max-w-xl mx-auto">
            Sadəcə oyun deyil — oyunçu tapmaqdan liqaya qoşulmağa qədər hər şey bir yerdə.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <div
                key={f.title}
                className="bg-surface-1 border border-default shadow-card rounded-lg p-5 hover-card group"
              >
                <div
                  className="w-10 h-10 rounded-md bg-brand-muted text-brand flex items-center justify-center mb-4"
                >
                  <Icon size={20} />
                </div>
                <h3 className="text-h3 text-primary mb-2">{f.title}</h3>
                <p className="text-secondary text-sm leading-relaxed">{f.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
