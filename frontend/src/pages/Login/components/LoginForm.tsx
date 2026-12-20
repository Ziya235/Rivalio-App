import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button, Input } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import { BrandMark } from './BrandMark'
import { PasswordField } from './PasswordField'

export function LoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email || !password) return

    setError(null)
    setLoading(true)
    try {
      const nextUser = await login(email, password)
      navigate(nextUser.role === 'ADMIN' ? '/admin' : '/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Daxil olmaq mümkün olmadı')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative z-10 flex min-h-0 items-center justify-center overflow-y-auto p-6 sm:p-12">
      <div
        className="w-full max-w-md"
      >
        <div className="lg:hidden mb-10">
          <BrandMark compact />
        </div>

        <h1 className="font-display text-h2 mb-1 text-primary">
          Xoş gəldiniz!
        </h1>
        <p className="text-sm mb-8 text-secondary">Hesabınıza daxil olun</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            placeholder="ali@example.com"
            type="email"
            value={email}
            onChange={setEmail}
          />

          <PasswordField
            value={password}
            showPass={showPass}
            onChange={setPassword}
            onToggle={() => setShowPass((v) => !v)}
          />

          {error ? (
            <p className="text-sm text-danger bg-danger-muted border border-danger/30 rounded-md px-4 py-2.5">
              {error}
            </p>
          ) : null}

          <Button type="submit" fullWidth size="lg" disabled={loading || !email || !password}>
            {loading ? 'Daxil olunur...' : 'Daxil ol'}
            {!loading && <ArrowRight size={18} />}
          </Button>

          <p className="text-center text-sm text-secondary">
            Hesabın yoxdur?{' '}
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="font-semibold transition-colors text-brand hover:text-primary"
            >
              Qeydiyyatdan keç
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}
