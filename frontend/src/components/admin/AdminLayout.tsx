import { type ReactNode, useEffect, useState } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate, useOutletContext } from "react-router-dom";
import {
  ChevronDown,
  HelpCircle,
  Lock,
  LogOut,
  Medal,
  Menu,
  Moon,
  Sun,
  Trophy,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "../NotificationBell";
import { Avatar } from "../ui";
import { SkeletonPage } from "../Skeleton";
import { useTheme } from "../../lib/useTheme";

type SportModule = {
  to: string;
  label: string;
  icon: typeof Trophy;
  matchPrefix: string;
};

type SportNav = {
  id: string;
  label: string;
  enabled: boolean;
  to?: string;
  modules?: SportModule[];
};

const SPORTS: SportNav[] = [
  {
    id: "football",
    label: "Futbol",
    enabled: true,
    to: "/admin/football/leagues",
    modules: [
      {
        to: "/admin/football/leagues",
        label: "Liqalar",
        icon: Trophy,
        matchPrefix: "/admin/football/leagues",
      },
      {
        to: "/admin/football/championships",
        label: "Çempionatlar",
        icon: Medal,
        matchPrefix: "/admin/football/championships",
      },
    ],
  },
  { id: "tennis", label: "Tennis", enabled: false },
  { id: "table-tennis", label: "Stolüstü tennis", enabled: false },
  { id: "volleyball", label: "Voleybol", enabled: false },
  { id: "basketball", label: "Basketbol", enabled: false },
];

type MatchSection = "leagues" | "championships";
type AdminOutletContext = { setMatchSection: (section: MatchSection | null) => void };

/** The match URL does not say where the match belongs, so its page tells the sidebar. */
export function useMatchSection(section: MatchSection | null) {
  const { setMatchSection } = useOutletContext<AdminOutletContext>();
  useEffect(() => {
    setMatchSection(section);
    return () => setMatchSection(null);
  }, [section, setMatchSection]);
}

export function AdminLayout() {
  const { user, isAdmin, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { isDarkMode, toggleTheme } = useTheme();
  const [matchSection, setMatchSection] = useState<MatchSection | null>(null);
  const themeLabel = isDarkMode ? "Açıq temaya keç" : "Tünd temaya keç";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg lg:pl-60">
        <div className="mx-auto max-w-6xl p-4 pt-20 sm:p-6 sm:pt-22">
          <SkeletonPage />
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen bg-bg text-primary">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Menyunu bağla"
          className="fixed inset-0 z-40 bg-overlay lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      {/* The sidebar is dark in both themes. */}
      <aside
        data-theme="dark"
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-default bg-surface-1 text-primary transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-default px-4">
          <Link to="/admin/football/leagues" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand text-sm font-black text-on-brand">
              R
            </span>
            <span className="font-display text-xl font-bold tracking-wide text-primary">
              Rival<span className="text-brand">io</span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Menyunu bağla"
            className="rounded-md p-1.5 text-tertiary hover:bg-surface-3 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin naviqasiyası" className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-caption uppercase text-tertiary">
            İdman növləri
          </p>
          <div className="space-y-1">
            {SPORTS.map((sport) => {
              const sportActive =
                sport.enabled &&
                Boolean(sport.to) &&
                pathname.startsWith(`/admin/${sport.id}`);

              if (!sport.enabled) {
                return (
                  <span
                    key={sport.id}
                    aria-disabled="true"
                    className="flex h-10 cursor-not-allowed items-center justify-between gap-2 rounded-md px-3 text-sm font-medium text-secondary opacity-50"
                  >
                    {sport.label}
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      Tezliklə
                      <Lock aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                  </span>
                );
              }

              return (
                <div key={sport.id}>
                  <Link
                    to={sport.to!}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-semibold transition ${
                      sportActive
                        ? "bg-brand-muted text-primary"
                        : "text-secondary hover:bg-surface-2"
                    }`}
                  >
                    {sport.label}
                    <ChevronDown
                      className={`h-4 w-4 text-tertiary transition ${
                        sportActive ? "rotate-0" : "-rotate-90"
                      }`}
                    />
                  </Link>
                  {sportActive && sport.modules ? (
                    <div className="mt-1 space-y-0.5 border-l border-default ml-4 pl-2">
                      {sport.modules.map(({ to, label, icon: Icon, matchPrefix }) => {
                        const moduleActive =
                          pathname.startsWith(matchPrefix) ||
                          (matchSection !== null && matchPrefix.endsWith(`/${matchSection}`));
                        return (
                          <NavLink
                            key={to}
                            to={to}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition ${
                              moduleActive
                                ? "bg-brand text-on-brand shadow-card"
                                : "text-secondary hover:bg-surface-2 hover:text-primary"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            {label}
                          </NavLink>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </nav>

        <div className="px-3 pb-3">
          <div className="rounded-md bg-surface-2 p-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-primary">
              <HelpCircle className="h-4 w-4 text-brand" />
              Kömək lazımdır?
            </p>
            <p className="mt-1 text-xs text-secondary">
              Liqa və komanda idarəçiliyi üçün bələdçi.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 border-t border-default p-3">
          <Avatar name={`${user.firstName} ${user.lastName}`.trim()} src={user.image || undefined} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-primary">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-secondary">Admin</p>
          </div>
          <button
            type="button"
            aria-label="Çıxış"
            title="Çıxış"
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-secondary transition hover:bg-danger-muted hover:text-danger"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-60">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-default bg-surface-1/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            aria-label="Menyunu aç"
            className="rounded-md p-2 text-secondary hover:bg-surface-3 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/admin/football/leagues" className="ml-2 flex items-center gap-2 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand text-sm font-black text-on-brand">
              R
            </span>
            <span className="font-display text-xl font-bold tracking-wide text-primary">
              Rival<span className="text-brand">io</span>
            </span>
          </Link>
          <div className="hidden items-center gap-6 text-sm font-medium text-secondary lg:flex">
            <span className="text-primary">Admin paneli</span>
          </div>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeLabel}
              title={themeLabel}
              className="flex h-9 w-9 items-center justify-center rounded-md text-secondary transition hover:bg-surface-2 hover:text-primary"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <NotificationBell />
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-clip p-4 sm:p-6">
          <Outlet context={{ setMatchSection } satisfies AdminOutletContext} />
        </main>
      </div>
    </div>
  );
}

export function AdminPageShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-h2 text-primary">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1 max-w-xl text-sm text-secondary">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
