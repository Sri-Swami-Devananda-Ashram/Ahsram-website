import { useI18n } from '@ashram/i18n';
import { cn } from '@ashram/ui';
import { ASHRAM_LOCATION } from '../config/site';

/**
 * Embedded Google map of the Ashram (public embed URL, no API key needed).
 * Loads only when scrolled near. Size it with `className` (e.g. an aspect ratio).
 */
export function AshramMap({ className }: { className?: string }) {
  const { m } = useI18n();
  return (
    <iframe
      src={ASHRAM_LOCATION.embedUrl}
      title={m.location.mapTitle}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
      className={cn('block h-auto w-full border-0', className)}
    />
  );
}
