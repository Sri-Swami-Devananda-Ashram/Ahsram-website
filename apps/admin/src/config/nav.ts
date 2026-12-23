import type { IconName } from '@ashram/ui';

/** Prototype identification shown in the banner. Bump on every review round. */
export const PROTOTYPE = {
  enabled: true,
  name: 'Admin Dashboard',
  version: 1,
} as const;

/**
 * Address of the public website, for "View website" links.
 * Deployed, the admin and the public site are separate Vercel projects on different
 * addresses, so the admin project must set VITE_PUBLIC_SITE_URL to the public site's
 * full address. Without it the link falls back to "/", which is the admin itself.
 * In local development the public site runs on its own dev server on the same host
 * (so it also works when previewing on a phone). VITE_PUBLIC_SITE_URL overrides both.
 */
export const PUBLIC_SITE_URL =
  (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined) ??
  (import.meta.env.DEV ? `${window.location.protocol}//${window.location.hostname}:5173` : '/');

export interface AdminNavItem {
  path: string;
  /** Full name (sidebar, page title). */
  label: string;
  /** Short name for the mobile bottom bar. */
  shortLabel: string;
  icon: IconName;
  /** What the section will let editors do – shown until the section is built. */
  description: string;
  /** Section not yet built in this prototype round. */
  planned?: boolean;
}

/** Admin sections – Version 1 scope (six sections + separate login screen). */
export const ADMIN_NAV: AdminNavItem[] = [
  {
    path: '/',
    label: 'Dashboard Overview',
    shortLabel: 'Overview',
    icon: 'home',
    description: 'Summary of website content, upcoming events, new messages and visit requests.',
  },
  {
    path: '/content',
    label: 'Website Content',
    shortLabel: 'Content',
    icon: 'file',
    description:
      'Edit the text and images of each public page (Home, About, Teachings, Events, Gallery and Contact) and track which pages still show placeholder content.',
    planned: true,
  },
  {
    path: '/events',
    label: 'Events & Schedule',
    shortLabel: 'Events',
    icon: 'calendar',
    description:
      'Add, edit and publish events and programmes, and maintain the daily programme timings.',
  },
  {
    path: '/gallery',
    label: 'Gallery',
    shortLabel: 'Gallery',
    icon: 'image',
    description: 'Create albums, upload photographs, add captions and choose what is published.',
    planned: true,
  },
  {
    path: '/messages',
    label: 'Announcements & Messages',
    shortLabel: 'Messages',
    icon: 'inbox',
    description:
      'Post announcements shown on the website, and read and respond to messages sent through the contact form.',
  },
  {
    path: '/visits',
    label: 'Visit Requests',
    shortLabel: 'Visits',
    icon: 'users',
    description:
      'Review requests sent through the Plan a Visit form, and confirm, decline or mark them as done.',
  },
];
