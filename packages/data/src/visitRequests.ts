import type { VisitPurpose, VisitStatus } from '@ashram/types';

/** Same values and order as the CHECK constraint on public.visit_requests.status. */
export const VISIT_STATUSES: readonly VisitStatus[] = ['new', 'confirmed', 'declined', 'done'];

/** Same values and order as the CHECK constraint on public.visit_requests.purpose. */
export const VISIT_PURPOSES: readonly VisitPurpose[] = [
  'darshan',
  'satsang',
  'event',
  'stay',
  'other',
];

export function isVisitStatus(value: unknown): value is VisitStatus {
  return typeof value === 'string' && (VISIT_STATUSES as readonly string[]).includes(value);
}

/** Throws a user-facing message unless `status` is one the database accepts. */
export function validateVisitStatus(status: unknown): asserts status is VisitStatus {
  if (!isVisitStatus(status)) throw new Error('Please choose a valid status.');
}

export const NO_VISIT_REQUEST_CHANGED =
  'Nothing was changed. The request may have been deleted, or you may not have permission to change it.';
