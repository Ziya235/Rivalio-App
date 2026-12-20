import { useNavigate } from 'react-router-dom'
import { ArrowRight, Users, Gamepad2, Trophy, Shield } from 'lucide-react'
import { Button, Badge } from '../../../components/ui'
import { SPORTS1 } from '../../../data'
import { useAuth } from '../../../context/AuthContext'

type SportItem = (typeof SPORTS1)[number]

export function SportCard({ sport }: { sport: SportItem; }) {
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const isAvailable = sport.id === 'football'

  return (
    <div
      className="group rounded-lg overflow-hidden transition-all duration-200 bg-surface-1 border border-default hover:border-strong"
    >
      <div className="grid lg:grid-cols-[1fr_380px]">
        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-4 mb-7">
            <div
              className="w-16 h-16 rounded-lg flex items-center justify-center text-3xl flex-shrink-0"
              style={{
                background: `${sport.color}18`,
                border: `1px solid ${sport.color}30`,
              }}
            >
              {sport.icon}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-3 flex-wrap mb-2">
                <h2
                  className="font-display text-h2 text-primary"
                >
                  {sport.name}
                </h2>

                <Badge variant="lime">{sport.status}</Badge>
              </div>

              <p
                className="text-sm sm:text-base leading-relaxed max-w-xl text-secondary"
              >
                {sport.description}
              </p>
            </div>
          </div>

          <div className={`grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 ${isAdmin ? '' : 'mb-7'}`}>
            <div
              className="rounded-lg p-4 border transition-colors bg-bg border-default"
            >
              <div className="flex items-center gap-2 mb-2">
                <Gamepad2 size={15} style={{ color: sport.color }} />
                <span className="text-xs text-tertiary">
                  Oyun formatı
                </span>
              </div>
              <div className="text-h3 sm:text-xl text-primary">
                {sport.teamSize}
              </div>
            </div>

            <div
              className="rounded-lg p-4 border transition-colors bg-bg border-default"
            >
              <div className="flex items-center gap-2 mb-2">
                <Users size={15} className="text-success" />
                <span className="text-xs text-tertiary">
                  Aktiv oyunçular
                </span>
              </div>
              <div className="font-display text-2xl font-bold text-primary">
                {sport.players.toLocaleString()}
              </div>
            </div>

            <div
              className="rounded-lg p-4 border transition-colors bg-bg border-default"
            >
              <div className="flex items-center gap-2 mb-2">
                <Shield size={15} className="text-info" />
                <span className="text-xs text-tertiary">
                  Komandalar
                </span>
              </div>
              <div className="font-display text-2xl font-bold text-primary">
                {sport.teams}
              </div>
            </div>

            <div
              className="rounded-lg p-4 border transition-colors bg-bg border-default"
            >
              <div className="flex items-center gap-2 mb-2">
                <Trophy size={15} className="text-secondary" />
                <span className="text-xs text-tertiary">
                  Liqalar
                </span>
              </div>
              <div className="font-display text-2xl font-bold text-primary">
                {sport.leagues}
              </div>
            </div>
          </div>

          {!isAdmin ? (
            <Button
              onClick={
                isAvailable
                  ? () => navigate(user ? `/sports/${sport.id}` : '/leagues')
                  : undefined
              }
              disabled={!isAvailable}
              size="lg"
            >
              {isAvailable && !user ? (
                <>
                  Açıq liqalara bax
                  <ArrowRight size={18} />
                </>
              ) : isAvailable ? (
                <>
                  {sport.name} bölməsinə keç
                  <ArrowRight size={18} />
                </>
              ) : (
                'Tezliklə'
              )}
            </Button>
          ) : null}
        </div>

        <div className="relative h-[240px] lg:h-auto min-h-[280px] overflow-hidden">
          <img
            src={sport.image}
            alt={sport.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />

          <div
            className="hidden lg:block absolute inset-0 bg-gradient-to-r from-surface-1/80 via-surface-1/10 to-transparent"
          />

          <div
            className="lg:hidden absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface-1/50"
          />

          <div
            className="absolute bottom-5 right-5 w-14 h-14 rounded-lg flex items-center justify-center text-2xl backdrop-blur-md border bg-overlay border-default"
          >
            {sport.icon}
          </div>
        </div>
      </div>
    </div>
  )
}
