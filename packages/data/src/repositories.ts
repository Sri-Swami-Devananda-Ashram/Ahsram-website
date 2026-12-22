import type {
  AdminUser,
  Announcement,
  AshramEvent,
  Donation,
  Enquiry,
  GalleryAlbum,
  GalleryPhoto,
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

export interface ContentRepository {
  listEvents(options?: ListOptions): Promise<AshramEvent[]>;
  getEventBySlug(slug: string): Promise<AshramEvent | null>;
  listSchedule(options?: ListOptions): Promise<ScheduleEntry[]>;
  listAnnouncements(options?: ListOptions): Promise<Announcement[]>;
  /** Public pages and their content status (placeholder → published). */
  listSitePages(): Promise<SitePage[]>;
}

export interface GalleryRepository {
  listAlbums(options?: ListOptions): Promise<GalleryAlbum[]>;
  listPhotos(albumId: string): Promise<GalleryPhoto[]>;
}

export interface EnquiryRepository {
  list(): Promise<Enquiry[]>;
  submit(input: Pick<Enquiry, 'name' | 'email' | 'phone' | 'subject' | 'message'>): Promise<void>;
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
