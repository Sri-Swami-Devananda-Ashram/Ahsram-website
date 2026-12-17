import { Card, Icon, Ornament, PlaceholderBadge } from '@ashram/ui';
import type { AdminNavItem } from '../config/nav';

/** Shown for admin sections whose screens are not built yet in this prototype round. */
export function ComingSoonPage({ item }: { item: AdminNavItem }) {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl sm:text-4xl">{item.label}</h1>
      <Card className="mt-6 text-center sm:mt-8">
        <span className="bg-primary-50 text-primary-700 mx-auto inline-flex size-14 items-center justify-center rounded-full">
          <Icon name={item.icon} className="size-7" />
        </span>
        <Ornament className="my-5" />
        <p className="text-sand-800 text-lg">{item.description}</p>
        <p className="text-sand-600 mt-3 text-sm">
          The design of this section will be shared for review after the Overview.
        </p>
        <PlaceholderBadge className="mt-5">Planned</PlaceholderBadge>
      </Card>
    </div>
  );
}
