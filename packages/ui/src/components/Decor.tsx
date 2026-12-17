import type { ReactNode } from 'react';
import { cn } from '../cn';

/** Quiet decorative divider (lines with a small centred diamond). */
export function Ornament({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('flex items-center justify-center gap-3', className)}>
      <span className="to-accent-500/70 h-px w-12 bg-gradient-to-r from-transparent" />
      <span className="bg-accent-500 size-1.5 rotate-45" />
      <span className="to-accent-500/70 h-px w-12 bg-gradient-to-l from-transparent" />
    </div>
  );
}

/** Slim bar marking a build as a prototype version for reviewers. */
export function PrototypeBanner({
  children,
  label = 'Prototype notice',
}: {
  children: ReactNode;
  /** Accessible name of the banner region. */
  label?: string;
}) {
  return (
    <section
      aria-label={label}
      className="bg-secondary-950 text-sand-200 px-4 py-1.5 text-center text-xs tracking-wide"
    >
      {children}
    </section>
  );
}
