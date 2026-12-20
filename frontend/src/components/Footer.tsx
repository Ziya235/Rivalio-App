import { Link } from 'react-router-dom'

type FooterProps = {
}

const PRODUCT_LINKS = [
  { label: 'İdmanlar', to: '/sports' },
  { label: 'Komandalar', to: '/sports/football?tab=team' },
  { label: 'Oyunlar', to: '/sports/football?tab=challenge' },
  { label: 'Oyunçular', to: '/sports/football?tab=players' },
  { label: 'Liqalar', to: '/leagues' },
]

export default function Footer({ }: FooterProps) {
  return (
    <footer className="bg-bg border-default border-t pt-16 pb-8">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10 mb-14">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-md flex items-center justify-center font-display font-bold text-sm bg-brand text-on-brand">
                R
              </div>
              <span className="font-display font-bold text-xl text-primary">
                Rival<span className="text-brand">io</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed mb-4 max-w-[200px] text-tertiary">
              Oyunçu, komanda, rəqib və idman partnyoru tapmaq üçün sosial idman platforması.
            </p>
            <div className="flex gap-3">
              {['IG', 'YT', 'TT', 'IN'].map((s) => (
                <a
                  key={s}
                  href="#"
                  aria-label={s}
                  className="w-8 h-8 rounded-md flex items-center justify-center transition-all text-xs font-bold bg-surface-2 hover:bg-brand-muted hover:text-brand text-tertiary"
                >
                  {s}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4 text-primary">Məhsul</h4>
            <ul className="flex flex-col gap-3">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-sm transition-colors text-tertiary hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4 text-primary">Şirkət</h4>
            <ul className="flex flex-col gap-3">
              <li>
                <Link to="/about-us" className="text-sm transition-colors text-tertiary hover:text-primary">
                  Haqqımızda
                </Link>
              </li>
              {['Əlaqə', 'Karyera'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sm transition-colors text-tertiary hover:text-primary">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4 text-primary">Dəstək</h4>
            <ul className="flex flex-col gap-3">
              <li>
                <Link to="/faq" className="text-sm transition-colors text-tertiary hover:text-primary">
                  FAQ
                </Link>
              </li>
              {['Yardım Mərkəzi', 'İcma Qaydaları', 'Məxfilik Siyasəti', 'İstifadə Şərtləri'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sm transition-colors text-tertiary hover:text-primary">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-default">
          <p className="text-sm text-tertiary">© 2026 Rivalio. Bütün hüquqlar qorunur.</p>
          <div className="flex items-center gap-4">
            <select className="rounded-md px-3 py-1.5 text-xs cursor-pointer bg-surface-2 border-default text-secondary border">
              <option>🇦🇿 Azərbaycan</option>
              <option>🇬🇧 English</option>
              <option>🇷🇺 Русский</option>
            </select>
          </div>
        </div>
      </div>
    </footer>
  )
}
