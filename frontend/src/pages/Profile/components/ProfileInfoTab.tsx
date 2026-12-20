import { Check, Pencil, X } from 'lucide-react'
import { Button, Input } from '../../../components/ui'
import { InfoList } from '../../../components/InfoList'
import { formatDate } from '../../PlayerProfile/helpers'
import type { ProfileForm } from '../helpers'

export function ProfileInfoTab({
  editing,
  saving,
  error,
  profileForm,
  age,
  onEdit,
  onCancel,
  onSave,
  onUpdate,
}: {
  editing: boolean
  saving: boolean
  error: string | null
  profileForm: ProfileForm
  age: number | null
  onEdit: () => void
  onCancel: () => void
  onSave: () => void
  onUpdate: (key: keyof ProfileForm, value: string) => void
}) {
  const card = 'bg-surface-1 border border-default'
  const field = 'min-w-0 flex-1'

  return (
    <div className={`flex flex-col rounded-lg ${card}`}>
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3 sm:px-6">
        <div>
          <h2 className="text-h3 text-primary">
            Profil məlumatları
          </h2>
          <p className="text-xs mt-0.5 text-tertiary">
            {editing ? 'Dəyişiklikləri yadda saxlamağı unutmayın' : 'Məlumatlar oxuma rejimindədir'}
          </p>
        </div>
        {!editing ? (
          <Button
            size="sm"
            variant="outline"
            onClick={onEdit}
          >
            <Pencil size={14} />
            Redaktə et
          </Button>
        ) : null}
      </div>

      {!editing ? (
        <div className="px-5 pb-2 sm:px-6">
          <InfoList
            items={[
              { label: 'İstifadəçi adı', value: profileForm.username && `@${profileForm.username}` },
              { label: 'Email', value: profileForm.email },
              { label: 'Ad', value: profileForm.firstName },
              { label: 'Soyad', value: profileForm.lastName },
              { label: 'Doğum tarixi', value: formatDate(profileForm.dateOfBirth) },
              { label: 'Yaş', value: age !== null ? String(age) : null },
              { label: 'İş yeri', value: profileForm.workplace },
              { label: 'Oxuduğunuz yer', value: profileForm.school },
              { label: 'Bio', value: profileForm.bio, wide: true },
            ]}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3 px-5 pb-5 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              className={field}
              label="İstifadəçi adı"
              value={profileForm.username}
              onChange={(v) => onUpdate('username', v.replace(/^@/, '').replace(/\s/g, '').toLowerCase())}
            />
            <Input
              className={field}
              label="Email"
              type="email"
              value={profileForm.email}
              onChange={(v) => onUpdate('email', v)}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              className={field}
              label="Ad"
              value={profileForm.firstName}
              onChange={(v) => onUpdate('firstName', v)}
            />
            <Input
              className={field}
              label="Soyad"
              value={profileForm.lastName}
              onChange={(v) => onUpdate('lastName', v)}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              className={field}
              label="Doğum tarixi"
              type="date"
              value={profileForm.dateOfBirth}
              onChange={(v) => onUpdate('dateOfBirth', v)}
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
              placeholder="Şirkət adı"
              value={profileForm.workplace}
              onChange={(v) => onUpdate('workplace', v)}
            />
            <Input
              className={field}
              label="Oxuduğunuz yer"
              placeholder="Universitet"
              value={profileForm.school}
              onChange={(v) => onUpdate('school', v)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="profile-bio" className="text-sm font-medium text-primary">Bio</label>
            <textarea
              id="profile-bio"
              value={profileForm.bio}
              onChange={(e) => onUpdate('bio', e.target.value)}
              rows={2}
              placeholder="Özünüz haqqında qısa məlumat..."
              className="w-full rounded-md px-4 py-2 text-sm resize-none bg-surface-2 border border-default text-primary placeholder:text-tertiary"
            />
          </div>

          {error ? (
            <p className="text-sm text-danger bg-danger-muted border border-danger/30 rounded-md px-4 py-2.5">
              {error}
            </p>
          ) : null}
        </div>
      )}

      {editing ? (
        <div
          className="sticky bottom-4 z-20 mx-4 mb-4 flex items-center justify-end gap-2 rounded-lg border px-3 py-2.5 shadow-overlay backdrop-blur-md sm:mx-5 border-default bg-surface-1/95"
        >
          <Button size="sm" variant="secondary" onClick={onCancel} disabled={saving}>
            <X size={14} />
            Ləğv et
          </Button>
          <Button size="sm" onClick={onSave} disabled={saving}>
            <Check size={14} />
            {saving ? 'Saxlanılır...' : 'Yadda saxla'}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
