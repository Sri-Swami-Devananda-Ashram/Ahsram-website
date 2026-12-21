import { Icon, cn } from '@ashram/ui';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

/** Small uppercase label above a heading. */
export function Eyebrow({
  children,
  tone = 'light',
  className,
}: {
  children: ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <p
      className={cn(
        'text-xs font-semibold tracking-[0.25em] uppercase sm:text-sm',
        tone === 'dark' ? 'text-accent-300' : 'text-primary-700',
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Section heading block: eyebrow, title, optional description and action link. */
export function SectionIntro({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  tone = 'light',
  as: Heading = 'h2',
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  as?: 'h1' | 'h2';
}) {
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-4 sm:mb-12',
        align === 'center'
          ? 'items-center text-center'
          : 'sm:flex-row sm:items-end sm:justify-between',
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
        <Heading
          className={cn(
            'mt-2 text-[2rem] leading-tight sm:text-4xl lg:text-5xl',
            tone === 'dark' && 'text-sand-50',
          )}
        >
          {title}
        </Heading>
        {description && (
          <p
            className={cn(
              'mt-3 text-base sm:text-lg',
              tone === 'dark' ? 'text-sand-300' : 'text-sand-700',
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

/** Text link with an arrow, for "Read more"-style actions. */
export function TextLink({
  to,
  children,
  tone = 'light',
}: {
  to: string;
  children: ReactNode;
  tone?: 'light' | 'dark';
}) {
  return (
    <Link
      to={to}
      className={cn(
        // -my-2 py-2: 44px touch target without changing the surrounding spacing
        'group -my-2 inline-flex items-center gap-2 py-2 font-semibold whitespace-nowrap',
        tone === 'dark'
          ? 'text-accent-300 hover:text-accent-200'
          : 'text-primary-700 hover:text-primary-800',
      )}
    >
      {children}
      <Icon name="arrowRight" className="size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
