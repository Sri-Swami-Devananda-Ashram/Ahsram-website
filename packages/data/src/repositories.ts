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

/** Editable fields of a gallery album. `null` clears an optional field. */
export interface GalleryAlbumInput {
  title: LocalizedText;
  description: LocalizedText | null;
  /** Public address of one of the album's photos. */
  coverImageUrl: string | null;
  status: PublishStatus;
}

/** Editable fields of a gallery photo. `null` clears the caption. */
export interface GalleryPhotoInput {
  caption: LocalizedText | null;
  publishApproved: boolean;
}

/** Image types the "gallery" storage bucket accepts. */
export type GalleryImageType = 'image/jpeg' | 'image/png' | 'image/webp';

/** A picture ready to upload: the resized copy made in the browser, never the original file. */
export interface GalleryImage {
  blob: Blob;
  type: GalleryImageType;
}

export interface PhotoDeleteResult {
  /** The photo was the album cover, and the cover has been cleared. */
  coverCleared: boolean;
  /** Set when the photo was deleted but a later step (clearing the cover) failed. */
  warning?: string;
}

export interface GalleryRepository {
  /** Newest first. `photoCount` counts the photos the reader may see (staff: all of them). */
  listAlbums(options?: ListOptions): Promise<GalleryAlbum[]>;
  createAlbum(input: GalleryAlbumInput): Promise<GalleryAlbum>;
  /** Throws when no row was changed (missing, or not allowed by RLS). */
  updateAlbum(id: string, changes: Partial<GalleryAlbumInput>): Promise<GalleryAlbum>;
  /** Throws ALBUM_HAS_PHOTOS while the album has photos, or when no row was deleted. */
  deleteAlbum(id: string): Promise<void>;
  /** In display order (sort order, then upload time). */
  listPhotos(albumId: string): Promise<GalleryPhoto[]>;
  /**
   * Saves the file as "<album id>/<random UUID>.<extension>", then adds the photo row
   * (not approved for publishing). If the row cannot be saved, the file is deleted again.
   */
  uploadPhoto(albumId: string, image: GalleryImage, sortOrder: number): Promise<GalleryPhoto>;
  /** Throws when no row was changed (missing, or not allowed by RLS). */
  updatePhoto(id: string, changes: Partial<GalleryPhotoInput>): Promise<GalleryPhoto>;
  /** Gives the listed photos sort orders 0, 1, 2… and returns the album's photos in the new order. */
  reorderPhotos(albumId: string, photoIds: string[]): Promise<GalleryPhoto[]>;
  /**
   * Deletes the file, then the row, then clears the album cover if it was this photo.
   * Throws a message naming the step that failed.
   */
  deletePhoto(id: string): Promise<PhotoDeleteResult>;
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
