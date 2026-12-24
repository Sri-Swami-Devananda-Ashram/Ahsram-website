import type { AdminUser } from '@ashram/types';

/**
 * Roles that may change website content. Mirrors the RLS policies in Supabase,
 * which remain the real check; this only hides buttons that would fail.
 */
export function canEditContent(user: AdminUser): boolean {
  return user.role === 'super_admin' || user.role === 'editor';
}

/**
 * Roles shown the Confirm / Decline / Mark as done / Move back to new buttons.
 * (RLS lets any staff role update the status; the Ashram limits it to these two.)
 */
export function canChangeVisitStatus(user: AdminUser): boolean {
  return user.role === 'super_admin' || user.role === 'editor';
}

/** Only super admins may delete visit requests (same as the visit_requests RLS). */
export function canDeleteVisitRequests(user: AdminUser): boolean {
  return user.role === 'super_admin';
}

/** Roles that may read, mark and delete contact-form messages (same as the enquiries RLS). */
export function canManageMessages(user: AdminUser): boolean {
  return user.role === 'super_admin' || user.role === 'editor';
}
