import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'

export function AboutCta() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const isLoggedIn = !!user

  return (
    <div
      className="rounded-lg p-10 text-center bg-surface-1 border border-default"
    >
      <h2 className="font-display text-h2 mb-3 text-primary">
        Növbəti oyunun səni gözləyir
      </h2>
      <p className="mb-8 text-secondary">
        Rivalio-ya qoşul, komandanı yarat və öz rəqibini tap.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button onClick={() => navigate(isLoggedIn ? '/profile' : '/register')} size="lg">
          {isLoggedIn ? 'Profilə keç' : 'Qeydiyyatdan keç'}
          <ArrowRight size={18} />
        </Button>
        <Button
          onClick={() => navigate('/sports')}
          variant="outline"
          size="lg"
        >
          İdmanları kəşf et
        </Button>
      </div>
    </div>
  )
}
