import { useI18n } from '@ashram/i18n';
import { Container, LogoPlaceholder, buttonClasses, cn } from '@ashram/ui';
import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { DONATE_ITEM, NAV_ITEMS } from '../config/site';

export function SiteHeader() {
  const { m, path } = useI18n();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative py-2 text-[0.95rem] font-medium transition-colors duration-300',
      isActive
        ? 'text-primary-800 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-accent-500'
        : 'text-sand-800 hover:text-primary-800',
    );

  return (
    <header className="border-sand-200/80 bg-sand-50/85 sticky top-0 z-40 border-b backdrop-blur-md">
      <Container className="flex h-18 items-center justify-between gap-6">
        <Link to={path('/')} className="flex items-center gap-3" onClick={close}>
          <LogoPlaceholder />
          <span className="leading-tight">
            <span className="text-secondary-900 block font-serif text-xl font-semibold sm:text-2xl">
              {m.site.name}
            </span>
            <span className="text-sand-600 block text-xs tracking-[0.18em] uppercase">
              {m.site.affiliation}
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden items-center gap-6 xl:flex">
          {NAV_ITEMS.filter((i) => i.key !== 'home').map((item) => (
            <NavLink key={item.key} to={path(item.to)} className={linkClass}>
              {m.nav[item.key]}
            </NavLink>
          ))}
          <Link to={path(DONATE_ITEM.to)} className={buttonClasses('primary', 'sm')}>
            {m.nav.donate}
          </Link>
        </nav>

        {/* Mobile / tablet menu button */}
        <button
          type="button"
          className="text-secondary-900 hover:bg-sand-100 inline-flex size-11 items-center justify-center rounded-full xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? m.nav.closeMenu : m.nav.openMenu}
          onClick={() => setOpen((v) => !v)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </Container>

      {/* Mobile / tablet navigation panel */}
      <nav
        id="mobile-nav"
        aria-label="Main"
        hidden={!open}
        className="border-sand-200 bg-sand-50 border-t xl:hidden"
      >
        <Container className="flex flex-col py-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.key}
              to={path(item.to)}
              end={item.to === '/'}
              onClick={close}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-3 text-lg',
                  isActive ? 'bg-primary-50 text-primary-800' : 'text-sand-800 hover:bg-sand-100',
                )
              }
            >
              {m.nav[item.key]}
            </NavLink>
          ))}
          <Link
            to={path(DONATE_ITEM.to)}
            onClick={close}
            className={buttonClasses('primary', 'md', 'mt-3 self-start')}
          >
            {m.nav.donate}
          </Link>
        </Container>
      </nav>
    </header>
  );
}
