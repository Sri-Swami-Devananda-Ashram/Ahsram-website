import { useI18n } from '@ashram/i18n';
import {
  Card,
  Container,
  Icon,
  Ornament,
  PlaceholderBadge,
  buttonClasses,
  type IconName,
} from '@ashram/ui';
import { Link } from 'react-router';
import { ArchPortrait } from '../components/ArchPortrait';
import { AshramMap } from '../components/AshramMap';
import { Photo } from '../components/Photo';
import { Eyebrow, SectionIntro, TextLink } from '../components/SectionIntro';
import { ASHRAM_LOCATION, VISIT_CTA_PATH, pageMeta } from '../config/site';
import { PHOTOS } from '../content/photos';

export const meta = () => pageMeta();

/**
 * Homepage – section order agreed with the Ashram (Version 1):
 * Hero/Welcome → About the Ashram → Teachings & Spiritual Activities →
 * Events & Upcoming Programs → Introduction to Swamiji → Gallery →
 * Contact & Location → Footer.
 */
export default function Home() {
  const { m, path } = useI18n();
  const h = m.home;
  const placeholder = <PlaceholderBadge>{m.prototype.placeholderLabel}</PlaceholderBadge>;
  const img = m.prototype.images;
  const pending = m.prototype.imagePending;

  const activityIcons: IconName[] = ['book', 'sparkle', 'users'];
  /** Small gallery tiles are square: each focal point keeps the main subject in view. */
  const galleryTiles = [
    { photo: PHOTOS.entrance, position: '62% 50%' },
    { photo: PHOTOS.shrineDecorated, position: '50% 30%' },
    { photo: PHOTOS.bookPresentation, position: '42% 50%' },
    { photo: PHOTOS.swamiPortrait, position: '50% 50%' },
  ];

  return (
    <>
      {/* ───────────── 1. Hero / Welcome ───────────── */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,var(--color-primary-100),transparent_60%),radial-gradient(ellipse_at_bottom_right,var(--color-accent-100),transparent_55%)]"
        />
        <Container className="grid items-center gap-10 pt-10 pb-14 sm:pt-16 sm:pb-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
          <div>
            <Eyebrow className="tracking-[0.3em]">{h.heroEyebrow}</Eyebrow>
            <h1 className="mt-3 text-[2.75rem] leading-[1.05] sm:text-6xl lg:text-7xl">
              {m.site.name}
            </h1>
            <p className="text-sand-700 mt-2 font-serif text-xl italic sm:text-2xl">
              {m.site.affiliation}
            </p>
            <Ornament className="my-6 justify-start sm:my-8" />
            <p className="text-sand-700 max-w-xl text-lg">{h.heroSubtitle}</p>
            <div className="mt-3">{placeholder}</div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Link
                to={path(VISIT_CTA_PATH)}
                className={buttonClasses('primary', 'lg', 'w-full sm:w-auto')}
              >
                {h.heroPrimaryCta}
              </Link>
              <Link
                to={path('/events')}
                className={buttonClasses('outline', 'lg', 'w-full sm:w-auto')}
              >
                {h.heroSecondaryCta}
              </Link>
            </div>
          </div>

          <div className="relative">
            {/* Offset frame for a calm, layered look */}
            <div
              aria-hidden="true"
              className="border-accent-300/70 absolute inset-0 translate-x-2 translate-y-2 rounded-[2rem] border sm:translate-x-4 sm:translate-y-4"
            />
            <Photo
              photo={PHOTOS.shrineMurti}
              priority
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 45vw, 100vw"
              className="relative aspect-[4/3] w-full rounded-[2rem] lg:aspect-[4/5]"
            />
          </div>
        </Container>
      </section>

      {/* Announcement strip (managed from the admin dashboard) */}
      <section aria-label={h.announcementLabel} className="border-sand-200 border-y bg-white/60">
        <Container className="flex items-start gap-4 py-5 sm:items-center">
          <span className="bg-primary-50 text-primary-700 inline-flex size-10 shrink-0 items-center justify-center rounded-full">
            <Icon name="megaphone" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
            <p className="text-primary-800 text-sm font-semibold tracking-wide uppercase">
              {h.announcementLabel}
            </p>
            <p className="text-sand-700 flex-1">{h.announcementText}</p>
          </div>
          <div className="hidden sm:block">{placeholder}</div>
        </Container>
      </section>

      {/* ───────────── 2. About the Ashram ───────────── */}
      <section className="py-16 sm:py-24">
        <Container className="grid items-center gap-10 md:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div
              aria-hidden="true"
              className="bg-accent-100/60 absolute -inset-2 -z-10 -rotate-1 rounded-[2rem] sm:-inset-3 lg:-inset-4 lg:-rotate-2"
            />
            <Photo
              photo={PHOTOS.entrance}
              sizes="(min-width: 1280px) 560px, (min-width: 768px) 45vw, 100vw"
              className="aspect-[4/3] w-full rounded-[1.75rem]"
            />
          </div>
          <div>
            <Eyebrow>{h.aboutEyebrow}</Eyebrow>
            <h2 className="mt-2 text-[2rem] leading-tight sm:text-4xl lg:text-5xl">
              {h.aboutTitle}
            </h2>
            <Ornament className="my-6 justify-start" />
            <p className="text-sand-700 text-lg">{h.aboutBody}</p>
            <div className="mt-4">{placeholder}</div>
            <div className="mt-8">
              <TextLink to={path('/about')}>{h.aboutCta}</TextLink>
            </div>
          </div>
        </Container>
      </section>

      {/* ───────────── 3. Teachings & Spiritual Activities ───────────── */}
      <section className="bg-sand-100 py-16 sm:py-24">
        <Container>
          <SectionIntro
            align="center"
            eyebrow={h.teachingsEyebrow}
            title={h.teachingsTitle}
            description={h.teachingsDescription}
          />
          <ul className="grid gap-4 sm:grid-cols-3 sm:gap-6">
            {activityIcons.map((icon) => (
              <li key={icon}>
                <Card className="flex h-full gap-4 p-5 sm:flex-col sm:gap-0 sm:p-8 sm:text-center">
                  <span className="bg-primary-50 text-primary-700 ring-primary-100 inline-flex size-12 shrink-0 items-center justify-center rounded-full ring-4 sm:mx-auto sm:mb-6 sm:size-14 sm:ring-8">
                    <Icon name={icon} className="size-6" />
                  </span>
                  <div>
                    <h3 className="text-xl sm:text-2xl">{h.teachingsItemTitle}</h3>
                    <p className="text-sand-700 mt-1 text-[0.95rem] sm:mt-3">
                      {h.teachingsItemBody}
                    </p>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col items-center gap-4 sm:mt-10">
            {placeholder}
            <Link to={path('/teachings')} className={buttonClasses('secondary', 'md')}>
              {h.teachingsCta}
            </Link>
          </div>
        </Container>
      </section>

      {/* ───────────── 4. Events & Upcoming Programs ───────────── */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionIntro
            eyebrow={h.eventsEyebrow}
            title={h.eventsTitle}
            description={h.eventsDescription}
            action={<TextLink to={path('/events')}>{h.eventsCta}</TextLink>}
          />
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-8">
            <ul className="space-y-4">
              {[1, 2, 3].map((n) => (
                <li key={n}>
                  <Card className="flex items-center gap-4 p-4 sm:gap-6 sm:p-5">
                    <div className="border-accent-300 bg-accent-50 text-accent-800 flex size-16 shrink-0 flex-col items-center justify-center rounded-xl border sm:size-20">
                      <Icon name="calendar" className="size-5" />
                      <span className="mt-1 text-xs font-bold tracking-widest">{h.dateTbc}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xl sm:text-2xl">{h.eventItemTitle}</h3>
                      <p className="text-sand-700 mt-1 text-[0.95rem]">{h.eventItemBody}</p>
                    </div>
                    <Icon name="arrowRight" className="text-sand-400 hidden size-5 sm:block" />
                  </Card>
                </li>
              ))}
            </ul>

            <div className="bg-sand-100 border-sand-200 rounded-2xl border p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <Icon name="clock" className="text-primary-700 size-6" />
                <h3 className="text-2xl sm:text-3xl">{h.dailyTitle}</h3>
              </div>
              <p className="text-sand-700 mt-2 text-sm">{h.dailyBody}</p>
              <ol className="mt-6">
                {[1, 2, 3, 4].map((n) => (
                  <li
                    key={n}
                    className="border-sand-300 flex items-center gap-4 border-b border-dashed py-3.5 last:border-b-0"
                  >
                    <span className="text-accent-700 w-14 font-mono text-sm tabular-nums">
                      {h.timePlaceholder}
                    </span>
                    <span className="text-sand-900">{h.dailyItem}</span>
                  </li>
                ))}
              </ol>
              <PlaceholderBadge className="mt-5">{m.prototype.placeholderLabel}</PlaceholderBadge>
            </div>
          </div>
        </Container>
      </section>

      {/* ───────────── 5. Introduction to Swamiji ───────────── */}
      <section className="bg-secondary-950 relative overflow-hidden py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgb(201_148_42/0.14),transparent_60%)]"
        />
        <Container className="relative grid items-center gap-12 md:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <ArchPortrait
            label={img.swamijiPortrait}
            note={pending}
            photo={PHOTOS.sadguruPortrait}
            tone="dark"
            className="mx-auto w-56 sm:w-64 md:w-full md:max-w-80"
          />
          <div className="text-center md:text-left">
            <Eyebrow tone="dark">{h.swamijiEyebrow}</Eyebrow>
            <h2 className="text-sand-50 mt-2 text-[2rem] leading-tight sm:text-4xl lg:text-5xl">
              {h.swamijiTitle}
            </h2>
            <p className="text-sand-400 mt-2 text-sm italic">{h.swamijiNameNote}</p>
            <Ornament className="my-6 md:justify-start" />
            {/* Short biography, followed by a quotation with attribution */}
            <p className="text-sand-200 text-lg">{h.swamijiBody}</p>
            <figure className="border-accent-400/50 mt-8 border-l-2 pl-5 text-left">
              <blockquote className="text-sand-50 font-serif text-2xl leading-snug italic sm:text-3xl">
                “{h.swamijiQuote}”
              </blockquote>
              <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-2 text-sm">
                <span className="text-accent-300 font-semibold">— {h.quoteAttribution}</span>
                <span className="text-sand-400 italic">{h.quoteSource}</span>
              </figcaption>
            </figure>
            <div className="mt-8 flex flex-col items-center gap-5 sm:flex-row md:items-center">
              <Link
                to={path('/about#swamiji')}
                className={buttonClasses(
                  'outline',
                  'md',
                  'border-accent-300/60 text-sand-50 hover:border-accent-300 w-full hover:bg-white/5 sm:w-auto',
                )}
              >
                {h.swamijiCta}
              </Link>
              {placeholder}
            </div>
          </div>
        </Container>
      </section>

      {/* ───────────── 6. Gallery ───────────── */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionIntro
            eyebrow={h.galleryEyebrow}
            title={h.galleryTitle}
            description={h.galleryDescription}
            action={<TextLink to={path('/gallery')}>{h.galleryCta}</TextLink>}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <Photo
              photo={PHOTOS.utsavam}
              sizes="(min-width: 1280px) 600px, (min-width: 640px) 50vw, 100vw"
              className="col-span-2 row-span-2 aspect-[4/3] sm:aspect-auto"
            />
            {galleryTiles.map((tile) => (
              <Photo
                key={tile.photo.name}
                photo={tile.photo}
                position={tile.position}
                sizes="(min-width: 1280px) 290px, (min-width: 640px) 25vw, 50vw"
                className="aspect-square"
              />
            ))}
          </div>
        </Container>
      </section>

      {/* ───────────── 7. Contact & Location ───────────── */}
      <section className="pb-16 sm:pb-24">
        <Container>
          <Card className="grid gap-0 overflow-hidden p-0 sm:p-0 lg:grid-cols-2">
            <AshramMap className="aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-80" />
            <div className="p-6 sm:p-10">
              <Eyebrow>{h.visitEyebrow}</Eyebrow>
              <h2 className="mt-2 text-[2rem] leading-tight sm:text-4xl">{h.visitTitle}</h2>
              <p className="text-sand-700 mt-3">{h.visitBody}</p>
              <ul className="mt-6 space-y-3">
                {(['mapPin', 'clock', 'phone'] as const).map((icon) => (
                  <li key={icon} className="flex items-center gap-3">
                    <Icon name={icon} className="text-primary-700 size-5 shrink-0" />
                    <span
                      aria-hidden="true"
                      className="bg-sand-200 h-3 w-full max-w-56 rounded-full"
                    />
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to={path('/contact')}
                  className={buttonClasses('primary', 'md', 'w-full whitespace-nowrap sm:w-auto')}
                >
                  {h.visitCta}
                </Link>
                <a
                  href={ASHRAM_LOCATION.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses('outline', 'md', 'w-full whitespace-nowrap sm:w-auto')}
                >
                  <Icon name="mapPin" className="size-5" />
                  {m.location.directionsCta}
                  <span className="sr-only"> {m.location.newTab}</span>
                </a>
                <div>{placeholder}</div>
              </div>
            </div>
          </Card>
        </Container>
      </section>
    </>
  );
}
