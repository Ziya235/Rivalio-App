import { SPORTS1 } from '../../data'
import { SportsHeader, SportCard } from './components'

export default function SportsPage() {

  return (
    <div
      className="min-h-screen pt-24 pb-20 bg-bg"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <SportsHeader />

        <div className="flex flex-col gap-6">
          {SPORTS1.map((sport) => (
            <SportCard key={sport.id} sport={sport} />
          ))}
        </div>
      </div>
    </div>
  )
}
