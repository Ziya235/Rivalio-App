import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ChevronDown, LogOut, User, Moon, Sun, Shield, MessageCircle } from 'lucide-react'
import { Button, Avatar } from './ui'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../context/SocketContext'
import NotificationBell from './NotificationBell'
import { Skeleton } from './Skeleton'

const NAV_LINKS = [
  { label: 'Ana Səhifə', to: '/' },
  { label: 'İdmanlar', to: '/sports' },
  { label: 'Haqqımızda', to: '/about-us' },
  { label: 'FAQ', to: '/faq' },
]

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

    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [menuOpen])

  const handleLogout = () => {
    setMenuOpen(false)
    setMobileOpen(false)
    logout()
    navigate('/')
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
          scrolled
            ? 'bg-bg/90 backdrop-blur-xl border-b border-default shadow-overlay'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-md bg-brand flex items-center justify-center font-display font-bold text-on-brand text-sm group-hover:scale-110 transition-transform">
                R
              </div>
              <span
                className="font-display font-bold text-xl tracking-wide text-primary"
              >
                Rival<span className={accentText}>io</span>
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                      isActive
                        ? 'text-brand bg-brand-muted'
                        : iconButton
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              {showThemeToggle && (
                <button
                  type="button"
                  onClick={onThemeToggle}
                  aria-label={isLightMode ? 'Dark moda keç' : 'Light moda keç'}
                  title={isLightMode ? 'Dark moda keç' : 'Light moda keç'}
                  className="p-2 rounded-md border transition-all text-secondary border-default hover:text-primary hover:bg-surface-2"
                >
                  {isLightMode ? <Moon size={18} /> : <Sun size={18} />}
                </button>
              )}

              {isLoading ? (
                <Skeleton className="h-8 w-8 rounded-full" />
              ) : isLoggedIn && user ? (
                <>
                  {isAdmin && (
                    <Button
                      onClick={() => navigate('/admin')}
                      size="sm"
                      className="hidden sm:inline-flex"
                    >
                      <Shield size={15} />
                      Admin Panel
                    </Button>
                  )}
                  <NotificationBell />
                  <button
                    type="button"
                    onClick={() => navigate('/chat')}
                    className={`relative flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${iconButton}`}
                    aria-label="Chat"
                  >
                    <MessageCircle size={18} className="sm:hidden" />
                    <span className="hidden sm:inline">Chat</span>
                    {chatBadge > 0 ? (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-on-brand text-xs font-bold flex items-center justify-center">
                        {chatBadge > 99 ? '99+' : chatBadge}
                      </span>
                    ) : null}
                  </button>

                  <div className="relative" ref={menuRef}>
                    <button
                      onClick={() => setMenuOpen((open) => !open)}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-md transition-all hover:bg-surface-2"
                    >
                      <Avatar name={fullName || displayName} src={user.image || undefined} size="sm" />
                      <div className="hidden sm:flex flex-col items-start leading-tight">
                        <span className={`text-sm font-medium ${strongText}`}>{displayName}</span>
                        <span className={`text-xs ${mutedText}`}>@{user.username}</span>
                      </div>
                      <ChevronDown
                        size={14}
                        className={`${mutedText} transition-transform ${menuOpen ? 'rotate-180' : ''}`}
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
                              Admin Panel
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
                    onClick={() => navigate('/login')}
                    className="hidden sm:block text-sm px-4 py-2 rounded-md transition-all text-secondary hover:text-primary hover:bg-surface-2"
                  >
                    Daxil ol
                  </button>
                  <Button onClick={() => navigate('/register')} size="sm">
                    Qeydiyyat
                  </Button>
                </>
              )}

              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-md transition-all text-secondary hover:text-primary hover:bg-surface-2"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div
            className="lg:hidden backdrop-blur-xl border-t bg-bg/98 border-default"
          >
            <div className="max-w-[1280px] mx-auto px-4 py-4 flex flex-col gap-1">
              {isLoggedIn && user && (
                <div
                  className="flex items-center gap-3 px-4 py-3 mb-2 rounded-md bg-surface-2"
                >
                  <Avatar name={fullName || displayName} src={user.image || undefined} size="sm" />
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${strongText}`}>{fullName}</p>
                    <p className={`text-xs truncate ${mutedText}`}>@{user.username}</p>
                  </div>
                </div>
              )}

              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="text-left px-4 py-3 text-sm rounded-md transition-all text-secondary hover:text-primary hover:bg-surface-2"
                >
                  {link.label}
                </Link>
              ))}
              <div
                className="pt-2 border-t flex flex-col gap-2 mt-2 border-default"
              >
                {isLoggedIn ? (
                  <>
                    {isAdmin && (
                      <Button
                        onClick={() => {
                          navigate('/admin')
                          setMobileOpen(false)
                        }}
                        fullWidth
                      >
                        Admin Panel
                      </Button>
                    )}
                    <Button
                      onClick={() => {
                        navigate('/profile')
                        setMobileOpen(false)
                      }}
                      variant="outline"
                      fullWidth
                    >
                      Profilim
                    </Button>
                    <Button
                      onClick={() => {
                        navigate('/chat')
                        setMobileOpen(false)
                      }}
                      variant="outline"
                      fullWidth
                    >
                      Chat{chatBadge > 0 ? ` (${chatBadge})` : ''}
                    </Button>
                    <Button onClick={handleLogout} variant="outline" fullWidth>
                      Çıxış
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={() => {
                        navigate('/login')
                        setMobileOpen(false)
                      }}
                      variant="outline"
                      fullWidth
                    >
                      Daxil ol
                    </Button>
                    <Button
                      onClick={() => {
                        navigate('/register')
                        setMobileOpen(false)
                      }}
                      fullWidth
                    >
                      Qeydiyyat
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  )
}
