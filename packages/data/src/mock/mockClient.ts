import type {
  AdminUser,
  Announcement,
  AshramEvent,
  Enquiry,
  GalleryAlbum,
  GalleryPhoto,
  ScheduleEntry,
  VisitRequest,
} from '@ashram/types';
import { NO_ROW_CHANGED, validateAnnouncement } from '../announcements';
import { NO_ENQUIRY_CHANGED, validateEnquiry } from '../enquiries';
import { NO_EVENT_CHANGED, SLUG_TAKEN, validateEvent } from '../events';
import {
  ALBUM_HAS_PHOTOS,
  NO_ALBUM_CHANGED,
  NO_PHOTO_CHANGED,
  PHOTOS_CHANGED,
  galleryStoragePath,
  validateAlbum,
  validateImage,
  validatePhoto,
} from '../gallery';
import type {
  AnnouncementInput,
  AuthService,
  ContentRepository,
  DonationRepository,
  EnquiryRepository,
  EventInput,
  GalleryAlbumInput,
  GalleryRepository,
  ListOptions,
  ScheduleEntryInput,
  VisitRequestRepository,
} from '../repositories';
import { NO_SCHEDULE_CHANGED, validateScheduleEntry } from '../schedule';
import { NO_VISIT_REQUEST_CHANGED, validateVisitStatus } from '../visitRequests';
import {
  sampleAlbums,
  sampleAnnouncements,
  sampleDonations,
  sampleEnquiries,
  sampleEvents,
  sampleSchedule,
  sampleSitePages,
  sampleVisitRequests,
} from './mockData';

function applyOptions<T extends { status: string }>(items: T[], options?: ListOptions): T[] {
  let result = options?.publishedOnly ? items.filter((i) => i.status === 'published') : items;
  if (options?.limit !== undefined) result = result.slice(0, options.limit);
  return result;
}

/** In-memory copy so edits last until the page is reloaded. */
let announcements: Announcement[] = [...sampleAnnouncements];

/** Mock rows keep `undefined` for an empty date, like rows read from Supabase. */
function applyAnnouncementInput(record: Announcement, changes: Partial<AnnouncementInput>) {
  const { publishFrom, publishUntil, ...rest } = changes;
  const next: Announcement = { ...record, ...rest, updatedAt: new Date().toISOString() };
  if (publishFrom !== undefined) next.publishFrom = publishFrom ?? undefined;
  if (publishUntil !== undefined) next.publishUntil = publishUntil ?? undefined;
  return next;
}

/** In-memory copies so edits last until the page is reloaded. */
let events: AshramEvent[] = [...sampleEvents];
let schedule: ScheduleEntry[] = [...sampleSchedule];

/** Mock rows keep `undefined` for an empty field, like rows read from Supabase. */
function applyEventInput(record: AshramEvent, changes: Partial<EventInput>): AshramEvent {
  const { description, endsAt, location, imageUrl, ...rest } = changes;
  const next: AshramEvent = { ...record, ...rest, updatedAt: new Date().toISOString() };
  if (description !== undefined) next.description = description ?? undefined;
  if (endsAt !== undefined) next.endsAt = endsAt ?? undefined;
  if (location !== undefined) next.location = location ?? undefined;
  if (imageUrl !== undefined) next.imageUrl = imageUrl ?? undefined;
  return next;
}

function applyScheduleInput(
  record: ScheduleEntry,
  changes: Partial<ScheduleEntryInput>,
): ScheduleEntry {
  const { endTime, description, ...rest } = changes;
  const next: ScheduleEntry = { ...record, ...rest, updatedAt: new Date().toISOString() };
  if (endTime !== undefined) next.endTime = endTime ?? undefined;
  if (description !== undefined) next.description = description ?? undefined;
  return next;
}

function sortedSchedule(): ScheduleEntry[] {
  return [...schedule].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.startTime.localeCompare(b.startTime),
  );
}

export const mockContent: ContentRepository = {
  listEvents: async (o) =>
    applyOptions(
      [...events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)),
      o,
    ),
  getEventBySlug: async (slug) => events.find((e) => e.slug === slug) ?? null,
  async createEvent(input) {
    validateEvent(input);
    if (events.some((e) => e.slug === input.slug)) throw new Error(SLUG_TAKEN);
    const now = new Date().toISOString();
    const base: AshramEvent = {
      id: crypto.randomUUID(),
      slug: input.slug,
      title: input.title,
      summary: input.summary,
      startsAt: input.startsAt,
      status: input.status,
      createdAt: now,
      updatedAt: now,
    };
    const created = applyEventInput(base, input);
    events = [...events, created];
    return created;
  },
  async updateEvent(id, changes) {
    validateEvent(changes);
    const existing = events.find((e) => e.id === id);
    if (!existing) throw new Error(NO_EVENT_CHANGED);
    if (changes.slug !== undefined && events.some((e) => e.id !== id && e.slug === changes.slug)) {
      throw new Error(SLUG_TAKEN);
    }
    const updated = applyEventInput(existing, changes);
    validateEvent({ ...updated, endsAt: updated.endsAt ?? null });
    events = events.map((e) => (e.id === id ? updated : e));
    return updated;
  },
  async deleteEvent(id) {
    if (!events.some((e) => e.id === id)) throw new Error(NO_EVENT_CHANGED);
    events = events.filter((e) => e.id !== id);
  },
  listSchedule: async (o) => applyOptions(sortedSchedule(), o),
  async createScheduleEntry(input) {
    validateScheduleEntry(input);
    const now = new Date().toISOString();
    const base: ScheduleEntry = {
      id: crypto.randomUUID(),
      daysOfWeek: input.daysOfWeek,
      startTime: input.startTime,
      title: input.title,
      sortOrder: input.sortOrder,
      status: input.status,
      createdAt: now,
      updatedAt: now,
    };
    const created = applyScheduleInput(base, input);
    schedule = [...schedule, created];
    return created;
  },
  async updateScheduleEntry(id, changes) {
    validateScheduleEntry(changes);
    const existing = schedule.find((s) => s.id === id);
    if (!existing) throw new Error(NO_SCHEDULE_CHANGED);
    const updated = applyScheduleInput(existing, changes);
    validateScheduleEntry({ ...updated, endTime: updated.endTime ?? null });
    schedule = schedule.map((s) => (s.id === id ? updated : s));
    return updated;
  },
  async deleteScheduleEntry(id) {
    if (!schedule.some((s) => s.id === id)) throw new Error(NO_SCHEDULE_CHANGED);
    schedule = schedule.filter((s) => s.id !== id);
  },
  listAnnouncements: async (o) =>
    applyOptions(
      [...announcements].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      o,
    ),
  async createAnnouncement(input) {
    validateAnnouncement(input);
    const now = new Date().toISOString();
    const base: Announcement = {
      id: crypto.randomUUID(),
      title: input.title,
      body: input.body,
      status: input.status,
      createdAt: now,
      updatedAt: now,
    };
    const created = applyAnnouncementInput(base, input);
    announcements = [created, ...announcements];
    return created;
  },
  async updateAnnouncement(id, changes) {
    validateAnnouncement(changes);
    const existing = announcements.find((a) => a.id === id);
    if (!existing) throw new Error(NO_ROW_CHANGED);
    const updated = applyAnnouncementInput(existing, changes);
    validateAnnouncement(updated);
    announcements = announcements.map((a) => (a.id === id ? updated : a));
    return updated;
  },
  async deleteAnnouncement(id) {
    if (!announcements.some((a) => a.id === id)) throw new Error(NO_ROW_CHANGED);
    announcements = announcements.filter((a) => a.id !== id);
  },
  listSitePages: async () => sampleSitePages,
};

/** In-memory copies so changes last until the page is reloaded. Files are kept as blob: URLs. */
let albums: GalleryAlbum[] = [...sampleAlbums];
let photos: GalleryPhoto[] = [];

function sortedPhotos(albumId: string): GalleryPhoto[] {
  return photos
    .filter((p) => p.albumId === albumId)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt));
}

/** The photo count is worked out, never stored (as in the database). */
function withCount(album: GalleryAlbum): GalleryAlbum {
  return { ...album, photoCount: photos.filter((p) => p.albumId === album.id).length };
}

/** Mock rows keep `undefined` for an empty field, like rows read from Supabase. */
function applyAlbumInput(record: GalleryAlbum, changes: Partial<GalleryAlbumInput>) {
  const { description, coverImageUrl, ...rest } = changes;
  const next: GalleryAlbum = { ...record, ...rest, updatedAt: new Date().toISOString() };
  if (description !== undefined) next.description = description ?? undefined;
  if (coverImageUrl !== undefined) next.coverImageUrl = coverImageUrl ?? undefined;
  return next;
}

export const mockGallery: GalleryRepository = {
  listAlbums: async (o) =>
    applyOptions(
      [...albums].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(withCount),
      o,
    ),
  async createAlbum(input) {
    validateAlbum(input);
    const now = new Date().toISOString();
    const base: GalleryAlbum = {
      id: crypto.randomUUID(),
      title: input.title,
      photoCount: 0,
      status: input.status,
      createdAt: now,
      updatedAt: now,
    };
    const created = applyAlbumInput(base, input);
    albums = [created, ...albums];
    return withCount(created);
  },
  async updateAlbum(id, changes) {
    validateAlbum(changes);
    const existing = albums.find((a) => a.id === id);
    if (!existing) throw new Error(NO_ALBUM_CHANGED);
    const updated = applyAlbumInput(existing, changes);
    albums = albums.map((a) => (a.id === id ? updated : a));
    return withCount(updated);
  },
  async deleteAlbum(id) {
    if (!albums.some((a) => a.id === id)) throw new Error(NO_ALBUM_CHANGED);
    if (photos.some((p) => p.albumId === id)) throw new Error(ALBUM_HAS_PHOTOS);
    albums = albums.filter((a) => a.id !== id);
  },
  listPhotos: async (albumId) => sortedPhotos(albumId),
  async uploadPhoto(albumId, image, sortOrder) {
    validateImage(image);
    if (!albums.some((a) => a.id === albumId)) {
      throw new Error('The album no longer exists. Please go back to the album list.');
    }
    const now = new Date().toISOString();
    const photo: GalleryPhoto = {
      id: crypto.randomUUID(),
      albumId,
      imageUrl: URL.createObjectURL(image.blob),
      storagePath: galleryStoragePath(albumId, image.type),
      publishApproved: false,
      sortOrder,
      createdAt: now,
      updatedAt: now,
    };
    photos = [...photos, photo];
    return photo;
  },
  async updatePhoto(id, changes) {
    validatePhoto(changes);
    const existing = photos.find((p) => p.id === id);
    if (!existing) throw new Error(NO_PHOTO_CHANGED);
    const { caption, ...rest } = changes;
    const updated: GalleryPhoto = { ...existing, ...rest, updatedAt: new Date().toISOString() };
    if (caption !== undefined) updated.caption = caption ?? undefined;
    photos = photos.map((p) => (p.id === id ? updated : p));
    return updated;
  },
  async reorderPhotos(albumId, photoIds) {
    const inAlbum = new Set(sortedPhotos(albumId).map((p) => p.id));
    if (photoIds.some((id) => !inAlbum.has(id))) throw new Error(PHOTOS_CHANGED);
    const order = new Map(photoIds.map((id, i) => [id, i]));
    photos = photos.map((p) => {
      const sortOrder = order.get(p.id);
      return sortOrder === undefined || sortOrder === p.sortOrder ? p : { ...p, sortOrder };
    });
    return sortedPhotos(albumId);
  },
  async deletePhoto(id) {
    const photo = photos.find((p) => p.id === id);
    if (!photo) throw new Error(NO_PHOTO_CHANGED);
    URL.revokeObjectURL(photo.imageUrl);
    photos = photos.filter((p) => p.id !== id);
    const album = albums.find((a) => a.id === photo.albumId);
    const coverCleared = album?.coverImageUrl === photo.imageUrl;
    if (album && coverCleared) {
      albums = albums.map((a) =>
        a.id === album.id ? applyAlbumInput(a, { coverImageUrl: null }) : a,
      );
    }
    return { coverCleared };
  },
};

/** In-memory copy so changes last until the page is reloaded. */
let enquiries: Enquiry[] = [...sampleEnquiries];

export const mockEnquiries: EnquiryRepository = {
  list: async () => [...enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  async submit(input) {
    validateEnquiry(input);
    /* Prototype: submitted enquiries are not stored. */
  },
  async setHandled(id, handled) {
    if (!enquiries.some((e) => e.id === id)) throw new Error(NO_ENQUIRY_CHANGED);
    const updatedAt = new Date().toISOString();
    enquiries = enquiries.map((e) => (e.id === id ? { ...e, handled, updatedAt } : e));
  },
  async delete(id) {
    if (!enquiries.some((e) => e.id === id)) throw new Error(NO_ENQUIRY_CHANGED);
    enquiries = enquiries.filter((e) => e.id !== id);
  },
};

/** In-memory copy so changes last until the page is reloaded. */
let visitRequests: VisitRequest[] = [...sampleVisitRequests];

export const mockVisitRequests: VisitRequestRepository = {
  list: async () =>
    [...visitRequests].sort(
      (a, b) => a.visitDate.localeCompare(b.visitDate) || a.createdAt.localeCompare(b.createdAt),
    ),
  async setStatus(id, status) {
    validateVisitStatus(status);
    if (!visitRequests.some((v) => v.id === id)) throw new Error(NO_VISIT_REQUEST_CHANGED);
    visitRequests = visitRequests.map((v) => (v.id === id ? { ...v, status } : v));
  },
  async delete(id) {
    if (!visitRequests.some((v) => v.id === id)) throw new Error(NO_VISIT_REQUEST_CHANGED);
    visitRequests = visitRequests.filter((v) => v.id !== id);
  },
};

export const mockDonations: DonationRepository = {
  list: async () => sampleDonations,
};

/**
 * PROTOTYPE AUTH – NOT SECURE.
 * Accepts any non-empty email/password and remembers the session in
 * sessionStorage. Replaced by Supabase Auth in a later version.
 */
const SESSION_KEY = 'ashram-admin-prototype-session';

export const mockAuth: AuthService = {
  async getCurrentUser() {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  },
  async signIn(email, password) {
    if (!email.trim() || !password.trim()) {
      throw new Error('Please enter an email and password.');
    }
    const user: AdminUser = {
      id: 'prototype-user',
      email: email.trim(),
      displayName: 'Prototype Admin',
      role: 'super_admin',
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },
  async signOut() {
    sessionStorage.removeItem(SESSION_KEY);
  },
  async requestPasswordReset(email) {
    if (!email.trim()) throw new Error('Please enter your email address.');
    // Prototype: no email is sent.
  },
  async updatePassword(password) {
    if (password.length < 8) throw new Error('Password must be at least 8 characters.');
    if (!(await mockAuth.getCurrentUser())) {
      throw new Error('This link is invalid or has expired. Please request a new one.');
    }
    // Prototype: passwords are not stored.
  },
};
