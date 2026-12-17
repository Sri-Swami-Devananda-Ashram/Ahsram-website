import type {
  AdminUser,
  Announcement,
  AshramEvent,
  Donation,
  Enquiry,
  ScheduleEntry,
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
}
