import { useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle, Trophy } from 'lucide-react'
import { Button, Badge } from '../../../components/ui'
import { SportIcon } from '../../../components/SportIcon'

export function CommunitySection() {
  const navigate = useNavigate()

  return (
    <section className="py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left: Text */}
          <div>
            <h2 className="font-display text-h2 sm:text-h1 text-primary mb-4">
              Sadəcə oyun deyil,{' '}
              <span className="text-gradient-lime">idman icmasıdır</span>
            </h2>
            <p className="text-secondary text-base leading-relaxed mb-6">
              Rivalio-da sadəcə oyun oynamırsınız. Yeni dostlar tapırsınız, komandalar qurursunuz
              və yerli idman icmasına qoşulursunuz. Hər oyun yeni əlaqələrin başlanğıcıdır.
            </p>
            <ul className="flex flex-col gap-3 mb-8">
              {[
                'Dost sorğusu göndər və qəbul et',
                'Komanda üzvləri ilə qrup chat',
                'Oyun dəvəti paylaş',
                'Match nəticəsini icma ilə bölüş',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-secondary">
                  <CheckCircle size={16} className="text-brand flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Button onClick={() => navigate('/register')} size="lg">
              İcmaya Qoşul
              <ArrowRight size={18} />
            </Button>
          </div>

          {/* Right: Community UI mockup */}
          <div className="grid grid-cols-2 gap-3">
            {/* Friend request card */}
            <div className="bg-surface-1 border border-default shadow-card rounded-lg p-4 col-span-2">
              <div className="flex items-center justify-between mb-3">
                <span className="text-caption text-tertiary uppercase">
                  Dost sorğuları
                </span>
                <Badge variant="brand">3 yeni</Badge>
              </div>
              {[
                { name: 'Tural H.', sport: 'football', mutual: 4 },
                { name: 'Nigar Ə.', sport: 'volleyball', mutual: 2 },
              ].map((u) => (
                <div key={u.name} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand/30 to-glow-violet/30 flex items-center justify-center text-xs font-bold text-brand">
                      {u.name[0]}
                    </div>
                    <div>
                      <div className="text-sm text-primary font-medium">{u.name}</div>
                      <div className="flex items-center gap-1 text-xs text-tertiary">
                        <SportIcon sport={u.sport} size={12} /> · {u.mutual} ümumi dost
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="primary">Qəbul</Button>
                    <Button size="sm" variant="ghost">Rədd</Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Team invite */}
            <div className="bg-gradient-to-br from-brand/8 to-transparent border border-brand/30 rounded-lg p-4">
              <div className="text-caption text-tertiary uppercase mb-2">Komanda dəvəti</div>
              <div className="text-sm text-primary font-semibold mb-0.5">Bakı Strikerlər</div>
              <div className="flex items-center gap-1 text-xs text-tertiary mb-3">
                <SportIcon sport="football" size={12} /> Futbol · 11 üzv</div>
              <Button size="sm" fullWidth>Qəbul et</Button>
            </div>

            {/* Match result */}
            <div className="bg-surface-1 border border-default shadow-card rounded-lg p-4">
              <div className="text-caption text-tertiary uppercase mb-2">Son oyun</div>
              <div className="text-center">
                <div className="text-2xl font-display font-bold text-primary mb-1">3 – 1</div>
                <div className="flex items-center justify-center gap-1 text-xs text-brand font-semibold">
                  Qələbə <Trophy size={12} />
                </div>
                <div className="text-xs text-tertiary mt-1">vs Gənclik Feniks</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
