import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'

export function FaqCta() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const isLoggedIn = !!user

  return (
    <div
      className="rounded-lg p-8 text-center bg-surface-1 border border-default"
    >
      <h2 className="font-display text-h2 mb-2 text-primary">
        Cavabını tapmadın?
      </h2>
      <p className="mb-6 text-sm text-secondary">
        Platformanı kəşf et və ya hesab yaradıb dərhal istifadəyə başla.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button onClick={() => navigate(isLoggedIn ? '/profile' : '/register')} size="lg">
          {isLoggedIn ? 'Profilə keç' : 'Qeydiyyatdan keç'}
          <ArrowRight size={18} />
        </Button>
        <Button
          onClick={() => navigate('/about-us')}
          variant="outline"
          size="lg"
        >
          Haqqımızda
        </Button>
      </div>
    </div>
  )
}
