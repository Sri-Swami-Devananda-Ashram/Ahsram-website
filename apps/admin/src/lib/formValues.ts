import type { LocalizedText } from '@ashram/types';

/** Non-component helpers shared by the event and schedule forms and lists. */

export const inputClass =
  'mt-1.5 block w-full rounded-lg border border-sand-300 bg-white px-3.5 py-2.5 text-base text-sand-900 placeholder:text-sand-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-600/20 aria-invalid:border-secondary-700';
export const labelClass = 'text-sand-800 text-sm font-semibold';

export function formText(form: FormData, name: string): string {
  return String(form.get(name) ?? '').trim();
}

/** English is required; empty translations are left out so the site falls back to English. */
export function localized(en: string, hi: string, te: string): LocalizedText {
  const value: LocalizedText = { en };
  if (hi) value.hi = hi;
  if (te) value.te = te;
  return value;
}

/** Optional text: null when every language is empty. */
export function optionalLocalized(en: string, hi: string, te: string): LocalizedText | null {
  return en || hi || te ? localized(en, hi, te) : null;
}

export function errorMessage(e: unknown, fallback: string): string {
  return e instanceof Error ? e.message : fallback;
}
