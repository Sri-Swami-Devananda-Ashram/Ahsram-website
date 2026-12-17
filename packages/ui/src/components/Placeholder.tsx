import type { ReactNode } from 'react';
import { cn } from '../cn';
import { Icon, type IconName } from './Icon';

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

/**
 * Stand-in for a photograph the Ashram will supply.
 *
 * Always shows a visible caption saying which photograph belongs here, so
 * reviewers can see exactly where Ashram-approved images will be added.
 * Screen readers get the same information through the accessible name.
 */
export function PlaceholderImage({
  label,
  note,
  className,
  icon = 'image',
  compact = false,
}: {
  /** What will go here, e.g. "Portrait of Swamiji". */
  label: string;
  /** Second line, e.g. "Ashram-approved photograph to be added". */
  note?: string;
  className?: string;
  icon?: IconName;
  /** Small tiles: a short caption centred under the icon (the note is read by screen readers only). */
  compact?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={note ? `${label}. ${note}` : label}
      className={cn(
        'border-sand-200 from-sand-100 via-primary-50 to-accent-100 relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border bg-gradient-to-br',
        className,
      )}
    >
      <Icon
        name={icon}
        className={cn('text-sand-400', compact ? 'size-6 sm:size-8' : 'size-9 sm:size-10')}
      />
      {compact ? (
        <span
          aria-hidden="true"
          className="text-sand-700 mt-1.5 max-w-full px-2 text-center text-[0.6875rem] leading-tight font-semibold sm:mt-2 sm:text-xs"
        >
          {label}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-3 left-3 rounded-xl bg-white/90 px-3 py-1.5 sm:right-auto sm:max-w-[calc(100%-1.5rem)]"
        >
          <span className="text-sand-800 block text-xs font-semibold">{label}</span>
          {note && <span className="text-sand-700 block text-xs">{note}</span>}
        </span>
      )}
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
