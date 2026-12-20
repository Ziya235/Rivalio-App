import { Target, Trophy } from 'lucide-react'

export function AboutMission() {
  const cardClass = 'bg-surface-1 border border-default'
  const iconClass = 'bg-brand-muted text-brand'

  return (
    <div className="grid lg:grid-cols-2 gap-10 mb-20 items-start">
      <div className={`rounded-lg p-8 ${cardClass}`}>
        <div className={`w-11 h-11 rounded-md flex items-center justify-center mb-5 ${iconClass}`}>
          <Target size={22} />
        </div>
        <h2 className="font-display text-h2 mb-3 text-primary">
          Missiyamız
        </h2>
        <p className="text-sm leading-relaxed text-secondary">
          İdmanı təşkilatçılıq yükündən azad etmək. Kiminsə komandada yer axtarması,
          rəqib tapması və ya liqaya qoşulması bir neçə klikdən ibarət olsun. Rivalio
          yerli idman icmasını rəqəmsal olaraq birləşdirir.
        </p>
      </div>
      <div className={`rounded-lg p-8 ${cardClass}`}>
        <div className={`w-11 h-11 rounded-md flex items-center justify-center mb-5 ${iconClass}`}>
          <Trophy size={22} />
        </div>
        <h2 className="font-display text-h2 mb-3 text-primary">
          Nə təklif edirik
        </h2>
        <p className="text-sm leading-relaxed text-secondary">
          Futbol, basketbol, tennis, stolüstü tennis və voleybol üzrə oyunçu axtarışı,
          komanda idarəetməsi, çağırışlar, liqalar, statistikalar və chat. Əsas
          funksiyalar pulsuzdur.
        </p>
      </div>
    </div>
  )
}
