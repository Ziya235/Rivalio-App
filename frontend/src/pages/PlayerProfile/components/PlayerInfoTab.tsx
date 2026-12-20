import { InfoList } from '../../../components/InfoList'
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

      <div className="px-5 pb-2 sm:px-6">
        <InfoList
          items={[
            { label: 'İstifadəçi adı', value: player.username && `@${player.username}` },
            { label: 'Pozisiya', value: displayValue(player.position) },
            { label: 'Ad', value: player.firstName },
            { label: 'Soyad', value: player.lastName },
            { label: 'Doğum tarixi', value: formatDate(player.dateOfBirth) },
            { label: 'Yaş', value: age !== null ? String(age) : null },
            { label: 'İş yeri', value: displayValue(player.workplace) },
            { label: 'Təhsil', value: displayValue(player.school) },
            { label: 'Bio', value: player.description || 'Bio yoxdur', wide: true },
          ]}
        />
      </div>
    </div>
  )
}
