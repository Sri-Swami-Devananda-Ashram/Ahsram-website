import { useI18n } from '@ashram/i18n';
import { cn } from '@ashram/ui';
import type { Photo as PhotoData } from '../content/photos';

/**
 * Responsive Ashram photograph that fills its frame (the frame sets the shape via
 * aspect-ratio classes). WebP in several widths with a JPEG fallback; the browser picks
 * the smallest file that is sharp enough for the screen.
 */
export function Photo({
  photo,
  sizes,
  className,
  position,
  priority = false,
}: {
  photo: PhotoData;
  /** Displayed width at each breakpoint, e.g. "(min-width: 1024px) 40vw, 100vw". */
  sizes: string;
  className?: string;
  /** Override the photo's default focal point (CSS object-position). */
  position?: string;
  /** Above-the-fold image: load immediately with high priority. */
  priority?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className={cn('bg-sand-100 relative overflow-hidden rounded-2xl', className)}>
      <picture>
        <source
          type="image/webp"
          srcSet={photo.webp.map((s) => `${s.url} ${s.width}w`).join(', ')}
          sizes={sizes}
        />
        <img
          src={photo.jpg.url}
          alt={t(photo.alt)}
          width={photo.jpg.width}
          height={Math.round(photo.jpg.width / photo.ratio)}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          className="absolute inset-0 size-full object-cover"
          style={{ objectPosition: position ?? photo.position }}
        />
      </picture>
    </div>
  );
}
