import { Avatar } from '../../../components/ui'
import FriendActions from '../../../components/FriendActions'
import type { PlayerProfile } from '../../../api/players'
import { PhotoLightbox } from '../../Profile/components/PhotoLightbox'

export function PlayerHeader({
  player,
  fullName,
  age,
  isSelf,
  photoOpen,
  onOpenPhoto,
  onClosePhoto,
}: {
  player: PlayerProfile
  fullName: string
  age: number | null
  isSelf: boolean
  photoOpen: boolean
  onOpenPhoto: () => void
  onClosePhoto: () => void
}) {
  const card = 'bg-surface-1 border border-default'

  const meta = [
    player.username ? `@${player.username}` : null,
    age !== null ? `${age} yaş` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <>
      <div className={`mb-8 rounded-lg p-5 sm:p-6 ${card}`}>
        <div className="flex items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={onOpenPhoto}
            className="relative shrink-0 cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label="Profil şəklini aç"
          >
            <Avatar
              src={player.image || undefined}
              name={fullName}
              size="xl"
              className="!h-20 !w-20 sm:!h-24 sm:!w-24 !rounded-lg border-4 border-default"
            />
          </button>

          <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
            <div>
              <h1
                className="font-display text-h2 truncate text-primary"
              >
                {fullName}
              </h1>
              {meta ? (
                <p className="mt-1 text-sm text-secondary">{meta}</p>
              ) : null}
              {player.description ? (
                <p className="mt-1.5 text-sm max-w-xl line-clamp-2 text-secondary">
                  {player.description}
                </p>
              ) : null}
            </div>
            {player.userId ? (
              <FriendActions targetUserId={player.userId} isSelf={isSelf} />
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex gap-2 sm:gap-3">
          {[
            { label: 'Oyun', value: player.stats.gamesPlayed },
            { label: 'Qol', value: player.stats.goals },
            { label: 'Asist', value: player.stats.assists },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-1 flex-col items-center rounded-lg px-3 py-3 text-center bg-bg border border-default"
            >
              <div className="font-display text-2xl font-bold text-brand">
                {stat.value}
              </div>
              <div className="text-sm mt-0.5 text-secondary">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <PhotoLightbox
        open={photoOpen}
        src={player.image}
        name={fullName}
        onClose={onClosePhoto}
      />
    </>
  )
}
