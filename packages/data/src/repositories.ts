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

export interface ContentRepository {
  listEvents(options?: ListOptions): Promise<AshramEvent[]>;
  getEventBySlug(slug: string): Promise<AshramEvent | null>;
  listSchedule(options?: ListOptions): Promise<ScheduleEntry[]>;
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
