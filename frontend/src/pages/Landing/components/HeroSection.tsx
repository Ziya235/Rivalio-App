import { useNavigate } from 'react-router-dom'
import { ArrowRight, Play } from 'lucide-react'
import { Button } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import { SportIcon } from '../../../components/SportIcon'
import { SPORTS } from '../../../data'

export function HeroSection() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleStart = () => {
    navigate(user ? '/sports' : '/login')
  }

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-16">
      {/* Background glows */}
      <div className="hero-glow w-[600px] h-[600px] bg-brand/8 top-0 -left-[200px]" />
      <div className="hero-glow w-[400px] h-[400px] bg-glow-violet/8 top-[30%] right-0" />

      {/* Grid lines bg */}
      <div className="hero-grid absolute inset-0" />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          {/* Left */}
          <div className="relative z-20">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-brand-muted border border-brand/30 rounded-full mb-6">
              <span className="w-1.5 h-1.5 bg-brand rounded-full animate-pulse" />
              <span className="text-xs font-semibold text-brand">
                2,500+ aktiv oyunçu
              </span>
            </div>

            <h1 className="font-display text-display text-balance text-primary mb-6">
              Rəqibini tap.
              <br />
              <span className="text-gradient-lime">
                Komandanı qur.
              </span>
              <br />
              Oyuna qoşul.
            </h1>

            <p className="text-secondary text-lg leading-relaxed mb-8 max-w-lg">
              Yaxınlığındakı oyunçuları, komandaları və idman partnyorlarını tap.
              Öz komandanı yarat, oyun təşkil et və yerli yarışlara qoşul.
            </p>

            <div className="mb-10 grid gap-3 sm:flex sm:flex-wrap">
              <Button onClick={handleStart} size="lg" className="shadow-glow">
                İndi Başla
                <ArrowRight size={18} />
              </Button>

              <Button
                onClick={() => navigate('/sports')}
                variant="outline"
                size="lg"
              >
                <Play size={16} />
                İdmanları Kəşf Et
              </Button>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm text-tertiary">
                Dəstəklənən idmanlar:
              </span>

              {SPORTS.map((sport) => (
                <span
                  key={sport.id}
                  title={sport.name}
                  className="w-9 h-9 bg-surface-2 border border-default rounded-md flex items-center justify-center text-secondary"
                >
                  <SportIcon sport={sport.id} size={18} />
                </span>
              ))}
            </div>
          </div>

          {/* Right */}
          <div className="hidden lg:flex justify-center items-center relative">
            <div className="relative w-[680px] h-[620px] flex items-center justify-center">
              <div className="absolute w-[480px] h-[480px] rounded-full bg-glow-violet/15 blur-[120px]" />

              <img
                src={new URL('../../../assets/rivalio-hero.png', import.meta.url).href}
                alt="Rivalio tətbiqinin görünüşü"
                className="
                  relative
                  z-10
                  w-[720px]
                  max-w-none
                  object-contain
                  translate-x-10
                  drop-shadow-[0_30px_80px_color-mix(in_srgb,var(--glow-violet)_25%,transparent)]
                "
              />

              <div className="absolute bottom-[90px] right-[40px] w-[180px] h-[180px] rounded-full bg-brand/10 blur-[80px]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
