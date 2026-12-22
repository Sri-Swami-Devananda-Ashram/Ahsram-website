import type { Announcement } from '@ashram/types';

/** What visitors see: a published item is only Live inside its publish window. */
export type AnnouncementState = 'draft' | 'archived' | 'live' | 'scheduled' | 'expired';

export function announcementState(a: Announcement, now = Date.now()): AnnouncementState {
  if (a.status !== 'published') return a.status;
  if (a.publishFrom && Date.parse(a.publishFrom) > now) return 'scheduled';
  if (a.publishUntil && Date.parse(a.publishUntil) <= now) return 'expired';
  return 'live';
}

export const announcementStateStyle: Record<
  AnnouncementState,
  { label: string; className: string }
> = {
  live: { label: 'Live', className: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  scheduled: { label: 'Scheduled', className: 'border-primary-200 bg-primary-50 text-primary-800' },
  expired: { label: 'Expired', className: 'border-accent-300 bg-accent-50 text-accent-800' },
  draft: { label: 'Draft', className: 'border-sand-300 bg-sand-100 text-sand-700' },
  archived: {
    label: 'Archived',
    className: 'border-sand-300 border-dashed bg-transparent text-sand-600',
  },
};
