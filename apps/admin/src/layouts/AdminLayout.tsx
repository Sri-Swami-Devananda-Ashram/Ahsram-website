import { useI18n } from '@ashram/i18n';
import type { AdminUser } from '@ashram/types';
import { LogoPlaceholder, PrototypeBanner, cn } from '@ashram/ui';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useRouteLoaderData } from 'react-router';
import { Icon } from '../components/Icon';
import { ADMIN_NAV, PROTOTYPE } from '../config/nav';
import { data } from '../lib/data';

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {ADMIN_NAV.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.95rem] transition-colors',
              isActive
                ? 'bg-white/10 text-white'
                : 'text-sand-300 hover:bg-white/5 hover:text-white',
            )
          }
        >
          <Icon name={item.icon} />
          <span className="flex-1">{item.label}</span>
          {item.planned && (
            <span className="text-sand-400 rounded-full bg-white/10 px-2 py-0.5 text-[0.65rem] tracking-wide uppercase">
              Soon
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function Brand() {
  const { m } = useI18n();
  return (
    <div className="flex items-center gap-3 px-3">
      <LogoPlaceholder className="border-accent-400/70 text-accent-300" />
      <div className="leading-tight">
        <p className="text-sand-50 font-serif text-lg font-semibold">{m.site.name}</p>
        <p className="text-sand-400 text-xs tracking-[0.18em] uppercase">Admin</p>
      </div>
    </div>
  );
}

export function AdminLayout() {
  const { user } = useRouteLoaderData('admin') as { user: AdminUser };
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function signOut() {
    await data.auth.signOut();
    navigate('/login');
  }

  return (
    <div className="flex min-h-dvh flex-col">
      {PROTOTYPE.enabled && (
        <PrototypeBanner>
          Prototype · {PROTOTYPE.name} Version {PROTOTYPE.version} · Sample data only – not
          connected to a database
        </PrototypeBanner>
      )}

      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <aside className="bg-secondary-950 hidden w-68 shrink-0 flex-col gap-8 py-6 lg:flex">
          <Brand />
          <div className="px-3">
            <SidebarNav />
          </div>
        </aside>

        {/* Mobile / tablet drawer */}
        {menuOpen && (
          <div
            className="fixed inset-0 z-40 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <button
              type="button"
              aria-label="Close menu"
              className="bg-secondary-950/50 absolute inset-0"
              onClick={() => setMenuOpen(false)}
            />
            <aside className="bg-secondary-950 relative flex h-full w-72 max-w-[85%] flex-col gap-8 py-6">
              <Brand />
              <div className="px-3">
                <SidebarNav onNavigate={() => setMenuOpen(false)} />
              </div>
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-sand-200 flex h-16 items-center justify-between gap-4 border-b bg-white/70 px-4 sm:px-8">
            <button
              type="button"
              className="text-secondary-900 hover:bg-sand-100 inline-flex size-10 items-center justify-center rounded-lg lg:hidden"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <Icon name="menu" className="size-6" />
            </button>
            <div className="hidden lg:block" />
            <div className="flex items-center gap-4">
              <div className="text-right leading-tight">
                <p className="text-sand-900 text-sm font-semibold">{user.displayName}</p>
                <p className="text-sand-600 text-xs">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="text-sand-700 hover:bg-sand-100 hover:text-secondary-900 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm"
              >
                <Icon name="logout" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </header>

          <main className="flex-1 px-4 py-8 sm:px-8 lg:py-10">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
