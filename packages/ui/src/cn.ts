import { twMerge } from 'tailwind-merge';

/**
 * Join class names, skipping falsy values. Conflicting Tailwind classes are
 * resolved so the last one wins – e.g. cn('p-6', 'p-0') → 'p-0' – which lets
 * callers override a component's default styling via `className`.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes.filter(Boolean).join(' '));
}
