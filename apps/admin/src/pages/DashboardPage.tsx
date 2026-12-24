import { useI18n } from '@ashram/i18n';
import type { ContentStatus } from '@ashram/types';
import { Card, Icon, PlaceholderBadge, PlaceholderNotice, cn, type IconName } from '@ashram/ui';
import type { ReactNode } from 'react';
import { Link, useLoaderData, useRouteLoaderData } from 'react-router';
import { PUBLIC_SITE_URL } from '../config/nav';
import { announcementState, announcementStateStyle } from '../lib/announcementState';
import { data } from '../lib/data';
import { formatIndiaDate, formatIndiaTime } from '../lib/indiaTime';
import type { AdminUser } from '@ashram/types';

export async function loader() {
  const [events, schedule, announcements, albums, pages, messages] = await Promise.all([
    data.content.listEvents(),
    data.content.listSchedule(),
    // Real data from Supabase: a failure here should not take down the whole overview.
    data.content.listAnnouncements({ limit: 5 }).catch(() => null),
    data.gallery.listAlbums(),
    data.content.listSitePages(),
    // Real data from Supabase, as above.
    data.enquiries.list().catch(() => null),
  ]);
  return { events, schedule, announcements, albums, pages, messages };
}

const statusStyle: Record<ContentStatus, { label: string; className: string }> = {
  placeholder: {
    label: 'Placeholder',
    className: 'border-accent-400 bg-accent-50 text-accent-800 border-dashed',
  },
  awaiting_review: {
    label: 'Awaiting review',
    className: 'border-primary-200 bg-primary-50 text-primary-800',
  },
  published: { label: 'Published', className: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
};

function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn('min-w-0 p-5 sm:p-6', className)}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl sm:text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  );
}

function PanelLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="text-primary-700 hover:text-primary-800 -my-1.5 inline-flex items-center gap-1 py-1.5 text-sm font-semibold whitespace-nowrap"
    >
      {children}
      <Icon name="arrowRight" className="size-4" />
    </Link>
  );
}

export function DashboardPage() {
  const { t } = useI18n();
  const { user } = useRouteLoaderData('admin') as { user: AdminUser };
  const { events, schedule, announcements, albums, pages, messages } =
    useLoaderData<typeof loader>();

  const newMessageCount = messages?.filter((msg) => !msg.handled).length ?? null;
  const recentMessages = messages?.slice(0, 5) ?? [];
  const publishedPages = pages.filter((p) => p.contentStatus === 'published').length;
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const stats: {
    label: string;
    value: number | string;
    hint: string;
    icon: IconName;
    to: string;
  }[] = [
    {
      label: 'Upcoming events',
      value: events.filter((e) => e.status === 'published').length,
      hint: `${events.filter((e) => e.status === 'draft').length} draft`,
      icon: 'calendar',
      to: '/events',
    },
    {
      label: 'Daily programmes',
      value: schedule.length,
      hint: 'In the timetable',
      icon: 'clock',
      to: '/events',
    },
    {
      label: 'Gallery albums',
      value: albums.length,
      hint: `${albums.filter((a) => a.status === 'published').length} published`,
      icon: 'image',
      to: '/gallery',
    },
    {
      label: 'New messages',
      value: newMessageCount ?? '–',
      hint: newMessageCount === null ? 'Could not load' : 'Awaiting reply',
      icon: 'inbox',
      to: '/messages?tab=messages',
    },
  ];

  const quickActions: { label: string; icon: IconName; to: string }[] = [
    { label: 'Add event', icon: 'plus', to: '/events' },
    { label: 'Post announcement', icon: 'megaphone', to: '/messages' },
    { label: 'Upload photos', icon: 'upload', to: '/gallery' },
    { label: 'Edit page content', icon: 'edit', to: '/content' },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      {/* Greeting */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sand-600 text-sm">{today}</p>
          <h1 className="mt-1 text-3xl sm:text-4xl">
            Hari Om! <span className="block sm:inline">Welcome to the Ashram Administration.</span>
          </h1>
          <p className="text-sand-700 mt-2">
            Signed in as <span className="font-semibold">{user.displayName}</span> · Here is an
            overview of the website.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <PlaceholderBadge className="whitespace-nowrap">Sample data</PlaceholderBadge>
          <a
            href={PUBLIC_SITE_URL}
            target="_blank"
            rel="noreferrer"
            className="border-sand-300 text-secondary-900 hover:bg-sand-100 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap"
          >
            <Icon name="external" className="size-4" />
            View website
          </a>
        </div>
      </div>

      {/* Key figures */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="group">
            <Card className="h-full p-4 transition-shadow group-hover:shadow-md sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-sand-700 text-sm leading-tight font-semibold">{s.label}</span>
                <span className="bg-primary-50 text-primary-700 inline-flex size-8 shrink-0 items-center justify-center rounded-full">
                  <Icon name={s.icon} className="size-4" />
                </span>
              </div>
              <p className="text-secondary-900 mt-2 font-serif text-4xl font-semibold">{s.value}</p>
              <p className="text-sand-600 text-sm">{s.hint}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <h2 className="sr-only">Quick actions</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {quickActions.map((a) => (
          <Link
            key={a.label}
            to={a.to}
            className="border-sand-300 text-secondary-900 hover:border-primary-600 hover:bg-primary-50/50 flex items-center gap-3 rounded-xl border border-dashed bg-white/60 px-4 py-3.5 text-sm font-semibold transition-colors"
          >
            <Icon name={a.icon} className="text-primary-700 size-5 shrink-0" />
            {a.label}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:gap-6 lg:mt-8 xl:grid-cols-[1.25fr_1fr]">
        {/* Website content status */}
        <Panel title="Website content" action={<PanelLink to="/content">Manage</PanelLink>}>
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-sand-700">Pages with authentic content</span>
              <span className="text-sand-900 font-semibold">
                {publishedPages} of {pages.length}
              </span>
            </div>
            <div className="bg-sand-200 mt-2 h-2 overflow-hidden rounded-full">
              <div
                className="bg-primary-600 h-full rounded-full"
                style={{ width: `${(publishedPages / Math.max(pages.length, 1)) * 100}%` }}
              />
            </div>
          </div>
          <ul className="divide-sand-200 divide-y">
            {pages.map((p) => {
              const s = statusStyle[p.contentStatus];
              return (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="text-sand-900 font-medium">{t(p.title)}</span>
                  <span
                    className={cn(
                      'shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                      s.className,
                    )}
                  >
                    {s.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="grid gap-4 sm:gap-6">
          {/* Messages */}
          <Panel
            title="Recent messages"
            action={<PanelLink to="/messages?tab=messages">Open inbox</PanelLink>}
          >
            {messages === null ? (
              <p className="text-secondary-700 text-sm">Messages could not be loaded.</p>
            ) : messages.length === 0 ? (
              <p className="text-sand-600 text-sm">No messages yet.</p>
            ) : (
              <ul className="divide-sand-200 divide-y">
                {recentMessages.map((msg) => (
                  <li key={msg.id} className="flex items-center gap-3 py-3">
                    <span
                      aria-hidden="true"
                      className="bg-sand-100 text-sand-700 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold uppercase"
                    >
                      {msg.name
                        .split(/\s+/)
                        .filter(Boolean)
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sand-900 truncate font-semibold">{msg.name}</p>
                      <p className="text-sand-600 truncate text-sm">
                        {msg.subject.trim() || '(No subject)'}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <time
                        dateTime={msg.createdAt}
                        title={formatIndiaTime(msg.createdAt)}
                        className="text-sand-600 text-xs whitespace-nowrap"
                      >
                        {formatIndiaDate(msg.createdAt)}
                      </time>
                      {!msg.handled && (
                        <span className="border-primary-200 bg-primary-50 text-primary-800 rounded-full border px-2 py-0.5 text-xs font-semibold">
                          New
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Announcements */}
          <Panel title="Announcements" action={<PanelLink to="/messages">Manage</PanelLink>}>
            {announcements === null ? (
              <p className="text-secondary-700 text-sm">Announcements could not be loaded.</p>
            ) : announcements.length === 0 ? (
              <p className="text-sand-600 text-sm">No announcements yet.</p>
            ) : (
              <ul className="space-y-2">
                {announcements.map((a) => {
                  const s = announcementStateStyle[announcementState(a)];
                  return (
                    <li key={a.id} className="flex items-center justify-between gap-3">
                      <span className="text-sand-900 truncate">{t(a.title)}</span>
                      <span
                        className={cn(
                          'shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                          s.className,
                        )}
                      >
                        {s.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      {/* Upcoming events */}
      <Panel
        title="Upcoming events"
        action={<PanelLink to="/events">All events</PanelLink>}
        className="mt-4 sm:mt-6"
      >
        <ul className="grid gap-3 xl:grid-cols-3">
          {events.map((e) => {
            const d = new Date(e.startsAt);
            return (
              <li
                key={e.id}
                className="border-sand-200 flex items-center gap-4 rounded-xl border p-3"
              >
                <div className="bg-accent-50 text-accent-800 flex size-14 shrink-0 flex-col items-center justify-center rounded-lg">
                  <span className="text-xl leading-none font-bold">{d.getDate()}</span>
                  <span className="text-xs font-semibold uppercase">
                    {d.toLocaleDateString('en-IN', { month: 'short' })}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sand-900 truncate font-semibold">{t(e.title)}</p>
                  <p className="text-sand-600 text-sm capitalize">{e.status}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>

      <PlaceholderNotice className="mt-6">
        Messages and announcements are live. All other names, figures and entries on this page are
        generic sample data for the prototype. They are not Ashram records.
      </PlaceholderNotice>
    </div>
  );
}
