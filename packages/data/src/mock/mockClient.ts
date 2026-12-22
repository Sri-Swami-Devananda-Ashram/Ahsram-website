import type { AdminUser } from '@ashram/types';
import type {
  AuthService,
  ContentRepository,
  DonationRepository,
  EnquiryRepository,
  GalleryRepository,
  ListOptions,
} from '../repositories';
import {
  sampleAlbums,
  sampleAnnouncements,
  sampleDonations,
  sampleEnquiries,
  sampleEvents,
  sampleSchedule,
  sampleSitePages,
} from './mockData';

function applyOptions<T extends { status: string }>(items: T[], options?: ListOptions): T[] {
  let result = options?.publishedOnly ? items.filter((i) => i.status === 'published') : items;
  if (options?.limit !== undefined) result = result.slice(0, options.limit);
  return result;
}

export const mockContent: ContentRepository = {
  listEvents: async (o) => applyOptions(sampleEvents, o),
  getEventBySlug: async (slug) => sampleEvents.find((e) => e.slug === slug) ?? null,
  listSchedule: async (o) => applyOptions(sampleSchedule, o),
  listAnnouncements: async (o) => applyOptions(sampleAnnouncements, o),
  listSitePages: async () => sampleSitePages,
};

export const mockGallery: GalleryRepository = {
  listAlbums: async (o) => applyOptions(sampleAlbums, o),
  listPhotos: async () => [],
};

export const mockEnquiries: EnquiryRepository = {
  list: async () => sampleEnquiries,
  submit: async () => {
    /* Prototype: enquiries are not stored. */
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
