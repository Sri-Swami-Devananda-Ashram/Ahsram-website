import { useI18n } from '@ashram/i18n';
import type { AdminUser } from '@ashram/types';
import { Icon, LogoPlaceholder, PrototypeBanner, cn } from '@ashram/ui';
import { NavLink, Outlet, useNavigate, useRouteLoaderData } from 'react-router';
import { ADMIN_NAV, PROTOTYPE, PUBLIC_SITE_URL } from '../config/nav';
import { data } from '../lib/data';

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/** Desktop sidebar (lg and up). */
function Sidebar() {
  const { m } = useI18n();
  return (
    <aside className="bg-secondary-950 sticky top-0 hidden h-dvh w-68 shrink-0 flex-col py-6 lg:flex">
      <div className="flex items-center gap-3 px-6">
        <LogoPlaceholder className="border-accent-400/70 text-accent-300" />
        <div className="leading-tight">
          <p className="text-sand-50 font-serif text-lg font-semibold">{m.site.name}</p>
          <p className="text-sand-400 text-xs tracking-[0.18em] uppercase">Admin</p>
        </div>
      </div>

      <nav aria-label="Admin" className="mt-10 flex flex-col gap-1 px-3">
        {ADMIN_NAV.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.95rem] transition-colors',
                isActive
                  ? 'bg-white/10 text-white shadow-[inset_3px_0_0_var(--color-accent-400)]'
                  : 'text-sand-300 hover:bg-white/5 hover:text-white',
              )
            }
          >
            <Icon name={item.icon} />
            <span className="flex-1">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <a
        href={PUBLIC_SITE_URL}
        target="_blank"
        rel="noreferrer"
        className="text-sand-400 mx-3 mt-auto flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-white/5 hover:text-white"
      >
        <Icon name="external" />
        View website
      </a>
    </aside>
  );
}

/** Mobile / tablet bottom tab bar (below lg). */
function BottomNav() {
  return (
    <nav
      aria-label="Admin"
      className="border-sand-200 fixed inset-x-0 bottom-0 z-30 border-t bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      {/* One equal column per section, so adding a section never breaks the bar. */}
      <ul
        className="mx-auto grid max-w-xl"
        style={{ gridTemplateColumns: `repeat(${ADMIN_NAV.length}, minmax(0, 1fr))` }}
      >
        {ADMIN_NAV.map((item) => (
          <li key={item.path} className="min-w-0">
            <NavLink
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'flex h-16 flex-col items-center justify-center gap-1 px-0.5 text-[0.7rem] font-medium',
                  isActive ? 'text-primary-700' : 'text-sand-600',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'inline-flex h-7 w-11 max-w-full items-center justify-center rounded-full transition-colors',
                      isActive && 'bg-primary-50',
                    )}
                  >
                    <Icon name={item.icon} className="size-5" />
                  </span>
                  <span className="max-w-full truncate">{item.shortLabel}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AdminLayout() {
  const { m } = useI18n();
  const { user } = useRouteLoaderData('admin') as { user: AdminUser };
  const navigate = useNavigate();

  async function signOut() {
    await data.auth.signOut();
    navigate('/login');
  }

  return (
    <div className="flex min-h-dvh flex-col">
      {PROTOTYPE.enabled && (
        <PrototypeBanner>
          Prototype · {PROTOTYPE.name} Version {PROTOTYPE.version} · Sample data only
        </PrototypeBanner>
      )}

      <div className="flex flex-1">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-sand-200 sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b bg-white/85 px-4 backdrop-blur sm:px-8">
            {/* Brand on small screens (sidebar hidden) */}
            <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
              <LogoPlaceholder className="size-8 text-[0.45rem]" />
              <p className="text-secondary-900 truncate font-serif text-lg font-semibold">
                {m.site.name}
              </p>
            </div>
            <div className="hidden lg:block" />

            <div className="flex items-center gap-2 sm:gap-4">
              <div className="hidden text-right leading-tight sm:block">
                <p className="text-sand-900 text-sm font-semibold">{user.displayName}</p>
                <p className="text-sand-600 text-xs">{user.email}</p>
              </div>
              <span
                aria-hidden="true"
                className="bg-secondary-800 text-sand-50 inline-flex size-9 items-center justify-center rounded-full text-xs font-bold"
              >
                {initials(user.displayName)}
              </span>
              <button
                type="button"
                onClick={signOut}
                aria-label="Sign out"
                className="text-sand-700 hover:bg-sand-100 hover:text-secondary-900 inline-flex size-10 items-center justify-center gap-2 rounded-lg text-sm sm:w-auto sm:px-3"
              >
                <Icon name="logout" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </header>

          <main className="flex-1 px-4 pt-6 pb-28 sm:px-8 sm:pt-8 lg:pt-10 lg:pb-12">
            <Outlet />
          </main>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
