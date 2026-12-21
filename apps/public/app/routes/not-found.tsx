import { getMessages, useI18n } from '@ashram/i18n';
import { DEFAULT_LOCALE } from '@ashram/types';
import { Container, Ornament, buttonClasses } from '@ashram/ui';
import { Link } from 'react-router';
import { pageMeta } from '../config/site';

export const meta = () => {
  const m = getMessages(DEFAULT_LOCALE);
  return pageMeta(m.notFound.title, m.seo.notFound);
};

export default function NotFound() {
  const { m, path } = useI18n();
  return (
    <section className="py-24 sm:py-32">
      <Container className="max-w-xl text-center">
        <p className="text-accent-600 font-serif text-7xl">404</p>
        <h1 className="mt-4 text-4xl">{m.notFound.title}</h1>
        <Ornament className="my-6" />
        <p className="text-sand-700">{m.notFound.body}</p>
        <Link to={path('/')} className={buttonClasses('outline', 'md', 'mt-10')}>
          {m.notFound.backHome}
        </Link>
      </Container>
    </section>
  );
}
