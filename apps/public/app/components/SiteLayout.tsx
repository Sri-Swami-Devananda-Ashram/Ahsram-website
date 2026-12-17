import { useI18n } from '@ashram/i18n';
import { PrototypeBanner } from '@ashram/ui';
import { Outlet } from 'react-router';
import { PROTOTYPE } from '../config/site';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export default function SiteLayout() {
  const { m } = useI18n();
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {m.nav.skipToContent}
      </a>
      {PROTOTYPE.enabled && (
        <PrototypeBanner>
          {m.prototype.banner} · {PROTOTYPE.name} Version {PROTOTYPE.version} ·{' '}
          {m.prototype.placeholderLabel} content
        </PrototypeBanner>
      )}
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
