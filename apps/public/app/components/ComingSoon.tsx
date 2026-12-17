import { useI18n } from '@ashram/i18n';
import { Container, Ornament, PlaceholderNotice, buttonClasses } from '@ashram/ui';
import { Link } from 'react-router';

/**
 * Temporary body for sections planned in later prototype versions.
 * Each route file keeps its own URL and <title>, so replacing this with the
 * real page later is a change to one file only.
 */
export function ComingSoon({ title }: { title: string }) {
  const { m, path } = useI18n();
  return (
    <section className="py-20 sm:py-28">
      <Container className="max-w-2xl text-center">
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        <Ornament className="my-8" />
        <p className="text-sand-700 text-xl">{m.comingSoon.title}</p>
        <p className="text-sand-600 mt-3">{m.comingSoon.body}</p>
        <PlaceholderNotice className="mt-8 text-left">
          {m.prototype.placeholderContent}
        </PlaceholderNotice>
        <Link to={path('/')} className={buttonClasses('outline', 'md', 'mt-10')}>
          {m.comingSoon.backHome}
        </Link>
      </Container>
    </section>
  );
}
