import { BallLoader } from "../BallLoader";
import { type ReactNode, useLayoutEffect, useState } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  HelpCircle,
  LogOut,
  Medal,
  Menu,
  Trophy,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "../NotificationBell";
import { buttonClass } from "../controls";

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

export function AdminLayout() {
  const { user, isAdmin, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // The admin panel stays light until it moves to the shared theme.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = "light";
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-secondary">
        <BallLoader />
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

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-default bg-surface-1 transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-default px-4">
          <Link to="/admin/football/leagues" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand text-sm font-black text-on-brand">
              R
            </span>
            <span className="text-lg font-extrabold tracking-tight text-primary">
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

        <nav className="flex-1 overflow-y-auto px-3 py-4">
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
                    title="Tezliklə"
                    className="flex cursor-not-allowed items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium text-tertiary"
                  >
                    {sport.label}
                    <span className="rounded-sm bg-surface-2 px-1.5 py-0.5 text-caption uppercase text-tertiary">
                      Tezliklə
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
                        const moduleActive = pathname.startsWith(matchPrefix);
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

        <div className="border-t border-default p-3">
          <div className="rounded-md bg-brand-muted p-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
              <HelpCircle className="h-4 w-4 text-brand" />
              Kömək lazımdır?
            </div>
            <p className="mb-3 text-xs text-secondary">
              Liqa və komanda idarəçiliyi üçün bələdçi.
            </p>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/");
              }}
              className={`${buttonClass("secondary", "sm")} w-full`}
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıxış
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-64">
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
            <span className="text-lg font-extrabold tracking-tight text-primary">
              Rival<span className="text-brand">io</span>
            </span>
          </Link>
          <div className="hidden items-center gap-6 text-sm font-medium text-secondary lg:flex">
            <span className="text-primary">Admin paneli</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <NotificationBell />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-primary">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-secondary">Admin</p>
            </div>
            <span
              title={`${user.firstName} ${user.lastName}`.trim()}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-muted sm:h-10 sm:w-10 text-sm font-bold text-brand">
              {user.firstName.slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-clip p-4 sm:p-6">
          <Outlet />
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
          <h1 className="text-2xl font-extrabold tracking-tight text-primary">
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
