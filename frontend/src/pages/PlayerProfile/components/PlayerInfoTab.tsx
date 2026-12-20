import { Input } from '../../../components/ui'
import type { PlayerProfile } from '../../../api/players'
import { displayValue, formatDate } from '../helpers'

export function PlayerInfoTab({
  player,
  age,
}: {
  player: PlayerProfile
  age: number | null
}) {
  const card = 'bg-surface-1 border border-default'
  const field = 'min-w-0 flex-1'

  return (
    <div className={`flex flex-col rounded-lg ${card}`}>
      <div className="px-5 pt-5 pb-3 sm:px-6">
        <h2 className="text-h3 text-primary">
          Profil məlumatları
        </h2>
        <p className="text-xs mt-0.5 text-tertiary">
          Oyunçu haqqında ümumi məlumat
        </p>
      </div>

      <div className="flex flex-col gap-3 px-5 pb-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            className={field}
            label="İstifadəçi adı"
            value={player.username ? `@${player.username}` : '—'}
            onChange={() => {}}
            readOnly
          />
          <Input
            className={field}
            label="Pozisiya"
            value={displayValue(player.position)}
            onChange={() => {}}
            readOnly
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            className={field}
            label="Ad"
            value={player.firstName}
            onChange={() => {}}
            readOnly
          />
          <Input
            className={field}
            label="Soyad"
            value={player.lastName}
            onChange={() => {}}
            readOnly
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            className={field}
            label="Doğum tarixi"
            value={formatDate(player.dateOfBirth)}
            onChange={() => {}}
            readOnly
          />
          <Input
            className={field}
            label="Yaş"
            value={age !== null ? String(age) : '—'}
            onChange={() => {}}
            readOnly
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            className={field}
            label="İş yeri"
            value={displayValue(player.workplace)}
            onChange={() => {}}
            readOnly
          />
          <Input
            className={field}
            label="Təhsil"
            value={displayValue(player.school)}
            onChange={() => {}}
            readOnly
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-bio" className="text-sm font-medium text-primary">Bio</label>
          <textarea
            id="profile-bio"
            value={player.description || ''}
            readOnly
            rows={2}
            placeholder="Bio yoxdur"
            className="w-full rounded-md px-4 py-2 text-sm resize-none opacity-70 cursor-default bg-surface-2 border border-default text-primary placeholder:text-tertiary"
          />
        </div>
      </div>
    </div>
  )
}
