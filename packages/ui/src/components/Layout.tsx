import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../cn';

/** Centered, responsive page-width wrapper. */
export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mx-auto w-full max-w-6xl px-5 sm:px-8', className)} {...props} />;
}

export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Visual tone of the section background. */
  tone?: 'default' | 'muted' | 'deep';
  align?: 'left' | 'center';
}

const tones = {
  default: '',
  muted: 'bg-sand-100',
  deep: 'bg-secondary-950 text-sand-100 [&_h2]:text-sand-50',
};

/** A vertically spaced page section with an optional heading block. */
export function Section({
  eyebrow,
  title,
  description,
  tone = 'default',
  align = 'center',
  className,
  children,
  ...props
}: SectionProps) {
  const hasHeader = eyebrow || title || description;
  return (
    <section className={cn('py-16 sm:py-24', tones[tone], className)} {...props}>
      <Container>
        {hasHeader && (
          <header
            className={cn('mb-10 max-w-2xl sm:mb-14', align === 'center' && 'mx-auto text-center')}
          >
            {eyebrow && (
              <p className="text-primary-700 mb-3 text-sm font-semibold tracking-[0.2em] uppercase">
                {eyebrow}
              </p>
            )}
            {title && <h2 className="text-3xl sm:text-4xl lg:text-5xl">{title}</h2>}
            {description && (
              <p
                className={cn('mt-4 text-lg', tone === 'deep' ? 'text-sand-200' : 'text-sand-700')}
              >
                {description}
              </p>
            )}
          </header>
        )}
        {children}
      </Container>
    </section>
  );
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'border-sand-200 rounded-2xl border bg-white/70 p-6 shadow-[0_1px_2px_rgb(46_39_32/0.04),0_8px_24px_-12px_rgb(46_39_32/0.12)] sm:p-8',
        className,
      )}
      {...props}
    />
  );
}
