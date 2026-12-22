import { Camera } from 'lucide-react'
import type { ChangeEvent, RefObject } from 'react'
import { Avatar } from '../../../components/ui'
import type { User } from '../../../types/auth'
import { PhotoLightbox } from './PhotoLightbox'

export function ProfileHeader({
  user,
  fullName,
  age,
  uploadingImage,
  photoOpen,
  fileInputRef,
  onOpenPhoto,
  onClosePhoto,
  onChangePhoto,
  onImageChange,
  showPlayerStats = true,
}: {
  user: User
  fullName: string
  age: number | null
  uploadingImage: boolean
  photoOpen: boolean
  fileInputRef: RefObject<HTMLInputElement | null>
  onOpenPhoto: () => void
  onClosePhoto: () => void
  onChangePhoto: () => void
  onImageChange: (e: ChangeEvent<HTMLInputElement>) => void
  /** Games, goals and assists; off for admins, who are not players. */
  showPlayerStats?: boolean
}) {
  const card = 'bg-surface-1 border border-default'

  return (
    <>
      <div className={`mb-8 rounded-lg p-5 sm:p-6 ${card}`}>
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={onOpenPhoto}
              className="block cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label="Profil şəklini aç"
            >
              <Avatar
                src={user.image || undefined}
                name={fullName}
                size="xl"
                className="!h-20 !w-20 sm:!h-24 sm:!w-24 !rounded-lg border-4 border-default"
              />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={onImageChange}
            />
            <span
              className="pointer-events-none absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 shadow-card border-surface-1 bg-brand text-on-brand"
            >
              <Camera size={13} />
            </span>
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <h1
              className="font-display text-h2 truncate text-primary"
            >
              {fullName}
            </h1>
            <p className="mt-1 text-sm text-secondary">
              @{user.username}
              {age !== null ? ` · ${age} yaş` : ''}
            </p>
            {user.bio ? (
              <p className="mt-1.5 text-sm max-w-xl line-clamp-2 text-secondary">
                {user.bio}
              </p>
            ) : null}
          </div>
        </div>

        {showPlayerStats ? (
          <div className="mt-5 flex gap-2 sm:gap-3">
            {[
              { label: 'Oyun', value: user.gamesPlayed ?? 0 },
              { label: 'Qol', value: user.goals ?? 0 },
              { label: 'Asist', value: user.assists ?? 0 },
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
        ) : null}
      </div>

      <PhotoLightbox
        open={photoOpen}
        src={user.image}
        name={fullName}
        uploading={uploadingImage}
        onClose={onClosePhoto}
        onChangePhoto={onChangePhoto}
      />
    </>
  )
}
