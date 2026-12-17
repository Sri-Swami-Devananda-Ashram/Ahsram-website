import { useI18n } from '@ashram/i18n';
import {
  Card,
  Container,
  Ornament,
  PlaceholderBadge,
  PlaceholderImage,
  PlaceholderNotice,
  Section,
  buttonClasses,
} from '@ashram/ui';
import { Link } from 'react-router';
import { pageMeta } from '../config/site';

export const meta = () => pageMeta();

export default function Home() {
  const { m, path } = useI18n();

  const highlights = [
    { title: m.home.scheduleTitle, body: m.home.scheduleBody, to: '/schedule' },
    { title: m.home.eventsTitle, body: m.home.eventsBody, to: '/events' },
    { title: m.nav.teachings, body: m.comingSoon.body, to: '/teachings' },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,var(--color-primary-100),transparent_55%),radial-gradient(ellipse_at_bottom_right,var(--color-accent-100),transparent_50%)]"
        />
        <Container className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr] lg:py-28">
          <div>
            <p className="text-primary-700 text-sm font-semibold tracking-[0.25em] uppercase">
              {m.home.heroEyebrow}
            </p>
            <h1 className="mt-4 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
              {m.home.heroTitle}
            </h1>
            <p className="text-sand-700 mt-3 font-serif text-2xl italic">{m.site.affiliation}</p>
            <Ornament className="my-8 justify-start" />
            <p className="text-sand-700 max-w-xl text-lg">{m.home.heroSubtitle}</p>
            <PlaceholderBadge className="mt-4">{m.prototype.placeholderLabel}</PlaceholderBadge>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to={path('/contact')} className={buttonClasses('primary', 'lg')}>
                {m.home.heroPrimaryCta}
              </Link>
              <Link to={path('/schedule')} className={buttonClasses('outline', 'lg')}>
                {m.home.heroSecondaryCta}
              </Link>
            </div>
          </div>
          <PlaceholderImage
            label="Ashram photograph"
            className="aspect-[4/3] w-full lg:aspect-[4/5]"
          />
        </Container>
      </section>

      {/* Quotation */}
      <Section tone="deep" className="text-center">
        <p className="text-accent-300 text-sm font-semibold tracking-[0.25em] uppercase">
          {m.home.quoteTitle}
        </p>
        <Ornament className="my-6" />
        <blockquote className="text-sand-50 mx-auto max-w-3xl font-serif text-3xl leading-snug italic sm:text-4xl">
          “{m.home.quoteBody}”
        </blockquote>
        <PlaceholderBadge className="mt-8">{m.prototype.placeholderLabel}</PlaceholderBadge>
      </Section>

      {/* About preview */}
      <section className="py-16 sm:py-24">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <PlaceholderImage label="Ashram photograph" className="aspect-[4/3] w-full" />
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl">{m.home.aboutTitle}</h2>
            <Ornament className="my-6 justify-start" />
            <p className="text-sand-700 text-lg">{m.home.aboutBody}</p>
            <Link to={path('/about')} className={buttonClasses('secondary', 'md', 'mt-8')}>
              {m.home.learnMore}
            </Link>
          </div>
        </Container>
      </section>

      {/* Highlights */}
      <Section tone="muted" eyebrow={m.footer.linksHeading} title={m.site.name}>
        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((h) => (
            <Card key={h.to} className="flex flex-col">
              <h3 className="text-2xl">{h.title}</h3>
              <p className="text-sand-700 mt-3 flex-1">{h.body}</p>
              <Link
                to={path(h.to)}
                className="text-primary-700 hover:text-primary-800 mt-6 inline-flex items-center gap-2 font-semibold"
              >
                {m.home.learnMore} <span aria-hidden="true">→</span>
              </Link>
            </Card>
          ))}
        </div>
        <PlaceholderNotice className="mx-auto mt-12 max-w-2xl text-center">
          {m.prototype.placeholderContent}
        </PlaceholderNotice>
      </Section>
    </>
  );
}
