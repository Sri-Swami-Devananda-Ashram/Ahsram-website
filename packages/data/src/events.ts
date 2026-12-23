import type { LocalizedText } from '@ashram/types';
import type { EventInput } from './repositories';

/** Same rule as the check on public.events.slug: lowercase words joined by single hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const SLUG_MAX_LENGTH = 100;

export const SLUG_TAKEN =
  'This web address is already used by another event. Please choose a different one.';

export const NO_EVENT_CHANGED =
  'Nothing was changed. The event may have been deleted, or you may not have permission to edit it.';

/** Translations need English text to fall back to. */
function checkOptionalText(value: LocalizedText | null | undefined, field: string) {
  if (value && !value.en.trim() && (value.hi?.trim() || value.te?.trim())) {
    throw new Error(`Please add the English ${field}, or clear the translations.`);
  }
}

/** Checks the fields present in `input`; throws a user-facing message on the first problem. */
export function validateEvent(input: Partial<EventInput>): void {
  if (input.title !== undefined && !input.title.en.trim()) {
    throw new Error('Please enter an English title.');
  }
  if (input.summary !== undefined && !input.summary.en.trim()) {
    throw new Error('Please enter an English summary.');
  }
  if (
    input.slug !== undefined &&
    (input.slug.length > SLUG_MAX_LENGTH || !SLUG_PATTERN.test(input.slug))
  ) {
    throw new Error(
      'The web address may only use lowercase letters, numbers and single hyphens (for example "guru-purnima-2027").',
    );
  }
  checkOptionalText(input.description, 'description');
  checkOptionalText(input.location, 'location');

  const { startsAt, endsAt } = input;
  if (startsAt !== undefined && Number.isNaN(Date.parse(startsAt))) {
    throw new Error('Please enter a valid start date and time.');
  }
  if (endsAt && Number.isNaN(Date.parse(endsAt))) {
    throw new Error('Please enter a valid end date and time.');
  }
  if (startsAt && endsAt && Date.parse(endsAt) <= Date.parse(startsAt)) {
    throw new Error('The end must be after the start.');
  }

  if (input.imageUrl && !isHttpsUrl(input.imageUrl)) {
    throw new Error('The image link must be a full address starting with https://');
  }
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}
