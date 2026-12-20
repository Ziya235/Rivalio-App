import { userFacingChampLabel } from '../../../lib/championshipUi'
import type { ChampionshipListItem } from '../../../types/championship'
import { TeamLogo } from './TeamLogo'
import { VisibilityBadge } from '../../../components/CompetitionBadges'
import { EmptyState } from '../../../components/ui'
import { SkeletonTable } from '../../../components/Skeleton'
import { buttonClass } from '../../../components/controls'
import { Medal } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ChampionshipsTab({
  loading,
  error,
  items,
  onOpen,
  own = true,
}: {
  loading: boolean
  error: string | null
  items: ChampionshipListItem[]
  onOpen: (id: number) => void
  /** false on another player's profile */
  own?: boolean
}) {
  if (loading) {
    return <SkeletonTable rows={4} />
  }
  if (error) {
    return <p className="text-sm text-danger">{error}</p>
  }

  const publicItems = items.filter((c) => c.visibility !== 'PRIVATE')
  const privateItems = items.filter((c) => c.visibility === 'PRIVATE')

  if (items.length === 0 && !own) {
    return (
      <EmptyState icon={<Medal />} title="Hələ çempionat yoxdur" text="Bu oyunçu hələ heç bir çempionatda oynamır." />
    )
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Medal />}
        title="Hələ çempionatın yoxdur"
        text="Komandan çempionata qoşulanda burada görünəcək."
        action={
          <Link to="/sports/football?tab=championships" className={buttonClass()}>
            Çempionatlara bax
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      {[
        { title: 'İctimai çempionatlar', list: publicItems },
        { title: 'Özəl çempionatlar', list: privateItems },
      ].map(({ title, list }) => (
        <div key={title}>
          <h3 className="text-h3 mb-3 text-primary">
            {title}
          </h3>
          <div className="space-y-3">
            {list.length > 0 ? (
              list.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className="w-full rounded-lg p-4 flex items-center gap-3 text-left bg-surface-1 border border-default shadow-card hover-card"
                  onClick={() => onOpen(item.id)}
                >
                  <TeamLogo src={item.logo} name={item.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate text-primary">
                      {item.name}
                    </div>
                    <div className="text-xs text-tertiary">
                      {userFacingChampLabel(item.status)}
                      {item.teamCount != null ? ` · ${item.teamCount} komanda` : ''}
                    </div>
                  </div>
                  <VisibilityBadge visibility={item.visibility} />
                </button>
              ))
            ) : (
              <p className="text-sm text-tertiary">Bu siyahıda hələ çempionat yoxdur.</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
