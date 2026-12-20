import { Steps } from '../../../components/Steps'
import { STEPS } from '../data'

export function AboutSteps() {
  return (
    <div className="mb-20">
      <h2 className="font-display text-h2 mb-8 text-primary">
        Necə işləyir
      </h2>
      <Steps steps={STEPS} />
    </div>
  )
}
