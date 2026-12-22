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
export const VISIT_CTA_PATH = '/plan-visit';

/**
 * Page <title> and description for route `meta` exports.
 * (meta runs outside React, so it reads the default-locale messages directly.)
 */
export function pageMeta(title?: string, description?: string) {
  const m = getMessages(DEFAULT_LOCALE);
  const full = title ? `${title} | ${m.site.name}` : `${m.site.name} – ${m.site.affiliation}`;
  const desc = description ?? m.home.heroSubtitle;
  return [
    { title: full },
    { name: 'description', content: desc },
    { property: 'og:title', content: full },
    { property: 'og:description', content: desc },
  ];
}

/**
 * Official Ashram location, as supplied by the Ashram (Google Maps listing
 * "Devanand Ashram"). Used by the Contact page location section and the footer.
 * The embed uses Google's public embed URL, so no API key is needed.
 */
export const ASHRAM_LOCATION = {
  mapsName: 'Devanand Ashram',
  addressLines: ['WX4X+FXX, Kothapeta, Kottapenta', 'Andhra Pradesh 531075', 'India'],
  lat: 17.9062262,
  lng: 83.0000895,
  directionsUrl:
    'https://www.google.com/maps/dir//Devanand+Ashram,+WX4X%2BFXX,+Kothapeta,+Kottapenta,+Andhra+Pradesh+531075/@18.1126593,83.3896213,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3a397de441bfe1cd:0xe279d605a1c5195!2m2!1d83.0000895!2d17.9062262',
  embedUrl: 'https://maps.google.com/maps?q=17.9062262,83.0000895&z=15&output=embed',
} as const;
