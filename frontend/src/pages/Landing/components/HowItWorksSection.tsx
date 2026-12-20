import { Steps } from '../../../components/Steps'
import { HOW_STEPS } from '../data'

export function HowItWorksSection() {
  return (
    <section className="py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="font-display text-h2 sm:text-h1 text-primary mb-3">Necə işləyir?</h2>
          <p className="text-secondary text-base">4 sadə addımda idman icmasına qoşul</p>
        </div>

        <Steps steps={HOW_STEPS} />
      </div>
    </section>
  )
}
