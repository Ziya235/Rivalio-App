import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { buttonClass } from './controls'

type FooterLink = { label: string; to: string }

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Platforma',
    links: [
      { label: 'İdmanlar', to: '/sports' },
      { label: 'Komandalar', to: '/sports/football?tab=team' },
      { label: 'Oyunlar', to: '/sports/football?tab=challenge' },
      { label: 'Oyunçular', to: '/sports/football?tab=players' },
      { label: 'Liqalar', to: '/leagues' },
    ],
  },
  {
    title: 'Şirkət',
    links: [
      { label: 'Haqqımızda', to: '/about-us' },
      { label: 'FAQ', to: '/faq' },
    ],
  },
  {
    title: 'Hüquqi',
    links: [
      { label: 'Məxfilik Siyasəti', to: '/privacy' },
      { label: 'İstifadə Şərtləri', to: '/terms' },
      { label: 'İcma Qaydaları', to: '/terms#conduct' },
    ],
  },
]

// Brand marks: lucide does not ship them. An icon without `href` is shown but
// not clickable until the account address is filled in.
const SOCIAL_LINKS: { label: string; href: string; path: string }[] = [
  {
    label: 'Telegram',
    href: '',
    path: 'M21.4 3.3 2.9 10.4c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.5c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.8 3.5c.9.5 1.5.3 1.7-.8l3.2-15c.3-1.3-.5-1.9-1.6-1.4ZM9 13.2l8.9-5.6-6.8 6.6-.3 3.6L9 13.2Z',
  },
  {
    label: 'Instagram',
    href: '',
    path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.300-3.600a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400Z',
  },
  {
    label: 'YouTube',
    href: '',
    path: 'M5 4.500h14a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4Zm4.800 4v7l6-3.500-6-3.500Z',
  },
  {
    label: 'TikTok',
    href: '',
    path: 'M16.600 2h-3.400v13.600a2.700 2.700 0 1 1-2.700-2.700c.3 0 .5 0 .8.100V9.500a6.200 6.200 0 1 0 5.300 6.100V8.700a7.700 7.700 0 0 0 4.500 1.400V6.700a4.500 4.500 0 0 1-4.500-4.700Z',
  },
  {
    label: 'LinkedIn',
    href: '',
    path: 'M4.900 3.200a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3.200 8.700h3.500v11.800H3.200V8.700Zm5.700 0h3.300v1.600c.5-.9 1.700-1.900 3.400-1.900 3.600 0 4.300 2.300 4.300 5.400v6.700h-3.500v-5.900c0-1.400 0-3.200-2-3.200s-2.200 1.500-2.200 3.100v6H8.900V8.700Z',
  },
]

const socialClass =
  'w-8 h-8 rounded-md flex items-center justify-center transition-all bg-surface-2 text-tertiary'

const linkClass = 'text-sm transition-colors text-tertiary hover:text-primary'

export default function Footer() {
  const { user } = useAuth()

  return (
    <footer className="bg-bg border-default border-t pt-16 pb-8">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-10 mb-14">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-md flex items-center justify-center font-display font-bold text-sm bg-brand text-on-brand">
                R
              </div>
              <span className="font-display font-bold text-xl text-primary">
                Rival<span className="text-brand">io</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed mb-5 max-w-[320px] text-tertiary">
              Oyunçu, komanda, rəqib və idman partnyoru tapmaq üçün sosial idman platforması.
              Komandanı qur, liqalara qoşul, nəticələrini izlə.
            </p>
            <div className="flex flex-wrap gap-2">
              {user ? (
                <>
                  <Link to="/sports" className={buttonClass('primary', 'sm')}>
                    İdmanlara keç
                    <ArrowRight size={15} />
                  </Link>
                  <Link to="/profile" className={buttonClass('outline', 'sm')}>
                    Profilim
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className={buttonClass('primary', 'sm')}>
                    Pulsuz qoşul
                    <ArrowRight size={15} />
                  </Link>
                  <Link to="/login" className={buttonClass('outline', 'sm')}>
                    Daxil ol
                  </Link>
                </>
              )}
            </div>
            <div className="mt-5 flex gap-3">
              {SOCIAL_LINKS.map(({ label, href, path }) => {
                const icon = (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                    <path fillRule="evenodd" d={path} />
                  </svg>
                )
                return href ? (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`${socialClass} hover:bg-brand-muted hover:text-brand`}
                  >
                    {icon}
                  </a>
                ) : (
                  <span key={label} role="img" aria-label={`${label} (tezliklə)`} title={`${label} · Tezliklə`} className={`${socialClass} cursor-default`}>
                    {icon}
                  </span>
                )
              })}
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h4 className="font-semibold text-sm mb-4 text-primary">{column.title}</h4>
              <ul className="flex flex-col gap-3">
                {column.links.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-default">
          <p className="text-sm text-tertiary">© 2026 Rivalio. Bütün hüquqlar qorunur.</p>
          <nav aria-label="Hüquqi" className="flex items-center gap-5">
            <Link to="/privacy" className={linkClass}>
              Məxfilik
            </Link>
            <Link to="/terms" className={linkClass}>
              Şərtlər
            </Link>
            <Link to="/faq" className={linkClass}>
              FAQ
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
