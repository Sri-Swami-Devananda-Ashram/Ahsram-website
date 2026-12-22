import type { AdminUser } from '@ashram/types';

/**
 * Roles that may change website content. Mirrors the RLS policies in Supabase,
 * which remain the real check; this only hides buttons that would fail.
 */
export function canEditContent(user: AdminUser): boolean {
  return user.role === 'super_admin' || user.role === 'editor';
}

/** Roles that may read, mark and delete contact-form messages (same as the enquiries RLS). */
export function canManageMessages(user: AdminUser): boolean {
  return user.role === 'super_admin' || user.role === 'editor';
}
