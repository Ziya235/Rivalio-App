import type { League } from '../../../types/league'
import { TeamLogo } from './TeamLogo'
import { VisibilityBadge } from '../../../components/CompetitionBadges'
import { EmptyState } from '../../../components/ui'
import { SkeletonTable } from '../../../components/Skeleton'
import { buttonClass } from '../../../components/controls'
import { Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'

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
    return <SkeletonTable rows={4} />
  }
  if (error) {
    return <p className="text-sm text-danger">{error}</p>
  }

  if (publicLeagues.length === 0 && privateLeagues.length === 0) {
    return (
      <EmptyState
        icon={<Trophy />}
        title="Hələ liqan yoxdur"
        text="Komandan liqaya qoşulanda burada görünəcək."
        action={
          <Link to="/sports/football?tab=all-leagues" className={buttonClass()}>
            Liqalara bax
          </Link>
        }
      />
    )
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
