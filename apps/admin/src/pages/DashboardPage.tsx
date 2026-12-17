import { useI18n } from '@ashram/i18n';
import { Card, PlaceholderBadge, PlaceholderNotice } from '@ashram/ui';
import { Link, useLoaderData } from 'react-router';
import { Icon, type IconName } from '../components/Icon';
import { data } from '../lib/data';

export async function loader() {
  const [events, schedule, announcements, enquiries, donations] = await Promise.all([
    data.content.listEvents(),
    data.content.listSchedule(),
    data.content.listAnnouncements(),
    data.enquiries.list(),
    data.donations.list(),
  ]);
  return { events, schedule, announcements, enquiries, donations };
}

interface Stat {
  label: string;
  value: number;
  hint: string;
  icon: IconName;
  to: string;
}

export function DashboardPage() {
  const { t } = useI18n();
  const { events, schedule, announcements, enquiries, donations } = useLoaderData<typeof loader>();

  const stats: Stat[] = [
    {
      label: 'Events',
      value: events.length,
      hint: `${events.filter((e) => e.status === 'published').length} published`,
      icon: 'calendar',
      to: '/events',
    },
    {
      label: 'Schedule entries',
      value: schedule.length,
      hint: 'Daily programme',
      icon: 'clock',
      to: '/schedule',
    },
    {
      label: 'Announcements',
      value: announcements.length,
      hint: 'Active notices',
      icon: 'megaphone',
      to: '/announcements',
    },
    {
      label: 'Open enquiries',
      value: enquiries.filter((e) => !e.handled).length,
      hint: 'Awaiting reply',
      icon: 'mail',
      to: '/enquiries',
    },
    {
      label: 'Donations',
      value: donations.length,
      hint: 'Online donations not enabled',
      icon: 'heart',
      to: '/donations',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Overview</h1>
          <p className="text-sand-700 mt-1">A summary of website content and activity.</p>
        </div>
        <PlaceholderBadge>Sample data</PlaceholderBadge>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="group">
            <Card className="h-full p-5 transition-shadow group-hover:shadow-md sm:p-5">
              <div className="text-sand-600 flex items-center justify-between">
                <span className="text-sm font-semibold">{s.label}</span>
                <Icon name={s.icon} className="text-primary-700 size-5" />
              </div>
              <p className="text-secondary-900 mt-3 font-serif text-4xl font-semibold">{s.value}</p>
              <p className="text-sand-600 mt-1 text-sm">{s.hint}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-2xl">Recent enquiries</h2>
          <ul className="divide-sand-200 mt-4 divide-y">
            {enquiries.map((e) => (
              <li key={e.id} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-sand-900 font-semibold">{e.subject}</p>
                  <p className="text-sand-600 text-sm">{e.name}</p>
                </div>
                <span
                  className={
                    e.handled
                      ? 'bg-sand-100 text-sand-700 rounded-full px-2.5 py-0.5 text-xs'
                      : 'bg-primary-50 text-primary-800 rounded-full px-2.5 py-0.5 text-xs font-semibold'
                  }
                >
                  {e.handled ? 'Handled' : 'New'}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="text-2xl">Upcoming events</h2>
          <ul className="divide-sand-200 mt-4 divide-y">
            {events.map((e) => (
              <li key={e.id} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-sand-900 font-semibold">{t(e.title)}</p>
                  <p className="text-sand-600 text-sm">
                    {new Date(e.startsAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                  </p>
                </div>
                <span className="bg-sand-100 text-sand-700 rounded-full px-2.5 py-0.5 text-xs capitalize">
                  {e.status}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <PlaceholderNotice className="mt-8">
        All figures and entries on this page are generic sample data for the prototype. They are not
        Ashram records.
      </PlaceholderNotice>
    </div>
  );
}
