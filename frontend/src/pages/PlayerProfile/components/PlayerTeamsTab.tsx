import type { PlayerProfile } from '../../../api/players'
import { TeamLogo } from '../../Profile/components/TeamLogo'
import { EmptyState } from '../../../components/ui'
import { Shield } from 'lucide-react'

export function PlayerTeamsTab({
  teams,
  onOpenTeam,
}: {
  teams: PlayerProfile['teams']
  onOpenTeam: (id: number) => void
}) {
  return (
    <div>
      <h3 className="text-h3 mb-3 text-primary">
        Komandalar
      </h3>
      <div className="grid sm:grid-cols-2 gap-4">
        {teams.length > 0 ? (
          teams.map((team) => (
            <button
              type="button"
              key={team.playerId}
              className="rounded-lg p-4 flex items-center gap-3 text-left bg-surface-1 border border-default shadow-card hover-card"
              onClick={() => onOpenTeam(team.id)}
            >
              <TeamLogo src={team.logo} name={team.name} />
              <div className="min-w-0">
                <div className="font-semibold truncate text-primary">
                  {team.name}
                </div>
                <div className="text-xs text-tertiary">
                  {[team.city, team.position, team.shirtNumber != null ? `#${team.shirtNumber}` : null]
                    .filter(Boolean)
                    .join(' · ') || 'Aktiv oyunçu'}
                </div>
              </div>
            </button>
          ))
        ) : (
          <EmptyState
            className="sm:col-span-2"
            icon={<Shield />}
            title="Hələ komanda yoxdur"
            text="Bu oyunçu hələ heç bir komandada oynamır."
          />
        )}
      </div>
    </div>
  )
}
