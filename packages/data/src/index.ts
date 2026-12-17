import { mockAuth, mockContent, mockDonations, mockEnquiries } from './mock/mockClient';
import { paymentsDisabled, type PaymentGateway } from './payments';
import type {
  AuthService,
  ContentRepository,
  DonationRepository,
  EnquiryRepository,
} from './repositories';

export type * from './repositories';
export type * from './payments';
export { paymentsDisabled } from './payments';

export interface DataClient {
  content: ContentRepository;
  enquiries: EnquiryRepository;
  donations: DonationRepository;
  auth: AuthService;
  payments: PaymentGateway;
}

/**
 * Single entry point for all data access.
 * Version 1: mock implementations.
 * Later: `createSupabaseClient(env)` returning the same DataClient shape.
 */
export function createDataClient(): DataClient {
  return {
    content: mockContent,
    enquiries: mockEnquiries,
    donations: mockDonations,
    auth: mockAuth,
    payments: paymentsDisabled,
  };
}
