import type { EnquiryInput } from './repositories';

/** Checks a contact-form message; throws a user-facing message on the first problem. */
export function validateEnquiry(input: EnquiryInput): void {
  if (!input.name.trim()) throw new Error('Please enter your name.');
  if (!input.message.trim()) throw new Error('Please enter a message.');
}

export const NO_ENQUIRY_CHANGED =
  'Nothing was changed. The message may have been deleted, or you may not have permission to change it.';
