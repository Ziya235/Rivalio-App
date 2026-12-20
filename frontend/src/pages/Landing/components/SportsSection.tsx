import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { SPORTS } from '../../../data'
import { SportIcon } from '../../../components/SportIcon'
import { SportStatusBadge } from '../../../components/SportStatusBadge'

export function SportsSection() {
  const navigate = useNavigate()

  return (
    <section className="py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="font-display text-h2 sm:text-h1 text-primary mb-3">İdman Növünü Seç</h2>
          <p className="text-secondary text-base">5 fərqli idman üzrə oyunçular, komandalar və liqalar</p>
        </div>

        {/* Football takes half of the grid, the other four sit beside it as 2×2. */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {SPORTS.map((sport) => {
            const isAvailable = sport.id === 'football'

            return (
              <div
                key={sport.id}
                className={`group relative flex flex-col overflow-hidden rounded-lg border border-default bg-surface-1 text-left shadow-card ${
                  isAvailable ? 'hover-card col-span-2 lg:row-span-2' : ''
                }`}
              >
                <div
                  data-theme="dark"
                  className={`relative overflow-hidden bg-bg ${
                    isAvailable ? 'aspect-[16/9] lg:aspect-auto lg:flex-1' : 'aspect-[16/10]'
                  }`}
                >
                  <img
                    src={sport.image}
                    alt={sport.name}
                    className={`absolute inset-0 h-full w-full object-cover ${
                      isAvailable
                        ? 'transition-transform duration-200 group-hover:scale-105'
                        : 'opacity-60 grayscale'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bg/60 to-transparent" />
                  <div
                    className={`absolute top-2 left-2 flex h-8 w-8 items-center justify-center rounded-md bg-overlay backdrop-blur-md sm:top-3 sm:left-3 sm:h-9 sm:w-9 ${
                      isAvailable ? 'text-brand' : 'text-primary'
                    }`}
                  >
                    <SportIcon sport={sport.id} />
                  </div>
                </div>
                <div className={isAvailable ? 'p-4 sm:p-5' : 'p-3 sm:p-4'}>
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <h3 className={`text-primary ${isAvailable ? 'font-display text-h2' : 'text-base font-semibold'}`}>
                      {sport.name}
                    </h3>
                    <SportStatusBadge available={isAvailable} />
                  </div>
                  <div className={`text-tertiary ${isAvailable ? 'text-sm' : 'text-xs'}`}>
                    {sport.players} oyunçu · {sport.teams > 0 ? `${sport.teams} komanda` : `${sport.games} oyun`}
                  </div>
                  {isAvailable ? (
                    <button
                      type="button"
                      onClick={() => navigate(`/sports/${sport.id}`)}
                      className="mt-3 flex cursor-pointer items-center gap-1 text-sm font-semibold text-brand transition-all group-hover:gap-2 after:absolute after:inset-0"
                    >
                      Kəşf Et <ArrowRight size={14} />
                    </button>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
