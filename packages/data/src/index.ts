import { createClient } from '@supabase/supabase-js';
import {
  mockAuth,
  mockContent,
  mockDonations,
  mockEnquiries,
  mockGallery,
} from './mock/mockClient';
import { paymentsDisabled, type PaymentGateway } from './payments';
import type {
  AuthService,
  ContentRepository,
  DonationRepository,
  EnquiryRepository,
  GalleryRepository,
} from './repositories';
import { createSupabaseAnnouncements } from './supabase/announcements';
import { createSupabaseAuth } from './supabase/auth';
import { createSupabaseEnquiries } from './supabase/enquiries';

export type * from './repositories';
export type * from './payments';
export { paymentsDisabled } from './payments';

export interface DataClient {
  content: ContentRepository;
  gallery: GalleryRepository;
  /** Contact-form messages from website visitors. */
  enquiries: EnquiryRepository;
  /** Reserved for the donations feature (not in Version 1). */
  donations: DonationRepository;
  auth: AuthService;
  payments: PaymentGateway;
}

export interface SupabaseConfig {
  url: string;
  publishableKey: string;
}

/**
 * With Supabase settings, sign-in, announcements and enquiries are real; everything
 * else (events, schedule, pages, gallery) is still sample data.
 */
export function createDataClient(config?: SupabaseConfig): DataClient {
  // One Supabase client for the whole app, shared by every real repository.
  const supabase = config ? createClient(config.url, config.publishableKey) : null;
  return {
    content: supabase ? { ...mockContent, ...createSupabaseAnnouncements(supabase) } : mockContent,
    gallery: mockGallery,
    enquiries: supabase ? createSupabaseEnquiries(supabase) : mockEnquiries,
    donations: mockDonations,
    auth: supabase ? createSupabaseAuth(supabase) : mockAuth,
    payments: paymentsDisabled,
  };
}
