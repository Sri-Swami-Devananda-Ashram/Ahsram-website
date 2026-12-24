import { createClient } from '@supabase/supabase-js';
import {
  mockAuth,
  mockContent,
  mockDonations,
  mockEnquiries,
  mockGallery,
  mockVisitRequests,
} from './mock/mockClient';
import { paymentsDisabled, type PaymentGateway } from './payments';
import type {
  AuthService,
  ContentRepository,
  DonationRepository,
  EnquiryRepository,
  GalleryRepository,
  VisitRequestRepository,
} from './repositories';
import { createSupabaseAnnouncements } from './supabase/announcements';
import { createSupabaseAuth } from './supabase/auth';
import { createSupabaseEnquiries } from './supabase/enquiries';
import { createSupabaseEvents } from './supabase/events';
import { createSupabaseGallery } from './supabase/gallery';
import { createSupabaseSchedule } from './supabase/schedule';
import { createSupabaseVisitRequests } from './supabase/visitRequests';

export type * from './repositories';
export type * from './payments';
export { paymentsDisabled } from './payments';
export { SLUG_MAX_LENGTH, SLUG_PATTERN, SLUG_TAKEN } from './events';
export {
  ALBUM_HAS_PHOTOS,
  GALLERY_IMAGE_TYPES,
  GALLERY_MAX_BYTES,
  isGalleryImageType,
} from './gallery';
export { TIME_PATTERN } from './schedule';
export { VISIT_PURPOSES, VISIT_STATUSES, isVisitStatus } from './visitRequests';

export interface DataClient {
  content: ContentRepository;
  gallery: GalleryRepository;
  /** Contact-form messages from website visitors. */
  enquiries: EnquiryRepository;
  /** Requests from the "Plan a Visit" form (read and status changes only; no submit). */
  visitRequests: VisitRequestRepository;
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
 * With Supabase settings, sign-in, announcements, events, the daily schedule, the gallery,
 * enquiries and visit requests are real; website pages are still sample data.
 */
export function createDataClient(config?: SupabaseConfig): DataClient {
  // One Supabase client for the whole app, shared by every real repository.
  const supabase = config ? createClient(config.url, config.publishableKey) : null;
  return {
    content: supabase
      ? {
          ...mockContent,
          ...createSupabaseAnnouncements(supabase),
          ...createSupabaseEvents(supabase),
          ...createSupabaseSchedule(supabase),
        }
      : mockContent,
    gallery: supabase ? createSupabaseGallery(supabase) : mockGallery,
    enquiries: supabase ? createSupabaseEnquiries(supabase) : mockEnquiries,
    visitRequests: supabase ? createSupabaseVisitRequests(supabase) : mockVisitRequests,
    donations: mockDonations,
    auth: supabase ? createSupabaseAuth(supabase) : mockAuth,
    payments: paymentsDisabled,
  };
}
