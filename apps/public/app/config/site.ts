import { getMessages, type Messages } from '@ashram/i18n';
import { DEFAULT_LOCALE } from '@ashram/types';

/** Prototype identification shown in the banner. Bump on every review round. */
export const PROTOTYPE = {
  enabled: true,
  name: 'Public Website',
  version: 1,
} as const;

export type NavKey = Exclude<keyof Messages['nav'], 'openMenu' | 'closeMenu' | 'skipToContent'>;

export interface NavItem {
  key: NavKey;
  to: string;
}

/** Main navigation. Order here = order in header and footer. */
export const NAV_ITEMS: NavItem[] = [
  { key: 'home', to: '/' },
  { key: 'about', to: '/about' },
  { key: 'schedule', to: '/schedule' },
  { key: 'events', to: '/events' },
  { key: 'teachings', to: '/teachings' },
  { key: 'gallery', to: '/gallery' },
  { key: 'contact', to: '/contact' },
];

/** Shown as a highlighted button rather than a plain link. */
export const DONATE_ITEM: NavItem = { key: 'donate', to: '/donate' };

/**
 * Page <title> and description for route `meta` exports.
 * (meta runs outside React, so it reads the default-locale messages directly.)
 */
export function pageMeta(title?: string, description?: string) {
  const m = getMessages(DEFAULT_LOCALE);
  const full = title ? `${title} | ${m.site.name}` : `${m.site.name} – ${m.site.affiliation}`;
  return [
    { title: full },
    { name: 'description', content: description ?? m.home.heroSubtitle },
    { property: 'og:title', content: full },
  ];
}
