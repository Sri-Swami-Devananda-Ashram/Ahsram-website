import { useI18n } from '@ashram/i18n';
import { Container, LogoPlaceholder, Ornament, PlaceholderBadge } from '@ashram/ui';
import { Link } from 'react-router';
import { DONATE_ITEM, NAV_ITEMS } from '../config/site';

export function SiteFooter() {
  const { m, path } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-secondary-950 text-sand-200 mt-auto">
      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-3">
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
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
            {[...NAV_ITEMS, DONATE_ITEM].map((item) => (
              <li key={item.key}>
                <Link to={path(item.to)} className="hover:text-white">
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
          <PlaceholderBadge className="mb-3">{m.prototype.placeholderLabel}</PlaceholderBadge>
          <p className="text-sand-300">{m.footer.contactPlaceholder}</p>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="text-sand-400 flex flex-col items-center gap-3 py-6 text-sm">
          <Ornament />
          <p>
            © {year} {m.site.name}. {m.footer.rights}
          </p>
        </Container>
      </div>
    </footer>
  );
}
