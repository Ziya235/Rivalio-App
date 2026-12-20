import { BallLoader } from '../../../components/BallLoader'
import { Badge } from '../../../components/ui'
import type { League } from '../../../types/league'
import { TeamLogo } from './TeamLogo'

export function LeaguesTab({
  loading,
  error,
  publicLeagues,
  privateLeagues,
  onOpenLeague,
}: {
  loading: boolean
  error: string | null
  publicLeagues: League[]
  privateLeagues: League[]
  onOpenLeague: (id: number) => void
}) {
  if (loading) {
    return <p className="text-sm text-tertiary"><BallLoader /></p>
  }
  if (error) {
    return <p className="text-sm text-danger">{error}</p>
  }

  return (
    <div className="space-y-6">
      {[
        { title: 'İctimai liqalar', leagues: publicLeagues },
        { title: 'Özəl liqalar', leagues: privateLeagues },
      ].map(({ title, leagues }) => (
        <div key={title}>
          <h3 className="text-h3 mb-3 text-primary">
            {title}
          </h3>
          <div className="space-y-3">
            {leagues.length > 0 ? (
              leagues.map((league) => {
                const isPublic = league.visibility === 'PUBLIC'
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
                        {league.sport?.name ?? 'Liqa'}
                        {league.season ? ` · ${league.season}` : ''}
                      </div>
                    </div>
                    <Badge variant={isPublic ? 'public' : 'private'}>
                      {isPublic ? 'İctimai' : 'Özəl'}
                    </Badge>
                  </button>
                )
              })
            ) : (
              <div className="text-sm text-tertiary">Yoxdur</div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
