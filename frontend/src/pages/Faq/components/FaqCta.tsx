import { useNavigate } from 'react-router-dom'
import { ArrowRight, Mail } from 'lucide-react'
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
        Cavab tapmadın? Bizə yaz
      </h2>
      <p className="mb-6 text-sm text-secondary">
        Yazışma tezliklə açılacaq. Hələlik {isLoggedIn ? 'platformanı kəşf et.' : 'hesab yaradıb platformanı kəşf et.'}
      </p>
      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 justify-center">
        <Button onClick={() => navigate(isLoggedIn ? '/profile' : '/register')} size="lg">
          {isLoggedIn ? 'Profilə keç' : 'Qeydiyyatdan keç'}
          <ArrowRight size={18} />
        </Button>
        <Button variant="outline" size="lg" disabled title="Tezliklə">
          <Mail size={18} />
          Bizə yaz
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
