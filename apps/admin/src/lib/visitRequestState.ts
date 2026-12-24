import type { ISODate, VisitRequest, VisitStatus } from '@ashram/types';
import { indiaDateKey } from './indiaTime';

/*
 * visit_date is a calendar day with no time or time zone ("YYYY-MM-DD"). It is never
 * turned into a moment: it is compared as a string and formatted as a UTC date, so
 * the day shown is the day the visitor chose, wherever the browser is.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Midnight UTC of the date, or null when it is not "YYYY-MM-DD". */
function utcMs(date: ISODate): number | null {
  const match = DATE_ONLY.exec(date);
  if (!match) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

const shortFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const longFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const dayMonthFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
});

/** "Thu, 14 Jan 2027" */
export function formatVisitDate(date: ISODate): string {
  const ms = utcMs(date);
  return ms === null ? date : shortFormatter.format(ms);
}

/** "Thursday, 14 January 2027" */
export function formatVisitDateLong(date: ISODate): string {
  const ms = utcMs(date);
  return ms === null ? date : longFormatter.format(ms);
}

/** Day number and short month, for calendar-style date blocks. */
export function visitDayMonth(date: ISODate): { day: string; month: string } {
  const ms = utcMs(date);
  if (ms === null) return { day: '', month: '' };
  const parts = dayMonthFormatter.formatToParts(ms);
  return {
    day: parts.find((p) => p.type === 'day')?.value ?? '',
    month: parts.find((p) => p.type === 'month')?.value ?? '',
  };
}

/** Today's date in India as "YYYY-MM-DD" (the Ashram's calendar day). */
export function indiaToday(now = Date.now()): ISODate {
  return indiaDateKey(new Date(now).toISOString());
}

/** "Today", "Tomorrow", "In 5 days", "Yesterday", "3 days ago"; "" if a date is invalid. */
export function relativeVisitDay(date: ISODate, today: ISODate): string {
  const visit = utcMs(date);
  const base = utcMs(today);
  if (visit === null || base === null) return '';
  const days = Math.round((visit - base) / DAY_MS);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return days > 0 ? `In ${days} days` : `${-days} days ago`;
}

export function visitorsLabel(count: number): string {
  return `${count} ${count === 1 ? 'visitor' : 'visitors'}`;
}

export type VisitFilter = 'new' | 'upcoming' | 'past' | 'all';

export const VISIT_FILTERS: { id: VisitFilter; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'all', label: 'All' },
];

/**
 * New: status new, whatever the date. Upcoming: confirmed, visit today or later (India).
 * Past: visit date before today, whatever the status. All: everything.
 */
export function matchesVisitFilter(filter: VisitFilter, v: VisitRequest, today: ISODate): boolean {
  switch (filter) {
    case 'new':
      return v.status === 'new';
    case 'upcoming':
      return v.status === 'confirmed' && v.visitDate >= today;
    case 'past':
      return v.visitDate < today;
    case 'all':
      return true;
  }
}

/** New and Upcoming: nearest visit date first. Past and All: latest visit date first. */
export function sortVisitRequests(filter: VisitFilter, items: VisitRequest[]): VisitRequest[] {
  const dir = filter === 'new' || filter === 'upcoming' ? 1 : -1;
  return [...items].sort(
    (a, b) =>
      dir * (a.visitDate.localeCompare(b.visitDate) || a.createdAt.localeCompare(b.createdAt)),
  );
}

export const visitStatusStyle: Record<VisitStatus, { label: string; className: string }> = {
  new: { label: 'New', className: 'border-primary-200 bg-primary-50 text-primary-800' },
  confirmed: {
    label: 'Confirmed',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  declined: {
    label: 'Declined',
    className: 'border-secondary-200 bg-secondary-50 text-secondary-800',
  },
  done: { label: 'Done', className: 'border-sand-300 bg-sand-100 text-sand-700' },
};

/** The status buttons, in display order. A button is hidden when it is the current status. */
export const VISIT_STATUS_ACTIONS: {
  status: VisitStatus;
  label: string;
  /** Past tense, for "Marked as …" messages. */
  done: string;
  variant: 'primary' | 'outline' | 'ghost';
}[] = [
  { status: 'confirmed', label: 'Confirm', done: 'confirmed', variant: 'primary' },
  { status: 'declined', label: 'Decline', done: 'declined', variant: 'outline' },
  { status: 'done', label: 'Mark as done', done: 'done', variant: 'outline' },
  { status: 'new', label: 'Move back to new', done: 'new', variant: 'ghost' },
];
