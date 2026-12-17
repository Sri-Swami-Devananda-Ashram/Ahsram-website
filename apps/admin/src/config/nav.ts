import type { IconName } from '../components/Icon';

/** Prototype identification shown in the banner. Bump on every review round. */
export const PROTOTYPE = {
  enabled: true,
  name: 'Admin Dashboard',
  version: 1,
} as const;

export interface AdminNavItem {
  path: string;
  label: string;
  icon: IconName;
  /** Planned for a later prototype version. */
  planned?: boolean;
}

/** Sidebar navigation. Sections marked `planned` render a "coming soon" page. */
export const ADMIN_NAV: AdminNavItem[] = [
  { path: '/', label: 'Overview', icon: 'home' },
  { path: '/events', label: 'Events', icon: 'calendar', planned: true },
  { path: '/schedule', label: 'Daily Schedule', icon: 'clock', planned: true },
  { path: '/announcements', label: 'Announcements', icon: 'megaphone', planned: true },
  { path: '/gallery', label: 'Gallery', icon: 'image', planned: true },
  { path: '/donations', label: 'Donations', icon: 'heart', planned: true },
  { path: '/enquiries', label: 'Enquiries', icon: 'mail', planned: true },
  { path: '/settings', label: 'Settings & Users', icon: 'settings', planned: true },
];
