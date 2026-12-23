import type {
  AdminUser,
  Announcement,
  AshramEvent,
  Donation,
  Enquiry,
  GalleryAlbum,
  GalleryPhoto,
  ISODateTime,
  LocalizedText,
  PublishStatus,
  ScheduleEntry,
  SitePage,
  TimeOfDay,
  VisitRequest,
  VisitStatus,
} from '@ashram/types';

/**
 * Data-access contracts. UI code depends ONLY on these interfaces.
 * Version 1 uses in-memory mock implementations; a Supabase implementation
 * will be added later without changing any page or component.
 */

export interface ListOptions {
  /** Public site passes true so drafts never leak. */
  publishedOnly?: boolean;
  limit?: number;
}

/** Editable fields of an announcement. `null` clears a publish date. */
export interface AnnouncementInput {
  title: LocalizedText;
  body: LocalizedText;
  publishFrom: ISODateTime | null;
  publishUntil: ISODateTime | null;
  status: PublishStatus;
}

/** Editable fields of an event. `null` clears an optional field. */
export interface EventInput {
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText | null;
  startsAt: ISODateTime;
  endsAt: ISODateTime | null;
  location: LocalizedText | null;
  imageUrl: string | null;
  status: PublishStatus;
}

/** Editable fields of a daily schedule entry. `null` clears an optional field. */
export interface ScheduleEntryInput {
  /** Empty = every day. 0 = Sunday. */
  daysOfWeek: number[];
  startTime: TimeOfDay;
  endTime: TimeOfDay | null;
  title: LocalizedText;
  description: LocalizedText | null;
  sortOrder: number;
  status: PublishStatus;
}

export interface ContentRepository {
  /** Soonest first. */
  listEvents(options?: ListOptions): Promise<AshramEvent[]>;
  getEventBySlug(slug: string): Promise<AshramEvent | null>;
  /** Throws SLUG_TAKEN when another event already uses the slug. */
  createEvent(input: EventInput): Promise<AshramEvent>;
  /** Throws when no row was changed (missing, or not allowed by RLS), or SLUG_TAKEN. */
  updateEvent(id: string, changes: Partial<EventInput>): Promise<AshramEvent>;
  /** Throws when no row was deleted (missing, or not allowed by RLS). */
  deleteEvent(id: string): Promise<void>;
  /** In display order (sort order, then start time). */
  listSchedule(options?: ListOptions): Promise<ScheduleEntry[]>;
  createScheduleEntry(input: ScheduleEntryInput): Promise<ScheduleEntry>;
  /** Throws when no row was changed (missing, or not allowed by RLS). */
  updateScheduleEntry(id: string, changes: Partial<ScheduleEntryInput>): Promise<ScheduleEntry>;
  /** Throws when no row was deleted (missing, or not allowed by RLS). */
  deleteScheduleEntry(id: string): Promise<void>;
  /** Newest first. */
  listAnnouncements(options?: ListOptions): Promise<Announcement[]>;
  createAnnouncement(input: AnnouncementInput): Promise<Announcement>;
  /** Throws when no row was changed (missing, or not allowed by RLS). */
  updateAnnouncement(id: string, changes: Partial<AnnouncementInput>): Promise<Announcement>;
  /** Throws when no row was deleted (missing, or not allowed by RLS). */
  deleteAnnouncement(id: string): Promise<void>;
  /** Public pages and their content status (placeholder → published). */
  listSitePages(): Promise<SitePage[]>;
}

export interface GalleryRepository {
  listAlbums(options?: ListOptions): Promise<GalleryAlbum[]>;
  listPhotos(albumId: string): Promise<GalleryPhoto[]>;
}

export type EnquiryInput = Pick<Enquiry, 'name' | 'email' | 'phone' | 'subject' | 'message'>;

export interface EnquiryRepository {
  /** Newest first. */
  list(): Promise<Enquiry[]>;
  /** Visitors may only insert, so this never reads the new row back. */
  submit(input: EnquiryInput): Promise<void>;
  /** Throws when no row was changed (missing, or not allowed by RLS). */
  setHandled(id: string, handled: boolean): Promise<void>;
  /** Throws when no row was deleted (missing, or not allowed by RLS). */
  delete(id: string): Promise<void>;
}

/**
 * Requests from the public "Plan a Visit" form. There is no submit here: the form
 * posts to its own serverless function (apps/public/api/plan-visit.js).
 */
export interface VisitRequestRepository {
  /** Soonest visit date first, then oldest request first. */
  list(): Promise<VisitRequest[]>;
  /** Changes only the status. Throws when no row was changed (missing, or not allowed by RLS). */
  setStatus(id: string, status: VisitStatus): Promise<void>;
  /** Throws when no row was deleted (missing, or not allowed by RLS: super admins only). */
  delete(id: string): Promise<void>;
}

export interface DonationRepository {
  list(): Promise<Donation[]>;
}

export interface AuthService {
  getCurrentUser(): Promise<AdminUser | null>;
  signIn(email: string, password: string): Promise<AdminUser>;
  signOut(): Promise<void>;
  /** Emails a reset link that returns to `redirectTo`. Never reveals whether the account exists. */
  requestPasswordReset(email: string, redirectTo: string): Promise<void>;
  /** Sets a new password for the signed-in user (including a reset-link session). */
  updatePassword(password: string): Promise<void>;
}
