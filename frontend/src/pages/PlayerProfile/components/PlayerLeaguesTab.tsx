import type { PlayerProfile } from '../../../api/players'
import { TeamLogo } from '../../Profile/components/TeamLogo'
import { VisibilityBadge } from '../../../components/CompetitionBadges'
import { EmptyState } from '../../../components/ui'
import { Trophy } from 'lucide-react'

export function PlayerLeaguesTab({
  leagues,
  onOpenLeague,
}: {
  leagues: PlayerProfile['leagues']
  onOpenLeague: (id: number) => void
}) {
  const publicLeagues = leagues.filter((league) => league.visibility === 'PUBLIC')
  const privateLeagues = leagues.filter((league) => league.visibility === 'PRIVATE')

  if (leagues.length === 0) {
    return <EmptyState icon={<Trophy />} title="Hələ liqa yoxdur" text="Bu oyunçu hələ heç bir liqada oynamır." />
  }

  return (
    <div className="space-y-6">
      {[
        { title: 'İctimai liqalar', list: publicLeagues },
        { title: 'Özəl liqalar', list: privateLeagues },
      ].map(({ title, list }) => (
        <div key={title}>
          <h3 className="text-h3 mb-3 text-primary">
            {title}
          </h3>
          <div className="space-y-3">
            {list.length > 0 ? (
              list.map((league) => {
                return (
                  <button
                    type="button"
                    key={league.id}
                    className="w-full rounded-lg p-4 flex items-center gap-3 text-left bg-surface-1 border border-default shadow-card hover-card"
                    onClick={() => onOpenLeague(league.id)}
                  >
                    <TeamLogo src={league.logo} name={league.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate text-primary">
                        {league.name}
                      </div>
                      <div className="text-xs text-tertiary">
                        {league.season || '—'}
                      </div>
                    </div>
                    <VisibilityBadge visibility={league.visibility} />
                  </button>
                )
              })
            ) : (
              <p className="text-sm text-tertiary">Bu siyahıda hələ liqa yoxdur.</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
