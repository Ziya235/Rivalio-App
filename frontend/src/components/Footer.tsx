import { Link } from 'react-router-dom'
import { Select } from './Select'
import { useState } from 'react'

type FooterProps = {
}

const PRODUCT_LINKS = [
  { label: 'İdmanlar', to: '/sports' },
  { label: 'Komandalar', to: '/sports/football?tab=team' },
  { label: 'Oyunlar', to: '/sports/football?tab=challenge' },
  { label: 'Oyunçular', to: '/sports/football?tab=players' },
  { label: 'Liqalar', to: '/leagues' },
]

// Brand marks: lucide does not ship them.
const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.300-3.600a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400Z',
  },
  {
    label: 'YouTube',
    path: 'M5 4.500h14a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4Zm4.800 4v7l6-3.500-6-3.500Z',
  },
  {
    label: 'TikTok',
    path: 'M16.600 2h-3.400v13.600a2.700 2.700 0 1 1-2.700-2.700c.3 0 .5 0 .8.100V9.500a6.200 6.200 0 1 0 5.300 6.100V8.700a7.700 7.700 0 0 0 4.500 1.400V6.700a4.500 4.500 0 0 1-4.500-4.700Z',
  },
  {
    label: 'LinkedIn',
    path: 'M4.900 3.200a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3.200 8.700h3.500v11.800H3.200V8.700Zm5.700 0h3.300v1.600c.5-.9 1.700-1.900 3.400-1.900 3.600 0 4.300 2.300 4.300 5.400v6.700h-3.500v-5.900c0-1.400 0-3.200-2-3.200s-2.200 1.500-2.200 3.100v6H8.900V8.700Z',
  },
]

export default function Footer({ }: FooterProps) {
  const [language, setLanguage] = useState('Azərbaycan')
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
              {SOCIAL_LINKS.map(({ label, path }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-8 h-8 rounded-md flex items-center justify-center transition-all bg-surface-2 hover:bg-brand-muted hover:text-brand text-tertiary"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                    <path fillRule="evenodd" d={path} />
                  </svg>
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
            <Select
              aria-label="Dil"
              size="sm"
              className="w-36"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              <option>Azərbaycan</option>
              <option>English</option>
              <option>Русский</option>
            </Select>
          </div>
        </div>
      </div>
    </footer>
  )
}
