import type { EventInput } from '@ashram/data';
import type { AdminUser, AshramEvent, PublishStatus } from '@ashram/types';
import { Button, Card, Icon, cn } from '@ashram/ui';
import { useState } from 'react';
import { useRouteLoaderData } from 'react-router';
import { data } from '../../lib/data';
import {
  EVENT_FILTERS,
  isPastEvent,
  matchesEventFilter,
  pastBadgeStyle,
  publishStatusStyle,
  sortEvents,
  type EventFilter,
} from '../../lib/eventState';
import { errorMessage } from '../../lib/formValues';
import { formatIndiaRange, indiaDayMonth } from '../../lib/indiaTime';
import { canEditContent } from '../../lib/permissions';
import { useItemList } from '../../lib/useItemList';
import { useNow } from '../../lib/useNow';
import { Dialog } from '../Dialog';
import {
  Badge,
  ConfirmDeleteDialog,
  EmptyState,
  ItemActions,
  LoadError,
  LoadingList,
  NoticeBanner,
  type Notice,
} from '../ListParts';
import { EventForm } from './EventForm';

/** Module-level so the list hook loads once. */
const fetchEvents = () => data.content.listEvents();

const EMPTY_TEXT: Record<EventFilter, string> = {
  upcoming: 'No upcoming events.',
  past: 'No past events.',
  drafts: 'No drafts.',
  all: 'No events.',
};

/** Shown after a save when the event is published but already over. */
function visibilityNote(e: AshramEvent): string {
  return e.status === 'published' && isPastEvent(e)
    ? ' This event is over, so it now appears under Past.'
    : '';
}

function DateBlock({ iso }: { iso: string }) {
  const { day, month } = indiaDayMonth(iso);
  return (
    <div
      aria-hidden="true"
      className="bg-accent-50 text-accent-800 flex size-14 shrink-0 flex-col items-center justify-center rounded-lg"
    >
      <span className="text-xl leading-none font-bold">{day}</span>
      <span className="text-xs font-semibold uppercase">{month}</span>
    </div>
  );
}

export function EventsTab() {
  const { user } = useRouteLoaderData('admin') as { user: AdminUser };
  const canEdit = canEditContent(user);
  const { load, reload, add, replace, remove } = useItemList(fetchEvents, 'Could not load events.');

  const [filter, setFilter] = useState<EventFilter>('upcoming');
  const [notice, setNotice] = useState<Notice | null>(null);
  /** Event being edited; 'new' for the add form. */
  const [editing, setEditing] = useState<AshramEvent | 'new' | null>(null);
  const [deleting, setDeleting] = useState<AshramEvent | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  /** Row with a status change in progress. */
  const [pendingId, setPendingId] = useState<string | null>(null);
  const now = useNow();

  const items = load.state === 'ready' ? load.items : [];
  const counts = Object.fromEntries(
    EVENT_FILTERS.map((f) => [f.id, items.filter((e) => matchesEventFilter(f.id, e, now)).length]),
  ) as Record<EventFilter, number>;
  const visible = sortEvents(
    filter,
    items.filter((e) => matchesEventFilter(filter, e, now)),
  );

  async function save(input: EventInput) {
    if (editing === 'new') {
      const created = await data.content.createEvent(input);
      add(created);
      setNotice({ kind: 'success', text: `Event added.${visibilityNote(created)}` });
    } else if (editing) {
      const updated = await data.content.updateEvent(editing.id, input);
      replace(updated);
      setNotice({ kind: 'success', text: `Changes saved.${visibilityNote(updated)}` });
    }
    setEditing(null);
  }

  async function setStatus(e: AshramEvent, status: PublishStatus, done: string) {
    setPendingId(e.id);
    setNotice(null);
    try {
      const updated = await data.content.updateEvent(e.id, { status });
      replace(updated);
      setNotice({ kind: 'success', text: `“${updated.title.en}” ${done}.` });
    } catch (err) {
      setNotice({ kind: 'error', text: errorMessage(err, 'Could not change the status.') });
    } finally {
      setPendingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await data.content.deleteEvent(deleting.id);
      remove(deleting.id);
      setNotice({ kind: 'success', text: `“${deleting.title.en}” deleted.` });
      setDeleting(null);
    } catch (err) {
      setDeleteError(errorMessage(err, 'Could not delete the event.'));
    } finally {
      setDeleteBusy(false);
    }
  }

  const addButton = canEdit && (
    <Button
      size="sm"
      onClick={() => {
        setNotice(null);
        setEditing('new');
      }}
      className="shrink-0"
    >
      <Icon name="plus" className="size-4" />
      Add event
    </Button>
  );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-sand-700 max-w-xl">
          Festivals, satsangs and other programmes. Published events are shown on the website. Times
          are India time (IST).
        </p>
        {load.state === 'ready' && items.length > 0 && addButton}
      </div>

      {!canEdit && (
        <p className="text-sand-600 mt-3 text-sm">
          You can view events. Only editors and super admins can change them.
        </p>
      )}

      {load.state === 'ready' && items.length > 0 && (
        <div role="group" aria-label="Show events" className="mt-5 flex flex-wrap gap-2">
          {EVENT_FILTERS.map((f) => {
            const selected = f.id === filter;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors',
                  selected
                    ? 'border-primary-600 bg-primary-50 text-primary-800'
                    : 'border-sand-300 text-sand-700 hover:bg-sand-100 hover:text-secondary-900',
                )}
              >
                {f.label}
                <span
                  className={cn(
                    'min-w-5 rounded-full px-1.5 text-xs',
                    selected ? 'bg-primary-600 text-white' : 'bg-sand-200 text-sand-700',
                  )}
                >
                  {counts[f.id]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {notice && <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />}

      <div className="mt-5">
        {load.state === 'loading' && <LoadingList label="Loading events" />}

        {load.state === 'error' && (
          <LoadError title="Events could not be loaded" message={load.message} onRetry={reload} />
        )}

        {load.state === 'ready' && items.length === 0 && (
          <EmptyState
            icon="calendar"
            title="No events yet"
            text={
              canEdit
                ? 'Add the next festival or programme so visitors can plan to attend.'
                : 'Events added by editors will appear here.'
            }
            action={addButton}
          />
        )}

        {load.state === 'ready' && items.length > 0 && visible.length === 0 && (
          <Card className="text-center">
            <p className="text-sand-700">{EMPTY_TEXT[filter]}</p>
            {filter !== 'all' && (
              <Button variant="outline" size="sm" className="mt-4" onClick={() => setFilter('all')}>
                Show all events
              </Button>
            )}
          </Card>
        )}

        {visible.length > 0 && (
          <ul className="space-y-3">
            {visible.map((e) => {
              const busy = pendingId === e.id;
              const past = isPastEvent(e, now);
              const translations = [e.title.hi && 'Hindi', e.title.te && 'Telugu'].filter(Boolean);
              return (
                <li key={e.id}>
                  <Card className="p-5 sm:p-6" aria-busy={busy || undefined}>
                    <div className="flex items-start gap-4">
                      <DateBlock iso={e.startsAt} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:justify-between sm:gap-3">
                          <h3 className="text-secondary-900 min-w-0 font-serif text-xl leading-snug font-semibold break-words">
                            {e.title.en}
                          </h3>
                          <div className="flex shrink-0 flex-wrap gap-1.5">
                            {past && <Badge {...pastBadgeStyle} />}
                            <Badge {...publishStatusStyle[e.status]} />
                          </div>
                        </div>
                        <p className="text-sand-600 mt-1 flex items-start gap-1.5 text-sm">
                          <Icon name="clock" className="mt-0.5 size-4 shrink-0" />
                          <span>{formatIndiaRange(e.startsAt, e.endsAt)}</span>
                        </p>
                        {e.location?.en && (
                          <p className="text-sand-600 mt-0.5 pl-5.5 text-sm break-words">
                            {e.location.en}
                          </p>
                        )}
                      </div>
                    </div>

                    <p className="text-sand-700 mt-3 line-clamp-2 break-words">{e.summary.en}</p>
                    <p className="text-sand-500 mt-2 font-mono text-xs break-all">
                      /events/{e.slug}
                    </p>
                    {translations.length > 0 && (
                      <p className="text-sand-600 mt-1 text-sm">
                        Also in {translations.join(' and ')}
                      </p>
                    )}

                    {canEdit && (
                      <ItemActions
                        status={e.status}
                        busy={busy}
                        onEdit={() => {
                          setNotice(null);
                          setEditing(e);
                        }}
                        onSetStatus={(status, done) => void setStatus(e, status, done)}
                        onDelete={() => {
                          setDeleteError(null);
                          setDeleting(e);
                        }}
                      />
                    )}
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add event' : 'Edit event'}
        className="max-w-2xl"
      >
        <EventForm
          // Remount per item so the form never shows another item's values.
          key={editing === 'new' ? 'new' : editing?.id}
          event={editing === 'new' ? null : editing}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      </Dialog>

      <ConfirmDeleteDialog
        title="Delete event?"
        itemName={deleting ? deleting.title.en : null}
        showArchiveHint={deleting?.status !== 'archived'}
        busy={deleteBusy}
        error={deleteError}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
