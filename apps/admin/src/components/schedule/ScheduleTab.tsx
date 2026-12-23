import type { ScheduleEntryInput } from '@ashram/data';
import type { AdminUser, PublishStatus, ScheduleEntry } from '@ashram/types';
import { Button, Card, Icon } from '@ashram/ui';
import { useState } from 'react';
import { useRouteLoaderData } from 'react-router';
import { data } from '../../lib/data';
import { publishStatusStyle } from '../../lib/eventState';
import { errorMessage } from '../../lib/formValues';
import { canEditContent } from '../../lib/permissions';
import { formatDays, formatTimeRange } from '../../lib/scheduleFormat';
import { useItemList } from '../../lib/useItemList';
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
import { ScheduleForm } from './ScheduleForm';

/** Module-level so the list hook loads once. */
const fetchSchedule = () => data.content.listSchedule();

/** Same order as the website: sort order, then start time. */
function inDisplayOrder(items: ScheduleEntry[]): ScheduleEntry[] {
  return [...items].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.startTime.localeCompare(b.startTime),
  );
}

export function ScheduleTab() {
  const { user } = useRouteLoaderData('admin') as { user: AdminUser };
  const canEdit = canEditContent(user);
  const { load, reload, add, replace, remove } = useItemList(
    fetchSchedule,
    'Could not load the schedule.',
  );

  const [notice, setNotice] = useState<Notice | null>(null);
  /** Entry being edited; 'new' for the add form. */
  const [editing, setEditing] = useState<ScheduleEntry | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ScheduleEntry | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  /** Row with a status change in progress. */
  const [pendingId, setPendingId] = useState<string | null>(null);

  const items = load.state === 'ready' ? inDisplayOrder(load.items) : [];
  const nextSortOrder = items.reduce((max, s) => Math.max(max, s.sortOrder), 0) + 1;

  async function save(input: ScheduleEntryInput) {
    if (editing === 'new') {
      add(await data.content.createScheduleEntry(input));
      setNotice({ kind: 'success', text: 'Programme added.' });
    } else if (editing) {
      replace(await data.content.updateScheduleEntry(editing.id, input));
      setNotice({ kind: 'success', text: 'Changes saved.' });
    }
    setEditing(null);
  }

  async function setStatus(s: ScheduleEntry, status: PublishStatus, done: string) {
    setPendingId(s.id);
    setNotice(null);
    try {
      const updated = await data.content.updateScheduleEntry(s.id, { status });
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
      await data.content.deleteScheduleEntry(deleting.id);
      remove(deleting.id);
      setNotice({ kind: 'success', text: `“${deleting.title.en}” deleted.` });
      setDeleting(null);
    } catch (err) {
      setDeleteError(errorMessage(err, 'Could not delete the programme.'));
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
      Add programme
    </Button>
  );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-sand-700 max-w-xl">
          The regular daily programme, in the order shown on the website. Published entries are
          shown; times are India time (IST).
        </p>
        {load.state === 'ready' && items.length > 0 && addButton}
      </div>

      {!canEdit && (
        <p className="text-sand-600 mt-3 text-sm">
          You can view the schedule. Only editors and super admins can change it.
        </p>
      )}

      {notice && <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />}

      <div className="mt-5">
        {load.state === 'loading' && <LoadingList label="Loading the schedule" />}

        {load.state === 'error' && (
          <LoadError
            title="The schedule could not be loaded"
            message={load.message}
            onRetry={reload}
          />
        )}

        {load.state === 'ready' && items.length === 0 && (
          <EmptyState
            icon="clock"
            title="No programmes yet"
            text={
              canEdit
                ? 'Add the regular timings, such as morning aarti or evening satsang.'
                : 'Programmes added by editors will appear here.'
            }
            action={addButton}
          />
        )}

        {items.length > 0 && (
          <ul className="space-y-3">
            {items.map((s) => {
              const busy = pendingId === s.id;
              const translations = [s.title.hi && 'Hindi', s.title.te && 'Telugu'].filter(Boolean);
              return (
                <li key={s.id}>
                  <Card className="p-5 sm:p-6" aria-busy={busy || undefined}>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-5">
                      <div className="flex items-center justify-between gap-3 sm:w-40 sm:shrink-0 sm:flex-col sm:items-start sm:justify-start sm:gap-1">
                        <p className="text-primary-800 font-semibold whitespace-nowrap">
                          {formatTimeRange(s)}
                        </p>
                        <p className="text-sand-600 text-sm">{formatDays(s.daysOfWeek)}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-secondary-900 min-w-0 font-serif text-xl leading-snug font-semibold break-words">
                            {s.title.en}
                          </h3>
                          <Badge {...publishStatusStyle[s.status]} />
                        </div>
                        {s.description?.en && (
                          <p className="text-sand-700 mt-1 line-clamp-2 break-words">
                            {s.description.en}
                          </p>
                        )}
                        <p className="text-sand-500 mt-2 text-xs">
                          Order {s.sortOrder}
                          {translations.length > 0 && ` · Also in ${translations.join(' and ')}`}
                        </p>
                      </div>
                    </div>

                    {canEdit && (
                      <ItemActions
                        status={s.status}
                        busy={busy}
                        onEdit={() => {
                          setNotice(null);
                          setEditing(s);
                        }}
                        onSetStatus={(status, done) => void setStatus(s, status, done)}
                        onDelete={() => {
                          setDeleteError(null);
                          setDeleting(s);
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
        title={editing === 'new' ? 'Add programme' : 'Edit programme'}
        className="max-w-2xl"
      >
        <ScheduleForm
          // Remount per item so the form never shows another item's values.
          key={editing === 'new' ? 'new' : editing?.id}
          entry={editing === 'new' ? null : editing}
          defaultSortOrder={nextSortOrder}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      </Dialog>

      <ConfirmDeleteDialog
        title="Delete programme?"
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
