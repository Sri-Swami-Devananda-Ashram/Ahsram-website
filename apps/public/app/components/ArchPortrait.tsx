import { PlaceholderImage, cn } from '@ashram/ui';
import type { Photo as PhotoData } from '../content/photos';
import { Photo } from './Photo';

/**
 * Arch-framed portrait – a quiet nod to traditional Indian temple arches.
 * Shows the photograph when one is supplied, otherwise a clearly labelled placeholder.
 */
export function ArchPortrait({
  label,
  note,
  photo,
  sizes = '(min-width: 768px) 320px, 256px',
  tone = 'light',
  className,
}: {
  label: string;
  /** Read by screen readers, e.g. "Ashram-approved photograph to be added". */
  note?: string;
  /** Approved photograph; without it the placeholder is shown. */
  photo?: PhotoData;
  sizes?: string;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <div className={cn('relative aspect-[3/4]', className)}>
      {/* Outer outline arch, slightly offset */}
      <div
        aria-hidden="true"
        className={cn(
          'absolute -inset-2.5 rounded-t-full rounded-b-[1.4rem] border sm:-inset-3 sm:rounded-b-[1.6rem]',
          tone === 'dark' ? 'border-accent-400/40' : 'border-accent-300/80',
        )}
      />
      {photo ? (
        <Photo
          photo={photo}
          sizes={sizes}
          className="relative size-full rounded-t-full rounded-b-2xl"
        />
      ) : (
        <PlaceholderImage
          label={label}
          note={note}
          icon="users"
          compact
          className="relative size-full rounded-t-full rounded-b-2xl"
        />
      )}
    </div>
  );
}
