import type { ScheduleEntryInput } from './repositories';

/** "HH:mm", 24-hour. */
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const NO_SCHEDULE_CHANGED =
  'Nothing was changed. The programme may have been deleted, or you may not have permission to edit it.';

/** Checks the fields present in `input`; throws a user-facing message on the first problem. */
export function validateScheduleEntry(input: Partial<ScheduleEntryInput>): void {
  if (input.title !== undefined && !input.title.en.trim()) {
    throw new Error('Please enter an English title.');
  }
  if (
    input.description &&
    !input.description.en.trim() &&
    (input.description.hi?.trim() || input.description.te?.trim())
  ) {
    throw new Error('Please add the English description, or clear the translations.');
  }

  const { startTime, endTime } = input;
  if (startTime !== undefined && !TIME_PATTERN.test(startTime)) {
    throw new Error('Please enter a valid start time.');
  }
  if (endTime && !TIME_PATTERN.test(endTime)) {
    throw new Error('Please enter a valid end time.');
  }
  // Zero-padded "HH:mm" strings compare correctly as text.
  if (startTime && endTime && endTime <= startTime) {
    throw new Error('The end time must be after the start time.');
  }

  if (
    input.daysOfWeek !== undefined &&
    (new Set(input.daysOfWeek).size !== input.daysOfWeek.length ||
      input.daysOfWeek.some((d) => !Number.isInteger(d) || d < 0 || d > 6))
  ) {
    throw new Error('Please choose valid days of the week.');
  }
  if (
    input.sortOrder !== undefined &&
    (!Number.isInteger(input.sortOrder) || Math.abs(input.sortOrder) > 1_000_000)
  ) {
    throw new Error('The order must be a whole number.');
  }
}
