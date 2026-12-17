import { useI18n } from '@ashram/i18n';
import { Container, Icon, LogoPlaceholder, buttonClasses, cn } from '@ashram/ui';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { NAV_ITEMS, VISIT_CTA_PATH } from '../config/site';

export function SiteHeader() {
  const { m, path } = useI18n();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Escape closes the mobile menu and returns focus to the menu button.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className="border-sand-200/80 bg-sand-50/90 sticky top-0 z-40 border-b backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4 sm:h-18">
        <Link to={path('/')} className="flex min-w-0 items-center gap-3" onClick={close}>
          <LogoPlaceholder className="size-9 sm:size-10" />
          <span className="min-w-0 leading-tight">
            <span className="text-secondary-900 block truncate font-serif text-lg font-semibold sm:text-2xl">
              {m.site.name}
            </span>
            <span className="text-sand-600 block text-[0.65rem] tracking-[0.18em] uppercase sm:text-xs">
              {m.site.affiliation}
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {NAV_ITEMS.filter((i) => i.key !== 'home').map((item) => (
            <NavLink
              key={item.key}
              to={path(item.to)}
              className={({ isActive }) =>
                cn(
                  'relative py-2 text-[0.95rem] font-medium whitespace-nowrap transition-colors duration-300',
                  isActive
                    ? 'text-primary-800 after:bg-accent-500 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px'
                    : 'text-sand-800 hover:text-primary-800',
                )
              }
            >
              {m.nav[item.key]}
            </NavLink>
          ))}
          <Link to={path(VISIT_CTA_PATH)} className={buttonClasses('primary', 'sm')}>
            {m.nav.visitCta}
          </Link>
        </nav>

        {/* Mobile / tablet menu button (44px touch target) */}
        <button
          ref={menuButton}
          type="button"
          className="text-secondary-900 hover:bg-sand-100 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? m.nav.closeMenu : m.nav.openMenu}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? 'close' : 'menu'} className="size-6" />
        </button>
      </Container>

      {/* Mobile / tablet navigation panel */}
      <nav
        id="mobile-nav"
        aria-label="Main"
        hidden={!open}
        className="border-sand-200 bg-sand-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-t shadow-lg lg:hidden"
      >
        <Container className="flex flex-col py-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.key}
              to={path(item.to)}
              end={item.to === '/'}
              onClick={close}
              className={({ isActive }) =>
                cn(
                  'border-sand-200/70 flex items-center justify-between border-b py-4 font-serif text-xl last:border-b-0',
                  isActive ? 'text-primary-800' : 'text-secondary-900',
                )
              }
            >
              {m.nav[item.key]}
              <Icon name="arrowRight" className="text-sand-400 size-4" />
            </NavLink>
          ))}
          <Link
            to={path(VISIT_CTA_PATH)}
            onClick={close}
            className={buttonClasses('primary', 'lg', 'my-4 w-full')}
          >
            {m.nav.visitCta}
          </Link>
        </Container>
      </nav>
    </header>
  );
}
