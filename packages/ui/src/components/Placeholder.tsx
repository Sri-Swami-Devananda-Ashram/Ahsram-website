import type { ReactNode } from 'react';
import { cn } from '../cn';

/**
 * Components that make placeholder content obvious to reviewers, so nothing in
 * a prototype is mistaken for official Ashram information.
 */

export function PlaceholderBadge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'border-accent-500 bg-accent-50 text-accent-800 inline-flex items-center gap-1.5 rounded-full border border-dashed px-3 py-0.5 text-xs font-semibold tracking-wide uppercase',
        className,
      )}
    >
      <span aria-hidden="true" className="bg-accent-500 size-1.5 rounded-full" />
      {children}
    </span>
  );
}

export function PlaceholderNotice({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      role="note"
      className={cn(
        'border-accent-400 bg-accent-50/70 text-accent-900 rounded-xl border border-dashed px-4 py-3 text-sm',
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Stand-in for a photograph the Ashram will supply. */
export function PlaceholderImage({ label, className }: { label: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'border-sand-200 from-sand-100 via-primary-50 to-accent-100 relative flex items-center justify-center overflow-hidden rounded-2xl border bg-gradient-to-br',
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="text-sand-400 size-10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      >
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="9" cy="10" r="2" />
        <path d="m21 16-5-5-9 9" />
      </svg>
      <span className="text-sand-700 absolute bottom-3 left-3 rounded-full bg-white/80 px-3 py-1 text-xs font-medium">
        {label}
      </span>
    </div>
  );
}

/** Neutral logo stand-in until the official logo is provided. */
export function LogoPlaceholder({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      title="Logo placeholder"
      className={cn(
        'border-primary-600/60 text-primary-700 inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-dashed text-[0.55rem] font-bold tracking-widest uppercase',
        className,
      )}
    >
      Logo
    </span>
  );
}
