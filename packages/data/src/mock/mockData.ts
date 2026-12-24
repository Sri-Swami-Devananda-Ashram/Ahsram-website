import type {
  Announcement,
  AshramEvent,
  Donation,
  Enquiry,
  GalleryAlbum,
  ScheduleEntry,
  SitePage,
  VisitRequest,
} from '@ashram/types';

/**
 * SAMPLE DATA FOR PROTOTYPES ONLY.
 * Every record is deliberately generic and labelled "Sample" – it is NOT
 * Ashram information. Replace with real data via the admin dashboard later.
 */

const ts = '2026-12-01T00:00:00+05:30';
const meta = { createdAt: ts, updatedAt: ts };

export const sampleEvents: AshramEvent[] = [
  {
    id: 'evt-sample-1',
    slug: 'sample-event-a',
    title: { en: 'Sample Event A' },
    summary: { en: 'Placeholder description of an event.' },
    startsAt: '2027-01-10T06:00:00+05:30',
    status: 'published',
    ...meta,
  },
  {
    id: 'evt-sample-2',
    slug: 'sample-event-b',
    title: { en: 'Sample Event B' },
    summary: { en: 'Placeholder description of an event.' },
    startsAt: '2027-02-10T06:00:00+05:30',
    status: 'published',
    ...meta,
  },
  {
    id: 'evt-sample-3',
    slug: 'sample-event-c',
    title: { en: 'Sample Event C' },
    summary: { en: 'Placeholder description of an event.' },
    startsAt: '2027-03-10T06:00:00+05:30',
    status: 'draft',
    ...meta,
  },
];

export const sampleSchedule: ScheduleEntry[] = [1, 2, 3, 4].map((n) => ({
  id: `sch-sample-${n}`,
  daysOfWeek: [],
  startTime: '00:00',
  title: { en: `Sample programme ${n}` },
  sortOrder: n,
  status: 'published',
  ...meta,
}));

export const sampleAnnouncements: Announcement[] = [
  {
    id: 'ann-sample-1',
    title: { en: 'Sample announcement' },
    body: { en: 'Placeholder announcement text.' },
    status: 'published',
    ...meta,
  },
  {
    id: 'ann-sample-2',
    title: { en: 'Sample announcement (draft)' },
    body: { en: 'Placeholder announcement text.' },
    status: 'draft',
    ...meta,
  },
];

export const sampleAlbums: GalleryAlbum[] = ['A', 'B', 'C'].map((l, i) => ({
  id: `alb-sample-${i + 1}`,
  title: { en: `Sample Album ${l}` },
  photoCount: 0,
  status: i < 2 ? 'published' : 'draft',
  ...meta,
}));

export const sampleSitePages: SitePage[] = (
  [
    ['home', 'Home'],
    ['about', 'About Ashram & Swamiji'],
    ['teachings', 'Teachings & Spiritual Activities'],
    ['events', 'Events & Programs'],
    ['gallery', 'Gallery'],
    ['contact', 'Contact'],
  ] as const
).map(([key, title]) => ({
  id: `page-${key}`,
  key,
  title: { en: title },
  contentStatus: 'placeholder',
  ...meta,
}));

export const sampleEnquiries: Enquiry[] = [
  {
    id: 'enq-sample-1',
    name: 'Sample Visitor 1',
    subject: 'Sample message',
    message: 'Placeholder message text.',
    handled: false,
    ...meta,
  },
  {
    id: 'enq-sample-2',
    name: 'Sample Visitor 2',
    subject: 'Sample message',
    message: 'Placeholder message text.',
    handled: false,
    ...meta,
  },
  {
    id: 'enq-sample-3',
    name: 'Sample Visitor 3',
    subject: 'Sample message',
    message: 'Placeholder message text.',
    handled: true,
    ...meta,
  },
];

/** "YYYY-MM-DD" `days` from today in India, so sample visits stay spread around today. */
function indiaDateFromToday(days: number): string {
  const istMs = Date.now() + (5 * 60 + 30) * 60 * 1000;
  return new Date(istMs + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export const sampleVisitRequests: VisitRequest[] = [
  {
    id: 'visit-sample-1',
    createdAt: ts,
    name: 'Sample Visitor 1',
    phone: '+910000000001',
    email: 'sample1@example.com',
    visitDate: indiaDateFromToday(3),
    visitors: 2,
    purpose: 'darshan',
    message: 'Placeholder message text.',
    status: 'new',
  },
  {
    id: 'visit-sample-2',
    createdAt: ts,
    name: 'Sample Visitor 2',
    phone: '0000000002',
    visitDate: indiaDateFromToday(10),
    visitors: 5,
    purpose: 'satsang',
    status: 'new',
  },
  {
    id: 'visit-sample-3',
    createdAt: ts,
    name: 'Sample Visitor 3',
    phone: '0000000003',
    email: 'sample3@example.com',
    visitDate: indiaDateFromToday(0),
    visitors: 1,
    purpose: 'stay',
    message: 'Placeholder message text.',
    status: 'confirmed',
  },
  {
    id: 'visit-sample-4',
    createdAt: ts,
    name: 'Sample Visitor 4',
    phone: '0000000004',
    visitDate: indiaDateFromToday(-7),
    visitors: 12,
    purpose: 'event',
    status: 'done',
  },
];

export const sampleDonations: Donation[] = [];
