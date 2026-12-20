import { BallLoader } from '../../../components/BallLoader'
import { Badge } from '../../../components/ui'
import { userFacingChampLabel } from '../../../lib/championshipUi'
import type { ChampionshipListItem } from '../../../types/championship'
import { TeamLogo } from './TeamLogo'

export function ChampionshipsTab({
  loading,
  error,
  items,
  onOpen,
}: {
  loading: boolean
  error: string | null
  items: ChampionshipListItem[]
  onOpen: (id: number) => void
}) {
  if (loading) {
    return <p className="text-sm text-tertiary"><BallLoader /></p>
  }
  if (error) {
    return <p className="text-sm text-danger">{error}</p>
  }

  const publicItems = items.filter((c) => c.visibility !== 'PRIVATE')
  const privateItems = items.filter((c) => c.visibility === 'PRIVATE')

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
                  <Badge variant={item.visibility === 'PUBLIC' ? 'public' : 'private'}>
                    {item.visibility === 'PUBLIC' ? 'İctimai' : 'Özəl'}
                  </Badge>
                </button>
              ))
            ) : (
              <div className="text-sm text-tertiary">Yoxdur</div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
