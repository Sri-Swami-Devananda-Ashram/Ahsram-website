import { useI18n } from '@ashram/i18n';
import { Container, Icon, Ornament, buttonClasses } from '@ashram/ui';
import { ASHRAM_LOCATION } from '../config/site';
import { AshramMap } from './AshramMap';

/**
 * Ashram location: official address, a "Get Directions" link and an embedded
 * Google map (public embed URL, no API key). Stacks on phones; address beside
 * the map from large screens up.
 */
export function LocationSection() {
  const { m } = useI18n();
  const l = m.location;

  return (
    <section
      id="location"
      aria-labelledby="location-title"
      className="bg-sand-100 scroll-mt-20 py-16 sm:py-24 md:scroll-mt-24"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-accent-700 text-xs font-semibold tracking-[0.25em] uppercase">
            {l.eyebrow}
          </p>
          <h2 id="location-title" className="mt-3 text-3xl sm:text-4xl">
            {l.title}
          </h2>
          <Ornament className="mt-6" />
        </div>

        <div className="mt-10 grid gap-6 sm:mt-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
          {/* Address card */}
          <div className="border-sand-200 flex flex-col rounded-[1.75rem] border bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start gap-4">
              <span className="bg-primary-50 text-primary-700 inline-flex size-11 shrink-0 items-center justify-center rounded-full">
                <Icon name="mapPin" className="size-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-serif text-2xl">{l.addressHeading}</h3>
                <address className="text-sand-800 mt-3 text-base leading-relaxed not-italic sm:text-lg">
                  <span className="text-secondary-900 block font-semibold">{m.site.name}</span>
                  {ASHRAM_LOCATION.addressLines.map((line) => (
                    <span key={line} className="block break-words">
                      {line}
                    </span>
                  ))}
                </address>
                <p className="text-sand-600 mt-4 text-sm">
                  {l.mapsListing} “{ASHRAM_LOCATION.mapsName}”
                </p>
              </div>
            </div>

            <a
              href={ASHRAM_LOCATION.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('primary', 'lg', 'mt-8 w-full lg:mt-auto')}
            >
              <Icon name="mapPin" className="size-5" />
              {l.directionsCta}
              <span className="sr-only"> {l.newTab}</span>
            </a>
          </div>

          {/* Embedded map */}
          <div className="border-sand-200 overflow-hidden rounded-[1.75rem] border bg-white shadow-sm">
            <AshramMap className="aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[26rem]" />
          </div>
        </div>
      </Container>
    </section>
  );
}
