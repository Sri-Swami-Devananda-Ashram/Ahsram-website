import { Card, Icon, Ornament, PlaceholderBadge, cn, type IconName } from '@ashram/ui';
import { useRef, type KeyboardEvent } from 'react';
import { useSearchParams } from 'react-router';
import { AnnouncementsTab } from '../components/announcements/AnnouncementsTab';
import { ADMIN_NAV } from '../config/nav';

const TABS = [
  { id: 'announcements', label: 'Announcements', icon: 'megaphone' },
  { id: 'messages', label: 'Messages', icon: 'inbox' },
] as const satisfies readonly { id: string; label: string; icon: IconName }[];

type TabId = (typeof TABS)[number]['id'];

function MessagesComingSoon() {
  return (
    <Card className="text-center">
      <span className="bg-primary-50 text-primary-700 mx-auto inline-flex size-14 items-center justify-center rounded-full">
        <Icon name="inbox" className="size-7" />
      </span>
      <Ornament className="my-5" />
      <p className="text-sand-800 text-lg">
        Read and respond to messages sent through the website’s contact form.
      </p>
      <p className="text-sand-600 mt-3 text-sm">
        This part of the section will be shared for review in a later round.
      </p>
      <PlaceholderBadge className="mt-5">Planned</PlaceholderBadge>
    </Card>
  );
}

/** /messages – Announcements (working) and the contact-form inbox (planned). */
export function MessagesPage() {
  const item = ADMIN_NAV.find((n) => n.path === '/messages');
  const [params, setParams] = useSearchParams();
  const active: TabId = params.get('tab') === 'messages' ? 'messages' : 'announcements';
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  function select(id: TabId) {
    setParams(id === 'announcements' ? {} : { tab: id }, { replace: true });
  }

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  function onKeyDown(e: KeyboardEvent) {
    const i = TABS.findIndex((t) => t.id === active);
    const next =
      e.key === 'ArrowRight'
        ? TABS[(i + 1) % TABS.length]
        : e.key === 'ArrowLeft'
          ? TABS[(i - 1 + TABS.length) % TABS.length]
          : e.key === 'Home'
            ? TABS[0]
            : e.key === 'End'
              ? TABS[TABS.length - 1]
              : undefined;
    if (!next) return;
    e.preventDefault();
    select(next.id);
    tabRefs.current[next.id]?.focus();
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl sm:text-4xl">{item?.label ?? 'Announcements & Messages'}</h1>

      <div
        role="tablist"
        aria-label="Section"
        onKeyDown={onKeyDown}
        className="border-sand-200 mt-6 flex gap-1 border-b sm:mt-8"
      >
        {TABS.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(tab.id)}
              className={cn(
                '-mb-px inline-flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors sm:flex-none sm:justify-start',
                selected
                  ? 'border-primary-600 text-primary-800'
                  : 'text-sand-600 hover:text-secondary-900 hover:border-sand-300 border-transparent',
              )}
            >
              <Icon name={tab.icon} className="size-4" />
              {tab.label}
              {tab.id === 'messages' && (
                <span className="text-accent-800 bg-accent-50 rounded-full px-2 py-0.5 text-[0.65rem] tracking-wide uppercase">
                  Soon
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        className="pt-6 focus:outline-none"
      >
        {active === 'announcements' ? <AnnouncementsTab /> : <MessagesComingSoon />}
      </div>
    </div>
  );
}
