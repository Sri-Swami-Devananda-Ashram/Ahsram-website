import type { LocalizedText } from './locale';

/**
 * Domain models shared by the public site and the admin dashboard.
 * Shapes are designed to map 1:1 to future Supabase tables
 * (snake_case columns are converted to camelCase in the data layer).
 */

/** ISO-8601 date-time string, e.g. "2027-01-14T06:00:00+05:30". */
export type ISODateTime = string;
/** Local time of day, "HH:mm" (24h). */
export type TimeOfDay = string;

export type PublishStatus = 'draft' | 'published' | 'archived';

interface BaseRecord {
  id: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export interface AshramEvent extends BaseRecord {
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  description?: LocalizedText;
  startsAt: ISODateTime;
  endsAt?: ISODateTime;
  location?: LocalizedText;
  imageUrl?: string;
  status: PublishStatus;
}

export interface ScheduleEntry extends BaseRecord {
  /** Days the entry applies to; empty = every day. 0 = Sunday. */
  daysOfWeek: number[];
  startTime: TimeOfDay;
  endTime?: TimeOfDay;
  title: LocalizedText;
  description?: LocalizedText;
  sortOrder: number;
  status: PublishStatus;
}

export interface Announcement extends BaseRecord {
  title: LocalizedText;
  body: LocalizedText;
  publishFrom?: ISODateTime;
  publishUntil?: ISODateTime;
  status: PublishStatus;
}

export interface Enquiry extends BaseRecord {
  name: string;
  email?: string;
  phone?: string;
  subject: string;
  message: string;
  handled: boolean;
}

export type AdminRole = 'super_admin' | 'editor' | 'accounts' | 'viewer';

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: AdminRole;
}
