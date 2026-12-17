import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { DEFAULT_LOCALE, type Locale, type LocalizedText } from '@ashram/types';
import { en, type Messages } from './messages/en';
import { localePath } from './locales';

/**
 * Message catalogues. Add `hi` and `te` here when translations exist;
 * until then every locale falls back to English.
 */
const catalogues: Partial<Record<Locale, Messages>> = { en };

export function getMessages(locale: Locale): Messages {
  return catalogues[locale] ?? en;
}

/** Pick the best available translation of database content, falling back to English. */
export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale] ?? text.en;
}

interface I18nValue {
  locale: Locale;
  /** UI strings for the active locale. */
  m: Messages;
  /** Translate a LocalizedText value from the database. */
  t: (text: LocalizedText) => string;
  /** Build a locale-aware internal link. */
  path: (to: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  locale = DEFAULT_LOCALE,
  children,
}: {
  locale?: Locale;
  children: ReactNode;
}) {
  const value = useMemo<I18nValue>(
    () => ({
      locale,
      m: getMessages(locale),
      t: (text) => localize(text, locale),
      path: (to) => localePath(locale, to),
    }),
    [locale],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
