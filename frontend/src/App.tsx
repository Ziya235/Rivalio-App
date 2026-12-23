import { useState, useEffect, type ReactNode } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
  Navigate,
} from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import { AdminLayout } from './components/admin/AdminLayout'
import { useAuth } from './context/AuthContext'
import { useTheme } from './lib/useTheme'
import { accessRole, routeDecision, type RouteAccess } from './lib/access'
import LandingPage from './pages/Landing'
import SportsPage from './pages/Sports'
import FootballPage from './pages/Football'
// import SportGenericPage from './pages/SportGenericPage'
import TeamDetailPage from './pages/TeamDetailPage'
// import CreateTeamPage from './pages/CreateTeamPage'
// import FindOpponentPage from './pages/FindOpponentPage'
import LeagueDetailPage from './pages/LeagueDetail'
import ChatPage from './pages/Chat'
import LoginPage from './pages/Login'
import RegisterPage from './pages/RegisterPage'
import MyProfilePage from './pages/Profile'
import NotificationsPage from './pages/NotificationsPage'
import { AdminLeaguesPage } from './pages/admin/AdminLeagues'
import { AdminLeagueDetailPage } from './pages/admin/AdminLeagueDetail'
import { AdminTeamPage } from './pages/admin/AdminTeamPage'
import { AdminMatchDetailPage } from './pages/admin/AdminMatchDetail'
import { AdminChampionshipsPage } from './pages/admin/AdminChampionships'
import { AdminChampionshipDetailPage } from './pages/admin/AdminChampionshipDetail'
import { AdminChampionshipSetupPage } from './pages/admin/AdminChampionshipSetup'
import ChampionshipDetailPage from './pages/ChampionshipDetailPage'
import ChampionshipMatchPage from './pages/ChampionshipMatchPage'
import PlayerProfilePage from './pages/PlayerProfile'
import PublicLeaguesPage from './pages/PublicLeaguesPage'
import NotFoundPage from './pages/NotFoundPage'
import AboutUsPage from './pages/AboutUs'
import FaqPage from './pages/Faq'
import { PrivacyPage, TermsPage } from './pages/Legal'

const NO_HEADER = ['/login', '/register']
const NO_FOOTER = ['/chat', '/login', '/register']

export type AppOutletContext = {
  isLoggedIn: boolean
  onLogin: () => void
  onLogout: () => void
  isDarkMode: boolean
}

function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const { isDarkMode, toggleTheme } = useTheme()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleLogin = () => {
    navigate('/')
    showToast('Xoş gəldin! Platformaya daxil oldun.')
  }

  const handleLogout = () => {
    logout()
    navigate('/')
    showToast('Uğurla çıxış etdin.')
  }

  const isLoginPage = location.pathname === '/login'
  const isLoggedIn = !!user
  const showHeader = !NO_HEADER.includes(location.pathname)
  const showFooter = !NO_FOOTER.includes(location.pathname)
  const isLandingPage = location.pathname === '/'
  const supportsTheme =
    isLandingPage ||
    location.pathname.startsWith('/sports') ||
    location.pathname.startsWith('/teams') ||
    location.pathname.startsWith('/players') ||
    location.pathname.startsWith('/users') ||
    location.pathname.startsWith('/leagues') ||
    location.pathname === '/profile' ||
    location.pathname === '/notifications' ||
    location.pathname === '/chat' ||
    location.pathname === '/about-us' ||
    location.pathname === '/faq' ||
    location.pathname === '/privacy' ||
    location.pathname === '/terms'
  const isLightMode = !isDarkMode

  return (
    <div
      className={`${isLoginPage ? 'h-dvh' : 'min-h-screen'} bg-bg font-body text-primary`}
    >
      {showHeader && (
        <Header
          isLightMode={isLightMode}
          showThemeToggle={supportsTheme}
          onThemeToggle={toggleTheme}
        />
      )}

      <main className={isLoginPage ? 'h-full' : undefined}>
        <Outlet
          context={{
            isLoggedIn,
            onLogin: handleLogin,
            onLogout: handleLogout,
            isDarkMode,
          } satisfies AppOutletContext}
        />
      </main>

      {showFooter && <Footer />}

      {toast && (
        <div
          data-theme="dark"
          className={`fixed bottom-6 right-6 z-999 px-5 py-3 rounded-md border border-strong bg-surface-2 text-sm font-medium shadow-overlay animate-count ${toast.type === 'success' ? 'text-brand' : 'text-danger'}`}
        >
          {toast.message}
        </div>
      )}
    </div>
  )
}

/**
 * Route guard for the user-facing app (rules in lib/access.ts).
 * Guests go to /login; admins on a player page go to `adminTo`, which is
 * always a page they may open, so the redirect cannot loop.
 */
function Guard({
  access,
  adminTo = '/admin',
  children,
}: {
  access: RouteAccess
  adminTo?: string
  children: ReactNode
}) {
  const { user, isLoading } = useAuth()
  if (isLoading) return null
  const decision = routeDecision(access, accessRole(user))
  if (decision === 'login') return <Navigate to="/login" replace />
  if (decision === 'deny') return <Navigate to={adminTo} replace />
  return children
}

/** Signed-in normal users only. */
function RequirePlayer({ children, adminTo }: { children: ReactNode; adminTo?: string }) {
  return (
    <Guard access="player" adminTo={adminTo}>
      {children}
    </Guard>
  )
}



function AdminLegacyMatchRedirect() {
  const { matchId } = useParams()
  return <Navigate to={`/admin/football/matches/${matchId}`} replace />
}

function AdminLegacyLeagueRedirect() {
  const { leagueId } = useParams()
  return <Navigate to={`/admin/football/leagues/${leagueId}`} replace />
}

function AdminLegacyTeamRedirect() {
  const { leagueId, teamId } = useParams()
  return <Navigate to={`/admin/football/leagues/${leagueId}/teams/${teamId}`} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="football/leagues" replace />} />
          <Route path="football/leagues" element={<AdminLeaguesPage />} />
          <Route path="football/leagues/:leagueId" element={<AdminLeagueDetailPage />} />
          <Route path="football/leagues/:leagueId/teams/:teamId" element={<AdminTeamPage />} />
          <Route path="football/matches" element={<Navigate to="/admin/football/leagues" replace />} />
          <Route path="football/matches/:matchId" element={<AdminMatchDetailPage />} />
          <Route path="football/championships" element={<AdminChampionshipsPage />} />
          <Route path="football/championships/:championshipId/setup" element={<AdminChampionshipSetupPage />} />
          <Route path="football/championships/:championshipId" element={<AdminChampionshipDetailPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="matches" element={<Navigate to="/admin/football/matches" replace />} />
          <Route path="matches/:matchId" element={<AdminLegacyMatchRedirect />} />
          <Route path="leagues/:leagueId" element={<AdminLegacyLeagueRedirect />} />
          <Route path="leagues/:leagueId/teams/:teamId" element={<AdminLegacyTeamRedirect />} />
        </Route>

        <Route element={<AppLayout />}>
          <Route index element={<LandingPage />} />
          <Route
            path="sports"
            element={
                <SportsPage />
              
            }
          />

          <Route
            path="sports/football"
            element={
              <RequirePlayer>
                <FootballPage />
              </RequirePlayer>
            }
          />
          
          <Route
            path="sports/football/championships/:championshipId"
            element={
              <RequirePlayer>
                <ChampionshipDetailPage />
              </RequirePlayer>
            }
          />
          <Route
            path="sports/football/championships/:championshipId/matches/:matchId"
            element={
              <RequirePlayer>
                <ChampionshipMatchPage />
              </RequirePlayer>
            }
          />
          {/* <Route path="teams/create" element={<CreateTeamPage />} /> */}
          <Route
            path="teams"
            element={
              <RequirePlayer>
                <Navigate to="/sports/football?tab=team" replace />
              </RequirePlayer>
            }
          />
          <Route
            path="teams/:teamId"
            element={
              <RequirePlayer>
                <TeamDetailPage />
              </RequirePlayer>
            }
          />
          {/* <Route path="find-opponent" element={<FindOpponentPage />} /> */}
          <Route
            path="leagues"
            element={
              <RequirePlayer>
                <PublicLeaguesPage />
              </RequirePlayer>
            }
          />
          <Route
            path="leagues/:leagueId"
            element={
              <RequirePlayer>
                <LeagueDetailPage />
              </RequirePlayer>
            }
          />
          <Route
            path="leagues/:leagueId/matches/:matchId"
            element={
              <RequirePlayer>
                <ChampionshipMatchPage />
              </RequirePlayer>
            }
          />
          <Route
            path="players/:playerId"
            element={
              <RequirePlayer adminTo="/profile">
                <PlayerProfilePage />
              </RequirePlayer>
            }
          />
          <Route
            path="users/:userId"
            element={
              <RequirePlayer adminTo="/profile">
                <PlayerProfilePage />
              </RequirePlayer>
            }
          />
          <Route
            path="chat"
            element={
              <RequirePlayer>
                <ChatPage />
              </RequirePlayer>
            }
          />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route
            path="profile"
            element={
              <Guard access="account">
                <MyProfilePage />
              </Guard>
            }
          />
          <Route
            path="notifications"
            element={
              <RequirePlayer adminTo="/admin/notifications">
                <NotificationsPage />
              </RequirePlayer>
            }
          />
          <Route path="about-us" element={<AboutUsPage />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
