import type {
  Announcement,
  AshramEvent,
  Donation,
  Enquiry,
  GalleryAlbum,
  ScheduleEntry,
  SitePage,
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

export const sampleDonations: Donation[] = [];
