import type { Announcement, AshramEvent, Donation, Enquiry, ScheduleEntry } from '@ashram/types';

/**
 * SAMPLE DATA FOR PROTOTYPES ONLY.
 * Every record is deliberately generic and labelled "Sample" – it is NOT
 * Ashram information. Replace with real data via the admin dashboard later.
 */

const ts = '2026-12-01T00:00:00+05:30';

export const sampleEvents: AshramEvent[] = [
  {
    id: 'evt-sample-1',
    slug: 'sample-event-1',
    title: { en: 'Sample Event A' },
    summary: { en: 'Placeholder description of an event.' },
    startsAt: '2027-01-10T06:00:00+05:30',
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: 'evt-sample-2',
    slug: 'sample-event-2',
    title: { en: 'Sample Event B' },
    summary: { en: 'Placeholder description of an event.' },
    startsAt: '2027-02-10T06:00:00+05:30',
    status: 'draft',
    createdAt: ts,
    updatedAt: ts,
  },
];

export const sampleSchedule: ScheduleEntry[] = [
  {
    id: 'sch-sample-1',
    daysOfWeek: [],
    startTime: '00:00',
    title: { en: 'Sample programme' },
    sortOrder: 1,
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  },
];

export const sampleAnnouncements: Announcement[] = [
  {
    id: 'ann-sample-1',
    title: { en: 'Sample announcement' },
    body: { en: 'Placeholder announcement text.' },
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  },
];

export const sampleEnquiries: Enquiry[] = [
  {
    id: 'enq-sample-1',
    name: 'Sample Visitor',
    subject: 'Sample enquiry',
    message: 'Placeholder enquiry message.',
    handled: false,
    createdAt: ts,
    updatedAt: ts,
  },
];

export const sampleDonations: Donation[] = [];
