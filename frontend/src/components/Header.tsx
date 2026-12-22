import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  CircleHelp,
  House,
  Info,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Shield,
  Sun,
  Trophy,
  User,
  X,
} from 'lucide-react'
import { Button, Avatar } from './ui'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../context/SocketContext'
import NotificationBell from './NotificationBell'
import { Skeleton } from './Skeleton'

const NAV_LINKS = [
  { label: 'Ana Səhifə', to: '/', icon: House },
  { label: 'İdmanlar', to: '/sports', icon: Trophy },
  { label: 'Haqqımızda', to: '/about-us', icon: Info },
  { label: 'FAQ', to: '/faq', icon: CircleHelp },
]

/** League and team pages live outside /sports but belong to the same section. */
const inSports = (pathname: string) => /^\/(leagues|teams)(\/|$)/.test(pathname)

const MENU_ROW =
  'flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-medium transition [&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:shrink-0'
const MENU_ROW_IDLE = 'text-secondary hover:bg-surface-2 hover:text-primary'

type HeaderProps = {
  isLightMode?: boolean
  showThemeToggle?: boolean
  onThemeToggle?: () => void
}

export default function Header({
  isLightMode = false,
  showThemeToggle = false,
  onThemeToggle,
}: HeaderProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout, isAdmin, isLoading } = useAuth()
  const { unreadChatPeople, clearChatBadge, refreshChatUnread } = useSocket()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)

  const isLoggedIn = !!user
  const onChatPage = location.pathname === '/chat'
  const chatBadge = onChatPage ? 0 : unreadChatPeople
  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : ''
  const displayName = user?.firstName || user?.username || ''

  const accentText = 'text-brand'
  const strongText = 'text-primary'
  const mutedText = 'text-tertiary'
  const iconButton = 'text-secondary hover:text-primary hover:bg-surface-2'

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => {
    if (!isLoggedIn) return
    if (onChatPage) {
      clearChatBadge()
      return
    }
    void refreshChatUnread()
  }, [isLoggedIn, onChatPage, clearChatBadge, refreshChatUnread])

  useEffect(() => {
    if (!menuOpen) return

    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      menuRef.current?.querySelector('button')?.focus()
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMobileOpen(false)
      burgerRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const handleLogout = () => {
    setMenuOpen(false)
    setMobileOpen(false)
    logout()
    navigate('/')
  }

  const goFromMenu = (to: string) => {
    setMobileOpen(false)
    navigate(to)
  }

  const themeLabel = isLightMode ? 'Tünd temaya keç' : 'Açıq temaya keç'
  const chatCount = chatBadge > 99 ? '99+' : chatBadge

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Menyunu bağla"
          className="fixed inset-0 z-40 bg-overlay lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <header
        className={`fixed top-0 left-0 right-0 z-50 border-b transition-colors duration-200 ${
          mobileOpen
            ? 'bg-bg border-default'
            : scrolled
              ? 'bg-bg/90 backdrop-blur-xl border-default shadow-overlay'
              : 'bg-transparent border-transparent'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Equal side columns keep the nav centred whatever the right side shows. */}
          <div className="flex h-16 items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <Link to="/" className="flex shrink-0 items-center gap-2.5 justify-self-start group">
              <div className="w-8 h-8 rounded-md bg-brand flex items-center justify-center font-display font-bold text-on-brand text-sm group-hover:scale-110 transition-transform">
                R
              </div>
              <span className="font-display font-bold text-xl tracking-wide text-primary">
                Rival<span className={accentText}>io</span>
              </span>
            </Link>

            <nav aria-label="Əsas naviqasiya" className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `inline-flex h-9 items-center rounded-md px-3 text-sm whitespace-nowrap transition-colors ${
                      isActive || (link.to === '/sports' && inSports(location.pathname))
                        ? 'bg-brand-muted font-semibold text-brand'
                        : `font-medium ${iconButton}`
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-1 justify-self-end sm:gap-2">
              {isAdmin && !isLoading ? (
                <Button
                  onClick={() => navigate('/admin')}
                  size="sm"
                  variant="secondary"
                  aria-label="Admin panel"
                  title="Admin panel"
                  className="max-lg:hidden max-xl:w-9 max-xl:px-0"
                >
                  <Shield size={15} />
                  <span className="hidden xl:inline">Admin panel</span>
                </Button>
              ) : null}

              {showThemeToggle && (
                <button
                  type="button"
                  onClick={onThemeToggle}
                  aria-label={themeLabel}
                  title={themeLabel}
                  className={`hidden h-9 w-9 items-center justify-center rounded-md transition-colors lg:flex ${iconButton}`}
                >
                  {isLightMode ? <Moon size={18} /> : <Sun size={18} />}
                </button>
              )}

              {isLoading ? (
                <div aria-hidden="true" className="flex items-center gap-1 sm:gap-2">
                  <Skeleton className="h-9 w-9 rounded-md" />
                  <Skeleton className="hidden h-9 w-9 rounded-md lg:block" />
                  <div className="flex items-center gap-2 px-1.5">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="hidden w-20 space-y-1.5 xl:block">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <span className="hidden w-3.5 lg:block" />
                  </div>
                </div>
              ) : isLoggedIn && user ? (
                <>
                  <NotificationBell />
                  {isAdmin ? null : (
                    <button
                      type="button"
                      onClick={() => navigate('/chat')}
                      className={`relative hidden h-9 w-9 items-center justify-center rounded-md transition-colors lg:flex ${
                        onChatPage ? 'bg-brand-muted text-brand' : iconButton
                      }`}
                      aria-label={chatBadge > 0 ? `Chat, ${chatCount} oxunmamış` : 'Chat'}
                      title="Chat"
                    >
                      <MessageCircle size={18} />
                      {chatBadge > 0 ? (
                        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-on-brand text-xs font-bold flex items-center justify-center">
                          {chatCount}
                        </span>
                      ) : null}
                    </button>
                  )}

                  <div className="relative" ref={menuRef}>
                    <button
                      type="button"
                      aria-label={`Hesab menyusu: ${displayName}`}
                      aria-expanded={menuOpen}
                      onClick={() => {
                        setMobileOpen(false)
                        setMenuOpen((open) => !open)
                      }}
                      className="flex items-center gap-2 px-1.5 py-1 rounded-md transition-colors hover:bg-surface-2"
                    >
                      <Avatar name={fullName || displayName} src={user.image || undefined} size="sm" />
                      <div className="hidden w-20 flex-col items-start text-left leading-tight xl:flex">
                        <span className={`w-full truncate text-sm font-medium ${strongText}`}>{displayName}</span>
                        <span className={`w-full truncate text-xs ${mutedText}`}>@{user.username}</span>
                      </div>
                      <ChevronDown
                        size={14}
                        className={`hidden lg:block ${mutedText} transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {menuOpen && (
                      <div
                        className="absolute right-0 top-full mt-2 w-56 rounded-lg shadow-overlay overflow-hidden z-50 border bg-surface-2 border-default"
                      >
                        <div
                          className="px-4 py-3 border-b border-default"
                        >
                          <p className={`text-sm font-semibold truncate ${strongText}`}>{fullName}</p>
                          <p className={`text-xs truncate ${mutedText}`}>@{user.username}</p>
                          {isAdmin && (
                            <span
                              className={`inline-block mt-1.5 text-caption uppercase px-2 py-0.5 rounded-sm ${accentText} bg-brand-muted`}
                            >
                              Admin
                            </span>
                          )}
                        </div>
                        <div className="p-1.5">
                          {isAdmin && (
                            <button
                              onClick={() => {
                                setMenuOpen(false)
                                navigate('/admin')
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-md transition-all text-primary hover:bg-surface-3"
                            >
                              <Shield size={15} />
                              Admin panel
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setMenuOpen(false)
                              navigate('/profile')
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-md transition-all text-primary hover:bg-surface-3"
                          >
                            <User size={15} />
                            Profilim
                          </button>
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-md transition-all text-danger hover:bg-danger-muted"
                          >
                            <LogOut size={15} />
                            Çıxış
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className={`hidden rounded-md px-4 py-2 text-sm transition-colors ${mobileOpen ? 'lg:block' : 'sm:block'} ${iconButton}`}
                  >
                    Daxil ol
                  </button>
                  <Button
                    onClick={() => navigate('/register')}
                    size="sm"
                    className={mobileOpen ? 'max-lg:hidden' : ''}
                  >
                    Qeydiyyat
                  </Button>
                </>
              )}

              <button
                ref={burgerRef}
                type="button"
                aria-label={mobileOpen ? 'Menyunu bağla' : 'Menyunu aç'}
                aria-expanded={mobileOpen}
                aria-controls="mobile-menu"
                onClick={() => {
                  setMenuOpen(false)
                  setMobileOpen(!mobileOpen)
                }}
                className={`relative flex h-9 w-9 items-center justify-center rounded-md transition-colors lg:hidden ${iconButton}`}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                {chatBadge > 0 && !mobileOpen ? (
                  <span aria-hidden="true" className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand" />
                ) : null}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div
            id="mobile-menu"
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-default bg-bg shadow-overlay lg:hidden"
          >
            <nav aria-label="Mobil menyu" className="max-w-[1280px] mx-auto px-4 py-3 sm:px-6">
              {NAV_LINKS.map(({ label, to, icon: Icon }) => (
                <NavLink
                  key={label}
                  to={to}
                  end={to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `${MENU_ROW} ${
                      isActive || (to === '/sports' && inSports(location.pathname))
                        ? 'bg-brand-muted text-brand'
                        : MENU_ROW_IDLE
                    }`
                  }
                >
                  <Icon />
                  {label}
                </NavLink>
              ))}

              <div className="mt-2 border-t border-default pt-2">
                {showThemeToggle ? (
                  <button type="button" onClick={onThemeToggle} className={`${MENU_ROW} ${MENU_ROW_IDLE}`}>
                    {isLightMode ? <Moon /> : <Sun />}
                    {themeLabel}
                  </button>
                ) : null}

                {isLoggedIn ? (
                  <>
                    {isAdmin ? null : (
                      <button
                        type="button"
                        onClick={() => goFromMenu('/chat')}
                        className={`${MENU_ROW} ${onChatPage ? 'bg-brand-muted text-brand' : MENU_ROW_IDLE}`}
                      >
                        <MessageCircle />
                        Chat
                        {chatBadge > 0 ? (
                          <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-bold text-on-brand">
                            {chatCount}
                          </span>
                        ) : null}
                      </button>
                    )}
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => goFromMenu('/admin')}
                        className={`${MENU_ROW} ${MENU_ROW_IDLE}`}
                      >
                        <Shield />
                        Admin panel
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => goFromMenu('/profile')}
                      className={`${MENU_ROW} ${
                        location.pathname === '/profile' ? 'bg-brand-muted text-brand' : MENU_ROW_IDLE
                      }`}
                    >
                      <User />
                      Profilim
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className={`${MENU_ROW} text-danger hover:bg-danger-muted`}
                    >
                      <LogOut />
                      Çıxış
                    </button>
                  </>
                ) : isLoading ? null : (
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Button onClick={() => goFromMenu('/login')} variant="secondary" fullWidth>
                      Daxil ol
                    </Button>
                    <Button onClick={() => goFromMenu('/register')} fullWidth>
                      Qeydiyyat
                    </Button>
                  </div>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  )
}
