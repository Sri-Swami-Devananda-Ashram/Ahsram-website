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
import { createSupabaseAuth } from './supabase/auth';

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

/** Real sign-in when Supabase settings are given; other data is still sample data. */
export function createDataClient(config?: SupabaseConfig): DataClient {
  return {
    content: mockContent,
    gallery: mockGallery,
    enquiries: mockEnquiries,
    donations: mockDonations,
    auth: config
      ? createSupabaseAuth(createClient(config.url, config.publishableKey))
      : mockAuth,
    payments: paymentsDisabled,
  };
}
