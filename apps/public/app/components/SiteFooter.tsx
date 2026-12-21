import { useI18n } from '@ashram/i18n';
import { Container, Icon, LogoPlaceholder, Ornament, PlaceholderBadge } from '@ashram/ui';
import { Link } from 'react-router';
import { ASHRAM_LOCATION, NAV_ITEMS } from '../config/site';

export function SiteFooter() {
  const { m, path } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-secondary-950 text-sand-200 mt-auto">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 sm:py-16 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <LogoPlaceholder className="border-accent-400/70 text-accent-300" />
            <div>
              <p className="text-sand-50 font-serif text-2xl">{m.site.name}</p>
              <p className="text-sand-400 text-xs tracking-[0.18em] uppercase">
                {m.site.affiliation}
              </p>
            </div>
          </div>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-accent-300 mb-4 font-sans text-sm font-semibold tracking-[0.2em] uppercase">
            {m.footer.linksHeading}
          </h2>
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-1 sm:gap-y-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                {/* 44px touch target on phones; compact list from tablet up */}
                <Link
                  to={path(item.to)}
                  className="inline-flex min-h-11 items-center hover:text-white sm:min-h-0"
                >
                  {m.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-accent-300 mb-4 font-sans text-sm font-semibold tracking-[0.2em] uppercase">
            {m.footer.contactHeading}
          </h2>
          <ul className="text-sand-300 space-y-3">
            {(['phone', 'mail'] as const).map((icon) => (
              <li key={icon} className="flex items-center gap-3">
                <Icon name={icon} className="text-accent-400 size-5 shrink-0" />
                <span className="h-3 w-40 rounded-full bg-white/10" aria-hidden="true" />
              </li>
            ))}
          </ul>
          <p className="text-sand-400 mt-4 text-sm">{m.footer.contactPlaceholder}</p>
          <PlaceholderBadge className="mt-3">{m.prototype.placeholderLabel}</PlaceholderBadge>

          {/* Official location (supplied by the Ashram) */}
          <div className="mt-8 border-t border-white/10 pt-6">
            <h2 className="text-accent-300 mb-3 font-sans text-sm font-semibold tracking-[0.2em] uppercase">
              {m.footer.locationHeading}
            </h2>
            <div className="flex items-start gap-3">
              <Icon name="mapPin" className="text-accent-400 mt-0.5 size-5 shrink-0" />
              <address className="text-sand-300 text-sm leading-relaxed not-italic">
                {ASHRAM_LOCATION.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
            <a
              href={ASHRAM_LOCATION.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-300 mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-white"
            >
              {m.location.directionsCta}
              <Icon name="external" className="size-4" />
              <span className="sr-only"> {m.location.newTab}</span>
            </a>
          </div>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="text-sand-400 flex flex-col items-center gap-3 py-6 text-center text-sm">
          <Ornament />
          <p>
            © {year} {m.site.name}. {m.footer.rights}
          </p>
        </Container>
      </div>
    </footer>
  );
}
