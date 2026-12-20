import { useNavigate } from 'react-router-dom'
import { ArrowRight, Bell, Gamepad2, Shield, Swords, Trophy, Users } from 'lucide-react'
import { Button } from '../../../components/ui'
import { SPORTS, SPORTS1 } from '../../../data'
import { useAuth } from '../../../context/AuthContext'
import { SportIcon } from '../../../components/SportIcon'
import { SportStatusBadge } from '../../../components/SportStatusBadge'

type SportItem = (typeof SPORTS1)[number]

export function SportCard({ sport }: { sport: SportItem; }) {
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const isAvailable = sport.id === 'football'

  // Individual sports have no teams, so played games say more than "Komandalar: 0".
  const games = SPORTS.find((item) => item.id === sport.id)?.games ?? 0
  const stats = [
    { icon: Gamepad2, label: 'Oyun formatı', value: sport.teamSize },
    { icon: Users, label: 'Aktiv oyunçular', value: sport.players.toLocaleString() },
    sport.teams > 0
      ? { icon: Shield, label: 'Komandalar', value: sport.teams }
      : { icon: Swords, label: 'Oyunlar', value: games },
    { icon: Trophy, label: 'Liqalar', value: sport.leagues },
  ]

  return (
    <div
      className="group rounded-lg overflow-hidden transition-all duration-200 bg-surface-1 border border-default hover:border-strong"
    >
      <div className="grid lg:grid-cols-[1fr_380px]">
        <div className="p-5 sm:p-8">
          <div className="flex items-start gap-4 mb-6">
            <div
              className={`w-12 h-12 sm:w-16 sm:h-16 rounded-lg flex items-center justify-center flex-shrink-0 ${
                isAvailable ? 'bg-brand-muted text-brand' : 'bg-surface-2 text-secondary'
              }`}
            >
              <SportIcon sport={sport.id} size={30} />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-3 flex-wrap mb-2">
                <h2
                  className="font-display text-h2 text-primary"
                >
                  {sport.name}
                </h2>

                <SportStatusBadge available={isAvailable} />
              </div>

              <p
                className="text-sm sm:text-base leading-relaxed max-w-xl text-secondary"
              >
                {sport.description}
              </p>
            </div>
          </div>

          <div className={`grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 ${isAdmin ? '' : 'mb-6'}`}>
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-lg border border-default bg-bg p-3 sm:p-4">
                <div className="mb-2 flex items-center gap-2 text-xs text-tertiary">
                  <stat.icon aria-hidden="true" size={15} className="shrink-0" />
                  {stat.label}
                </div>
                <div className="font-display text-xl font-bold text-primary sm:text-2xl">{stat.value}</div>
              </div>
            ))}
          </div>

          {!isAdmin ? (
            <Button
              onClick={
                isAvailable
                  ? () => navigate(user ? `/sports/${sport.id}` : '/leagues')
                  : undefined
              }
              disabled={!isAvailable}
              title={isAvailable ? undefined : 'Tezliklə'}
              size="lg"
            >
              {isAvailable && !user ? (
                <>
                  İctimai liqalara bax
                  <ArrowRight size={18} />
                </>
              ) : isAvailable ? (
                <>
                  {sport.name} bölməsinə keç
                  <ArrowRight size={18} />
                </>
              ) : (
                <>
                  <Bell size={18} />
                  Xəbər ver
                </>
              )}
            </Button>
          ) : null}
        </div>

        <div className="relative h-40 overflow-hidden max-lg:order-first sm:h-60 lg:h-auto lg:min-h-[280px]">
          <img
            src={sport.image}
            alt={sport.name}
            className={`absolute inset-0 w-full h-full object-cover ${
              isAvailable ? 'group-hover:scale-105 transition-transform duration-200' : 'opacity-70 grayscale'
            }`}
          />

          <div
            className="hidden lg:block absolute inset-0 bg-gradient-to-r from-surface-1/80 via-surface-1/10 to-transparent"
          />
        </div>
      </div>
    </div>
  )
}
