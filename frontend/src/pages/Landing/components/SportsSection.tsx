import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { SPORTS } from '../../../data'
import { SportIcon } from '../../../components/SportIcon'

export function SportsSection() {
  const navigate = useNavigate()

  return (
    <section className="py-24">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="font-display text-h2 sm:text-h1 text-primary mb-3">İdman Növünü Seç</h2>
          <p className="text-secondary text-base">5 fərqli idman üzrə oyunçular, komandalar və liqalar</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {SPORTS.map((sport) => {
            const isAvailable = sport.id === 'football'

            return (
              <div
                key={sport.id}
                className="group relative bg-surface-1 border border-default shadow-card rounded-lg overflow-hidden hover-card text-left"
              >
                <div data-theme="dark" className="aspect-[4/3] relative overflow-hidden">
                  <img
                    src={sport.image}
                    alt={sport.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent"
                  />
                  <div
                    className="absolute top-3 left-3 w-9 h-9 rounded-md flex items-center justify-center bg-overlay backdrop-blur-md text-brand"
                  >
                    <SportIcon sport={sport.id} />
                  </div>
                </div>
                <div className="p-3.5">
                  <h3 className="text-h3 text-primary mb-1">{sport.name}</h3>
                  <div className="text-xs text-tertiary mb-3">
                    {sport.players} oyunçu · {sport.teams > 0 ? `${sport.teams} komanda` : `${sport.games} oyun`}
                  </div>
                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => navigate(`/sports/${sport.id}`)}
                    className="text-xs font-semibold flex items-center gap-1 group-hover:gap-2 transition-all text-brand disabled:text-tertiary cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isAvailable ? (
                      <>
                        Kəşf Et <ArrowRight size={12} />
                      </>
                    ) : (
                      'Tezliklə'
                    )}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
