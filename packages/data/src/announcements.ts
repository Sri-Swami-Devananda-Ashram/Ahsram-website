import type { AnnouncementInput } from './repositories';

/** Checks the fields present in `input`; throws a user-facing message on the first problem. */
export function validateAnnouncement(input: Partial<AnnouncementInput>): void {
  if (input.title !== undefined && !input.title.en.trim()) {
    throw new Error('Please enter an English title.');
  }
  const { publishFrom, publishUntil } = input;
  if (publishFrom && publishUntil && Date.parse(publishUntil) <= Date.parse(publishFrom)) {
    throw new Error('"Publish until" must be after "Publish from".');
  }
}

export const NO_ROW_CHANGED =
  'Nothing was changed. The announcement may have been deleted, or you may not have permission to edit it.';
