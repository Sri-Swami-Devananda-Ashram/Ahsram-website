import type { AshramEvent, PublishStatus } from '@ashram/types';
import { indiaDayEnd } from './indiaTime';

/**
 * An event is past only after its end time; without an end time, only once its
 * start day (India calendar) is over, so an all-day event stays "upcoming" all day.
 */
export function isPastEvent(e: Pick<AshramEvent, 'startsAt' | 'endsAt'>, now = Date.now()) {
  const end = e.endsAt ? Date.parse(e.endsAt) : indiaDayEnd(e.startsAt);
  return now > end;
}

export type EventFilter = 'upcoming' | 'past' | 'drafts' | 'all';

export const EVENT_FILTERS: { id: EventFilter; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'drafts', label: 'Drafts' },
  { id: 'all', label: 'All' },
];

/**
 * Upcoming: not yet past and not archived (drafts included, so staff can prepare them).
 * Past: over, whatever the status. Drafts: every draft. All: everything.
 */
export function matchesEventFilter(filter: EventFilter, e: AshramEvent, now = Date.now()) {
  switch (filter) {
    case 'upcoming':
      return e.status !== 'archived' && !isPastEvent(e, now);
    case 'past':
      return isPastEvent(e, now);
    case 'drafts':
      return e.status === 'draft';
    case 'all':
      return true;
  }
}

/** Upcoming and drafts: soonest first. Past and all: most recent first. */
export function sortEvents(filter: EventFilter, items: AshramEvent[]): AshramEvent[] {
  const dir = filter === 'past' || filter === 'all' ? -1 : 1;
  return [...items].sort((a, b) => dir * (Date.parse(a.startsAt) - Date.parse(b.startsAt)));
}

/** Badge styles for draft / published / archived, matching the announcement badges. */
export const publishStatusStyle: Record<PublishStatus, { label: string; className: string }> = {
  published: { label: 'Published', className: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  draft: { label: 'Draft', className: 'border-sand-300 bg-sand-100 text-sand-700' },
  archived: {
    label: 'Archived',
    className: 'border-sand-300 border-dashed bg-transparent text-sand-600',
  },
};

export const pastBadgeStyle = {
  label: 'Past',
  className: 'border-accent-300 bg-accent-50 text-accent-800',
};
