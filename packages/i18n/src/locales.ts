import { DEFAULT_LOCALE, type Locale } from '@ashram/types';

export interface LocaleConfig {
  code: Locale;
  /** Name shown in the language switcher, written in that language. */
  nativeName: string;
  /** Value for <html lang="…">. */
  htmlLang: string;
  /** Whether the locale is live on the site. */
  enabled: boolean;
}

export const LOCALE_CONFIG: Record<Locale, LocaleConfig> = {
  en: { code: 'en', nativeName: 'English', htmlLang: 'en-IN', enabled: true },
  hi: { code: 'hi', nativeName: 'हिन्दी', htmlLang: 'hi-IN', enabled: false },
  te: { code: 'te', nativeName: 'తెలుగు', htmlLang: 'te-IN', enabled: false },
};

export const enabledLocales = (): LocaleConfig[] =>
  Object.values(LOCALE_CONFIG).filter((l) => l.enabled);

/**
 * URL strategy: the default locale lives at the root ("/about"),
 * other locales get a prefix ("/hi/about", "/te/about").
 * All internal links should go through this helper.
 */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`;
}
