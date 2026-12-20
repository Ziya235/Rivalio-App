import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Check, AtSign, Camera, X } from 'lucide-react'
import { Button, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../types/auth'

const USERNAME_REGEX = /^[a-z0-9._]{3,30}$/
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register, updateProfileImage } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [form, setForm] = useState({
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPass: '',
    dob: '',
    role: 'USER' as UserRole,
    bio: '',
    workplace: '',
    school: '',
  })

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview)
    }
  }, [imagePreview])

  const update = (key: string, value: string | string[]) => setForm((f) => ({ ...f, [key]: value }))

  const usernameNormalized = form.username.trim().toLowerCase()
  const usernameValid = USERNAME_REGEX.test(usernameNormalized)
  const passwordsMatch = !form.password || !form.confirmPass || form.password === form.confirmPass
  const step1Valid =
    usernameValid &&
    form.firstName.trim() &&
    form.lastName.trim() &&
    form.email.trim() &&
    form.password.length >= 6 &&
    form.confirmPass &&
    form.password === form.confirmPass &&
    form.dob

  const handleUsernameChange = (value: string) => {
    const cleaned = value.replace(/^@/, '').replace(/\s/g, '').toLowerCase()
    update('username', cleaned)
  }

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Yalnız şəkil faylı seçin')
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError('Şəkil maksimum 5MB ola bilər')
      return
    }

    setError(null)
    setImagePreview((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return URL.createObjectURL(file)
    })
    setImageFile(file)
  }

  const clearImage = () => {
    setImagePreview((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    setImageFile(null)
  }

  const handleFinish = async () => {
    if (!step1Valid || loading) return

    setError(null)
    setLoading(true)
    try {
      await register({
        username: usernameNormalized,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        dateOfBirth: form.dob,
        role: form.role,
        bio: form.bio.trim() || undefined,
        workplace: form.workplace.trim() || undefined,
        school: form.school.trim() || undefined,
      })

      if (imageFile) {
        try {
          await updateProfileImage(imageFile)
        } catch {
          // Account is created; image can be added later from profile
        }
      }

      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Qeydiyyat uğursuz oldu')
    } finally {
      setLoading(false)
    }
  }

  const steps = ['Əsas məlumatlar', 'Profil (optional)']

  return (
    <div className="min-h-screen relative overflow-hidden bg-bg">
      <div className="relative z-10 flex items-center justify-center px-4 py-12 min-h-screen">
      <div className="w-full max-w-xl">
        <div className="flex items-center justify-center gap-2.5 mb-10">
          <div className="w-11 h-11 rounded-md flex items-center justify-center font-display font-bold text-sm bg-brand text-on-brand">
            R
          </div>
          <span className="font-display font-bold text-2xl text-primary">
            Rival<span className="text-brand">io</span>
          </span>
        </div>

        <div className="flex items-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all ${
                  i + 1 < step
                    ? 'bg-brand text-on-brand'
                    : i + 1 === step
                      ? 'bg-brand-muted border border-brand text-brand'
                      : 'bg-surface-2 border border-default text-tertiary'
                }`}
              >
                {i + 1 < step ? <Check size={14} /> : i + 1}
              </div>
              <span className={`text-xs hidden sm:block ${i + 1 === step ? ('text-primary') : ('text-tertiary')}`}>
                {s}
              </span>
              {i < steps.length - 1 && <div className="flex-1 h-px mx-2 bg-surface-3" />}
            </div>
          ))}
        </div>

        <div className="rounded-lg p-7 bg-surface-1 border border-default shadow-card">
          <h2 className="font-display text-h2 mb-1 text-primary">{steps[step - 1]}</h2>
          <p className="text-sm mb-6 text-tertiary">
            Addım {step} / {steps.length}
          </p>

          {step === 1 && (
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="register-username" className="text-sm font-medium text-primary">İstifadəçi adı *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-tertiary">
                    <AtSign size={16} />
                  </span>
                  <input
                    id="register-username"
                    type="text"
                    value={form.username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="rivalio_ali"
                    autoComplete="username"
                    maxLength={30}
                    className={`w-full rounded-md pl-10 pr-4 py-2.5 text-sm transition-all focus:outline-none ${
                      `bg-surface-2 border text-primary placeholder:text-tertiary ${
                            form.username && !usernameValid
                              ? 'border-danger/30 focus:border-danger/30'
                              : 'border-default focus:border-brand/30'
                          }`
                    }`}
                  />
                </div>
                {form.username && !usernameValid ? (
                  <span className="text-xs text-danger">
                    3–30 simvol: yalnız kiçik hərf, rəqəm, nöqtə və alt xətt
                  </span>
                ) : (
                  <span className="text-xs text-tertiary">
                    Unikal olmalıdır — Instagramdakı kimi, məs: @rivalio_ali
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Ad *"
                  placeholder="Əli"
                  value={form.firstName}
                  onChange={(v) => update('firstName', v)}
                />
                <Input
                  label="Soyad *"
                  placeholder="Məmmədov"
                  value={form.lastName}
                  onChange={(v) => update('lastName', v)}
                />
              </div>

              <Input
                label="Email *"
                type="email"
                placeholder="ali@example.com"
                value={form.email}
                onChange={(v) => update('email', v)}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Şifrə *"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(v) => update('password', v)}
                  error={form.password && form.password.length < 6 ? 'Minimum 6 simvol' : undefined}
                />
                <Input
                  label="Şifrəni təkrar et *"
                  type="password"
                  placeholder="••••••••"
                  value={form.confirmPass}
                  onChange={(v) => update('confirmPass', v)}
                  error={!passwordsMatch ? 'Şifrələr uyğun gəlmir' : undefined}
                />
              </div>

              <Input
                label="Doğum tarixi *"
                type="date"
                value={form.dob}
                onChange={(v) => update('dob', v)}
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-primary">Hesab tipi *</label>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      { value: 'USER', label: 'İstifadəçi', desc: 'Oyunçu / komanda' },
                      { value: 'ADMIN', label: 'Admin', desc: 'İdarə paneli' },
                    ] as const
                  ).map((option) => {
                    const selected = form.role === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => update('role', option.value)}
                        className={`text-left rounded-md border px-4 py-3 transition-all ${
                          selected
                            ? 'border-brand/30 bg-brand-muted'
                            : 'border-default bg-surface-2 hover:border-strong'
                        }`}
                      >
                        <span
                          className={`block text-sm font-semibold ${
                            selected ? ('text-brand') : ('text-primary')
                          }`}
                        >
                          {option.label}
                        </span>
                        <span className="block text-xs mt-0.5 text-secondary">{option.desc}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="text-center mb-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={handleImageChange}
                />
                <div className="relative inline-block">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-24 h-24 rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden bg-surface-2 border-strong hover:border-brand/30"
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="Profil şəkli" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <Camera size={22} className="text-tertiary mb-1" />
                        <span className="text-xs text-tertiary">Şəkil seç</span>
                      </>
                    )}
                  </button>
                  {imagePreview && (
                    <button
                      type="button"
                      onClick={clearImage}
                      className="absolute -top-2 -right-2 w-7 h-7 rounded-full border flex items-center justify-center bg-surface-2 border-strong text-secondary hover:text-primary"
                      aria-label="Şəkli sil"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <p className="text-xs mt-2 text-tertiary">
                  {imageFile ? imageFile.name : 'Optional — jpg, png, webp (max 5MB)'}
                </p>
              </div>
              <div>
                <label htmlFor="register-bio" className="text-sm font-medium block mb-1.5 text-primary">Bio</label>
                <textarea
                  id="register-bio"
                  value={form.bio}
                  onChange={(e) => update('bio', e.target.value)}
                  placeholder="Özünüz haqqında qısa məlumat..."
                  rows={2}
                  className="w-full rounded-md px-4 py-2.5 text-sm resize-none bg-surface-2 border border-default text-primary placeholder:text-tertiary"
                />
              </div>
              <Input
                label="İş yeri (optional)"
                placeholder="Şirkət adı"
                value={form.workplace}
                onChange={(v) => update('workplace', v)}
              />
              <Input
                label="Oxuduğunuz yer (optional)"
                placeholder="Universitetiniz"
                value={form.school}
                onChange={(v) => update('school', v)}
              />

              <div className="rounded-md p-3 text-xs bg-brand-muted border border-brand/30 text-secondary">
                Bu məlumatlar optional-dır. İstənilən vaxt profil səhifənizdən əlavə edə bilərsiniz.
              </div>
            </div>
          )}

          {error && (
            <p className="mt-4 text-sm text-danger bg-danger-muted border border-danger/30 rounded-md px-4 py-2.5">
              {error}
            </p>
          )}

          <div className="flex gap-3 mt-7">
            {step > 1 && (
              <Button
                onClick={() => setStep((s) => s - 1)}
                variant="secondary"
                size="md"
                className="flex-1"
                disabled={loading}
              >
                <ArrowLeft size={16} />
                Geri
              </Button>
            )}
            {step < steps.length ? (
              <Button
                onClick={() => setStep((s) => s + 1)}
                size="md"
                className="flex-1"
                disabled={step === 1 && !step1Valid}
              >
                İrəli
                <ArrowRight size={16} />
              </Button>
            ) : (
              <Button onClick={handleFinish} size="md" className="flex-1" disabled={loading || !step1Valid}>
                <Check size={16} />
                {loading ? 'Qeydiyyat edilir...' : 'Qeydiyyatı tamamla'}
              </Button>
            )}
          </div>

          {step === 1 && (
            <p className="text-center text-sm mt-4 text-tertiary">
              Artıq hesabın var?{' '}
              <button
                onClick={() => navigate('/login')}
                className="font-semibold transition-colors text-brand hover:text-primary"
              >
                Daxil ol
              </button>
            </p>
          )}
        </div>
      </div>
      </div>
    </div>
  )
}
