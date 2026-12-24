import type { ISODateTime } from './content';

/** Calendar date with no time or time zone, "YYYY-MM-DD" (a Postgres `date`). */
export type ISODate = string;

/** Matches the CHECK constraint on public.visit_requests.status. */
export type VisitStatus = 'new' | 'confirmed' | 'declined' | 'done';

/** Matches the CHECK constraint on public.visit_requests.purpose. */
export type VisitPurpose = 'darshan' | 'satsang' | 'event' | 'stay' | 'other';

/**
 * A request from the public "Plan a Visit" form (public.visit_requests).
 * Staff may change only `status`; the table has no updated_at column.
 */
export interface VisitRequest {
  id: string;
  createdAt: ISODateTime;
  name: string;
  phone: string;
  email?: string;
  /** The day of the visit. Not a moment in time, so never convert it between time zones. */
  visitDate: ISODate;
  visitors: number;
  purpose: VisitPurpose;
  message?: string;
  status: VisitStatus;
}
