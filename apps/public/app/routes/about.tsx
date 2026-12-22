import { getMessages, useI18n } from '@ashram/i18n';
import { DEFAULT_LOCALE } from '@ashram/types';
import {
  Card,
  Container,
  Icon,
  Ornament,
  PlaceholderBadge,
  PlaceholderImage,
  PlaceholderNotice,
  buttonClasses,
  cn,
} from '@ashram/ui';
import { Link } from 'react-router';
import { ArchPortrait } from '../components/ArchPortrait';
import { Photo } from '../components/Photo';
import { PageHero } from '../components/PageHero';
import { Eyebrow, SectionIntro } from '../components/SectionIntro';
import { VISIT_CTA_PATH, pageMeta } from '../config/site';
import { PHOTOS } from '../content/photos';

export const meta = () => {
  const m = getMessages(DEFAULT_LOCALE);
  return pageMeta(m.pages.about, m.about.heroIntro);
};

/**
 * Section order approved by the Ashram:
 * 1. History of the Ashram  2. Mission & Ideals  3. Guru Parampara  4. About Swamiji
 * Ids are used by the "On this page" bar and by deep links such as /about#swamiji.
 */
const SECTIONS = [
  { id: 'history', key: 'history' },
  { id: 'mission', key: 'mission' },
  { id: 'guru-parampara', key: 'lineage' },
  { id: 'swamiji', key: 'swamiji' },
] as const;

/**
 * Offset when jumping to a section: header only on phones (the section bar is not sticky
 * there), header + sticky section bar from tablet width up.
 */
const sectionClass = 'scroll-mt-20 md:scroll-mt-36';

export default function AboutPage() {
  const { m, path } = useI18n();
  const a = m.about;
  const placeholder = <PlaceholderBadge>{m.prototype.placeholderLabel}</PlaceholderBadge>;
  const tbp = m.prototype.toBeProvided;
  const img = m.prototype.images;
  const pending = m.prototype.imagePending;

  const facts = [
    { label: a.factEstablished, value: tbp, icon: 'calendar' as const, pending: true },
    { label: a.factLocation, value: tbp, icon: 'mapPin' as const, pending: true },
    { label: a.factAffiliation, value: m.site.affiliation, icon: 'users' as const, pending: false },
  ];

  return (
    <>
      <PageHero title={m.pages.about} intro={<p>{a.heroIntro}</p>}>
        <div className="mt-4">{placeholder}</div>
      </PageHero>

      {/* ───── "On this page": 2 × 2 grid on phones, sticky single row from tablet up ───── */}
      <nav
        aria-label={a.sectionNavLabel}
        className="border-sand-200 bg-sand-50/90 z-30 border-y backdrop-blur-md md:sticky md:top-18"
      >
        <Container>
          <ul className="grid grid-cols-2 gap-2 py-3 md:flex md:justify-center">
            {SECTIONS.map((s, i) => (
              <li key={s.id} className="flex md:shrink-0">
                <a
                  href={`#${s.id}`}
                  className="border-sand-300 text-sand-800 hover:border-primary-600 hover:text-primary-800 flex min-h-11 w-full items-center gap-2 rounded-xl border bg-white/70 px-3 py-2 text-sm leading-snug font-medium transition-colors md:inline-flex md:w-auto md:rounded-full md:px-4 md:whitespace-nowrap"
                >
                  <span className="text-accent-700 font-serif text-base">{i + 1}</span>
                  {a.sections[s.key]}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      {/* ───────────── 1. History of the Ashram ───────────── */}
      <section id="history" className={cn('py-16 sm:py-24', sectionClass)}>
        <Container>
          <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div>
              <Eyebrow>{a.historyEyebrow}</Eyebrow>
              <h2 className="mt-2 text-[2rem] leading-tight sm:text-4xl lg:text-5xl">
                {a.historyTitle}
              </h2>
              <Ornament className="my-6 justify-start" />
              <div className="text-sand-700 space-y-4 text-lg">
                <p>{a.historyBody1}</p>
                <p>{a.historyBody2}</p>
              </div>
              <div className="mt-4">{placeholder}</div>

              {/* At a glance */}
              <Card className="mt-10 p-5 sm:p-6">
                <h3 className="text-xl sm:text-2xl">{a.factsTitle}</h3>
                <dl className="divide-sand-200 mt-3 divide-y">
                  {facts.map((f) => (
                    <div key={f.label} className="flex items-center gap-4 py-3">
                      <Icon name={f.icon} className="text-primary-700 size-5 shrink-0" />
                      <dt className="text-sand-600 w-28 shrink-0 text-sm">{f.label}</dt>
                      <dd
                        className={cn(
                          'min-w-0 flex-1',
                          f.pending ? 'text-accent-800 italic' : 'text-sand-900 font-semibold',
                        )}
                      >
                        {f.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Card>
            </div>

            {/* Historical photograph with offset frame (as on the homepage) */}
            <div className="relative lg:mt-10">
              <div
                aria-hidden="true"
                className="bg-accent-100/60 absolute -inset-2 -z-10 rotate-1 rounded-[2rem] sm:-inset-3 lg:-inset-4 lg:rotate-2"
              />
              <Photo
                photo={PHOTOS.shrineDecorated}
                sizes="(min-width: 1280px) 520px, (min-width: 1024px) 45vw, 100vw"
                className="aspect-[4/3] w-full rounded-[1.75rem] lg:aspect-[4/5]"
              />
            </div>
          </div>

          {/* Timeline of key moments */}
          <div className="mx-auto mt-20 max-w-4xl sm:mt-28">
            <div className="mb-10 text-center sm:mb-14">
              <h3 className="text-[1.75rem] leading-tight sm:text-4xl">{a.timelineTitle}</h3>
              <p className="text-sand-700 mx-auto mt-3 max-w-xl">{a.timelineDescription}</p>
              <PlaceholderNotice className="mx-auto mt-6 max-w-xl text-left">
                {a.timelineNotice}
              </PlaceholderNotice>
            </div>
            <ol className="relative">
              <span
                aria-hidden="true"
                className="from-accent-400 via-accent-300 absolute top-2 bottom-2 left-[1.15rem] w-px bg-gradient-to-b to-transparent sm:left-1/2"
              />
              {[1, 2, 3, 4].map((n, i) => (
                <li
                  key={n}
                  className="relative grid gap-4 pb-10 pl-12 last:pb-0 sm:grid-cols-2 sm:gap-12 sm:pl-0"
                >
                  <span
                    aria-hidden="true"
                    className="border-accent-500 bg-sand-50 absolute top-1.5 left-2.5 size-4 rotate-45 border-2 sm:left-1/2 sm:-translate-x-1/2"
                  />
                  <div className={cn(i % 2 === 0 ? 'sm:text-right' : 'sm:order-2')}>
                    <span className="border-accent-300 bg-accent-50 text-accent-800 inline-block rounded-full border border-dashed px-3 py-0.5 text-xs font-semibold tracking-wide uppercase">
                      {a.milestoneYear}
                    </span>
                    <h4 className="text-sand-800 mt-3 text-xl sm:text-2xl">
                      {a.milestoneLabel} {n}
                    </h4>
                    <p className="text-accent-800 mt-1 italic">{a.milestoneBody}</p>
                  </div>
                  <PlaceholderImage
                    label={`${img.milestone} ${n}`}
                    note={pending}
                    className={cn(
                      // Photos only from tablet width up, to keep the phone timeline compact
                      'hidden aspect-[16/9] sm:flex',
                      i % 2 === 1 && 'sm:order-1',
                    )}
                  />
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* ───────────── 2. Mission & Ideals ───────────── */}
      <section id="mission" className={cn('bg-sand-100 py-16 sm:py-24', sectionClass)}>
        <Container>
          <SectionIntro
            align="center"
            eyebrow={a.missionEyebrow}
            title={a.missionTitle}
            description={a.missionDescription}
          />
          <ul className="grid gap-4 sm:gap-6 md:grid-cols-3">
            {(['mission', 'vision', 'ideals'] as const).map((key, i) => (
              <li key={key}>
                <Card className="relative h-full overflow-hidden text-center">
                  <span
                    aria-hidden="true"
                    className="text-accent-100 absolute -top-4 right-4 font-serif text-8xl leading-none select-none"
                  >
                    {i + 1}
                  </span>
                  <div className="relative">
                    <h3 className="text-2xl sm:text-3xl">{a.missionItems[key]}</h3>
                    <Ornament className="my-4" />
                    <p className="text-sand-700">{a.missionItemBody}</p>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">{placeholder}</div>
        </Container>
      </section>

      {/* ───────────── 3. Guru Parampara ───────────── */}
      <section id="guru-parampara" className={cn('py-16 sm:py-24', sectionClass)}>
        <Container>
          <SectionIntro
            align="center"
            eyebrow={a.lineageEyebrow}
            title={a.lineageTitle}
            description={a.lineageDescription}
          />
          <ol className="relative mx-auto grid max-w-md gap-10 px-3 sm:max-w-4xl sm:grid-cols-3 sm:gap-6 sm:px-0">
            {/* Connecting line: vertical on phones, horizontal from tablet up */}
            <span
              aria-hidden="true"
              className="bg-accent-300 absolute top-8 bottom-8 left-[3.5rem] w-px sm:top-[30%] sm:right-[16%] sm:bottom-auto sm:left-[16%] sm:h-px sm:w-auto"
            />
            {[1, 2, 3].map((n) => (
              <li
                key={n}
                className="relative flex items-center gap-6 sm:flex-col sm:gap-0 sm:text-center"
              >
                <ArchPortrait
                  label={img.guruPortrait}
                  note={pending}
                  className="bg-sand-50 w-[5.5rem] shrink-0 sm:w-40"
                />
                <div className="sm:mt-6">
                  <p className="font-serif text-xl">{a.lineageName}</p>
                  <p className="text-sand-600 text-sm italic">{a.lineageRole}</p>
                </div>
              </li>
            ))}
          </ol>
          <PlaceholderNotice className="mx-auto mt-10 max-w-xl text-center">
            {a.lineageNotice}
          </PlaceholderNotice>

          {/* Divine Life Society */}
          <Card className="mx-auto mt-14 flex max-w-3xl flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
            <span className="bg-secondary-50 text-secondary-800 inline-flex size-14 shrink-0 items-center justify-center rounded-full">
              <Icon name="users" className="size-7" />
            </span>
            <div>
              <h3 className="text-2xl">{a.affiliationTitle}</h3>
              <p className="text-sand-700 mt-1">{a.affiliationBody}</p>
            </div>
          </Card>
        </Container>
      </section>

      {/* ───────────── 4. About Swamiji ───────────── */}
      <section
        id="swamiji"
        className={cn('bg-secondary-950 relative overflow-hidden py-16 sm:py-24', sectionClass)}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(201_148_42/0.14),transparent_60%)]"
        />
        <Container className="relative">
          <div className="grid items-start gap-12 md:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div className="md:sticky md:top-40">
              <ArchPortrait
                label={img.swamijiPortrait}
                note={pending}
                photo={PHOTOS.sadguruPortrait}
                tone="dark"
                className="mx-auto w-56 sm:w-64 md:w-full md:max-w-80"
              />
              <div className="mt-8 text-center">
                <p className="text-sand-50 font-serif text-3xl">{a.swamijiNameLabel}</p>
                <p className="text-sand-400 mt-1 text-sm italic">{a.swamijiNameNote}</p>
              </div>
            </div>

            <div>
              <Eyebrow tone="dark">{a.swamijiEyebrow}</Eyebrow>
              <h2 className="text-sand-50 mt-2 text-[2rem] leading-tight sm:text-4xl lg:text-5xl">
                {a.swamijiBioTitle}
              </h2>
              <Ornament className="my-6 justify-start" />
              <div className="text-sand-200 space-y-4 text-lg">
                <p>{a.swamijiBio1}</p>
                <p>{a.swamijiBio2}</p>
              </div>
              <PlaceholderBadge className="mt-5">{m.prototype.placeholderLabel}</PlaceholderBadge>

              {/* Quotation with attribution */}
              <figure className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
                <Icon name="sparkle" className="text-accent-400 size-6" />
                <blockquote className="text-sand-50 mt-4 font-serif text-2xl leading-snug italic sm:text-3xl">
                  “{a.swamijiQuote}”
                </blockquote>
                <figcaption className="mt-5 flex flex-wrap items-baseline gap-x-2 text-sm">
                  <span className="text-accent-300 font-semibold">— {m.home.quoteAttribution}</span>
                  <span className="text-sand-400 italic">{m.home.quoteSource}</span>
                </figcaption>
              </figure>

              <div className="mt-8 grid grid-cols-3 gap-3">
                {[1, 2, 3].map((n) => (
                  <PlaceholderImage
                    key={n}
                    label={`${img.swamijiPhoto} ${n}`}
                    note={pending}
                    compact
                    className="aspect-square border-white/10"
                  />
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ───────────── Closing invitation ───────────── */}
      <section className="bg-sand-100 py-16 text-center sm:py-20">
        <Container className="max-w-2xl">
          <h2 className="text-[2rem] leading-tight sm:text-4xl">{a.closingTitle}</h2>
          <Ornament className="my-6" />
          <p className="text-sand-700 text-lg">{a.closingBody}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              to={path(VISIT_CTA_PATH)}
              className={buttonClasses('primary', 'lg', 'w-full sm:w-auto')}
            >
              {a.closingPrimary}
            </Link>
            <Link
              to={path('/teachings')}
              className={buttonClasses('outline', 'lg', 'w-full sm:w-auto')}
            >
              {a.closingSecondary}
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
