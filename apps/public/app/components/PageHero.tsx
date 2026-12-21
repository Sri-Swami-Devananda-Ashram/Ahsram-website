import { useI18n } from '@ashram/i18n';
import { Container, Icon, Ornament } from '@ashram/ui';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

/**
 * Header block for inner pages: breadcrumb, title, ornament and introduction.
 * Shares the homepage hero's soft saffron/gold background for consistency.
 */
export function PageHero({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  const { m, path } = useI18n();
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,var(--color-primary-100),transparent_60%),radial-gradient(ellipse_at_bottom_right,var(--color-accent-100),transparent_55%)]"
      />
      <Container className="pt-8 pb-12 text-center sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20">
        <nav aria-label={m.nav.breadcrumb}>
          <ol className="text-sand-600 flex items-center justify-center gap-2 text-sm">
            <li>
              <Link to={path('/')} className="hover:text-primary-700 -my-3 inline-flex py-3">
                {m.nav.home}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="arrowRight" className="size-3.5" />
            </li>
            <li aria-current="page" className="text-sand-800 font-medium">
              {title}
            </li>
          </ol>
        </nav>
        <h1 className="mx-auto mt-5 max-w-3xl text-[2.5rem] leading-[1.08] sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        <Ornament className="my-6 sm:my-8" />
        {intro && <div className="text-sand-700 mx-auto max-w-2xl text-lg">{intro}</div>}
        {children}
      </Container>
    </section>
  );
}
