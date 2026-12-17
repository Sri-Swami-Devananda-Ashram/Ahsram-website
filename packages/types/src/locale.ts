/**
 * Locales the platform is designed for.
 * Version 1 ships English only; Hindi and Telugu are planned.
 * Adding a locale = add it here + add a message file in @ashram/i18n.
 */
export const LOCALES = ['en', 'hi', 'te'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/**
 * Text stored in the database in several languages.
 * English is required; other languages are optional and fall back to English.
 * This maps cleanly to a Supabase JSONB column, e.g. `title jsonb`.
 */
export type LocalizedText = { en: string } & Partial<Record<Exclude<Locale, 'en'>, string>>;
