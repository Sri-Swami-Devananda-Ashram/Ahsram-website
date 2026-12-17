import { getMessages, type Messages } from '@ashram/i18n';
import { DEFAULT_LOCALE } from '@ashram/types';

/** Prototype identification shown in the banner. Bump on every review round. */
export const PROTOTYPE = {
  enabled: true,
  name: 'Public Website',
  version: 1,
} as const;

export type NavKey = Exclude<
  keyof Messages['nav'],
  'visitCta' | 'openMenu' | 'closeMenu' | 'skipToContent'
>;

export interface NavItem {
  key: NavKey;
  to: string;
}

/** Main navigation (Version 1: six pages). Order here = order in header and footer. */
export const NAV_ITEMS: NavItem[] = [
  { key: 'home', to: '/' },
  { key: 'about', to: '/about' },
  { key: 'teachings', to: '/teachings' },
  { key: 'events', to: '/events' },
  { key: 'gallery', to: '/gallery' },
  { key: 'contact', to: '/contact' },
];

/** Highlighted call-to-action button in the header. */
export const VISIT_CTA_PATH = '/contact';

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
