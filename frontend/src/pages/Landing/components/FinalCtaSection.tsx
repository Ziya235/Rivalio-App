import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'

export function FinalCtaSection() {
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()

  // Someone who is signed in gets the next step instead of registration.
  const next = isAdmin
    ? { label: 'Admin panelə keç', to: '/admin' }
    : user
      ? { label: 'Komandanı tap', to: '/sports/football?tab=players' }
      : { label: 'Qeydiyyatdan keç', to: '/register' }

  return (
    <section className="relative pt-12 pb-24 overflow-hidden">
      <div className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <h2 className="font-display text-h1 text-primary mb-4">
          Növbəti oyunun
          <br />
          <span className="text-gradient-lime">səni gözləyir</span>
        </h2>
        <p className="text-secondary text-lg mb-8">
          {user
            ? 'Boş yeri olan komandaya yazıl və ya öz heyətini topla.'
            : 'Rivalio-ya qoşul, komandanı yarat və öz rəqibini tap.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={() => navigate(next.to)} size="lg">
            {next.label}
            <ArrowRight size={18} />
          </Button>
          <Button onClick={() => navigate('/sports')} variant="outline" size="lg">
            İdmanları kəşf et
          </Button>
        </div>
      </div>
    </section>
  )
}
