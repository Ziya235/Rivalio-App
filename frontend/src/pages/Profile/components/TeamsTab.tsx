import { BallLoader } from '../../../components/BallLoader'
import type { TeamSummary } from '../../../api/teams'
import { TeamLogo } from './TeamLogo'

export function TeamsTab({
  loading,
  error,
  captainTeams,
  memberTeams,
  onOpenTeam,
}: {
  loading: boolean
  error: string | null
  captainTeams: TeamSummary[]
  memberTeams: TeamSummary[]
  onOpenTeam: (id: number) => void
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
        { title: 'Kapitan olduğum komandalar', teams: captainTeams },
        { title: 'Üzv olduğum komandalar', teams: memberTeams },
      ].map(({ title, teams }) => (
        <div key={title}>
          <h3 className="text-h3 mb-3 text-primary">
            {title}
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {teams.length > 0 ? (
              teams.map((team) => (
                <button
                  type="button"
                  key={team.id}
                  className="rounded-lg p-4 flex items-center gap-3 text-left bg-surface-1 border border-default shadow-card hover-card"
                  onClick={() => onOpenTeam(team.id)}
                >
                  <TeamLogo src={team.logo} name={team.name} />
                  <div>
                    <div className="font-semibold text-primary">
                      {team.name}
                    </div>
                    <div className="text-xs text-tertiary">
                      {team.city ? `${team.city} · ` : ''}
                      {team._count?.players ?? 0} üzv
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-sm col-span-2 text-tertiary">
                Yoxdur
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
