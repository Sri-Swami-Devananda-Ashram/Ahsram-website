import type { AnnouncementInput } from '@ashram/data';
import type { AdminUser, Announcement, PublishStatus } from '@ashram/types';
import { Button, Card, Icon, cn } from '@ashram/ui';
import { useEffect, useState } from 'react';
import { useRouteLoaderData } from 'react-router';
import { data } from '../../lib/data';
import { announcementState, announcementStateStyle } from '../../lib/announcementState';
import { formatIndiaTime } from '../../lib/indiaTime';
import { canEditContent } from '../../lib/permissions';
import { Dialog } from '../Dialog';
import { AnnouncementForm } from './AnnouncementForm';

type Load =
  | { state: 'loading' }
  | { state: 'error'; message: string }
  | { state: 'ready'; items: Announcement[] };

type Notice = { kind: 'success' | 'error'; text: string };

function errorMessage(e: unknown, fallback: string) {
  return e instanceof Error ? e.message : fallback;
}

async function fetchAnnouncements(): Promise<Load> {
  try {
    return { state: 'ready', items: await data.content.listAnnouncements() };
  } catch (e) {
    return { state: 'error', message: errorMessage(e, 'Could not load announcements.') };
  }
}

/** Note shown after a save when a published item is not actually visible. */
function visibilityNote(a: Announcement): string {
  const state = announcementState(a);
  if (state === 'scheduled') return ` It will appear on ${formatIndiaTime(a.publishFrom!)}.`;
  if (state === 'expired') return ' Its end date has passed, so it is not shown on the website.';
  return '';
}

function StateBadge({ announcement }: { announcement: Announcement }) {
  const s = announcementStateStyle[announcementState(announcement)];
  return (
    <span
      className={cn(
        'inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        s.className,
      )}
    >
      {s.label}
    </span>
  );
}

function Dates({ a }: { a: Announcement }) {
  if (!a.publishFrom && !a.publishUntil) {
    return <span>No date limits</span>;
  }
  return (
    <>
      {a.publishFrom && <span>From {formatIndiaTime(a.publishFrom)}</span>}
      {a.publishFrom && a.publishUntil && <span aria-hidden="true"> · </span>}
      {a.publishUntil && <span>Until {formatIndiaTime(a.publishUntil)}</span>}
    </>
  );
}

function LoadingList() {
  return (
    <div role="status" aria-label="Loading announcements" className="space-y-3">
      {[0, 1, 2].map((i) => (
        <Card key={i} className="animate-pulse p-5 sm:p-6">
          <div className="bg-sand-200 h-5 w-2/3 rounded" />
          <div className="bg-sand-100 mt-3 h-4 w-full rounded" />
          <div className="bg-sand-100 mt-2 h-4 w-1/2 rounded" />
        </Card>
      ))}
    </div>
  );
}

export function AnnouncementsTab() {
  const { user } = useRouteLoaderData('admin') as { user: AdminUser };
  const canEdit = canEditContent(user);

  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [notice, setNotice] = useState<Notice | null>(null);
  /** Announcement being edited; 'new' for the add form. */
  const [editing, setEditing] = useState<Announcement | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Announcement | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  /** Row with a status change in progress. */
  const [pendingId, setPendingId] = useState<string | null>(null);

  // Initial state is already 'loading'.
  useEffect(() => {
    let ignore = false;
    void fetchAnnouncements().then((result) => {
      if (!ignore) setLoad(result);
    });
    return () => {
      ignore = true;
    };
  }, []);

  function reload() {
    setLoad({ state: 'loading' });
    void fetchAnnouncements().then(setLoad);
  }

  function replaceItem(updated: Announcement) {
    setLoad((l) =>
      l.state === 'ready'
        ? { ...l, items: l.items.map((a) => (a.id === updated.id ? updated : a)) }
        : l,
    );
  }

  async function save(input: AnnouncementInput) {
    if (editing === 'new') {
      const created = await data.content.createAnnouncement(input);
      setLoad((l) => (l.state === 'ready' ? { ...l, items: [created, ...l.items] } : l));
      setNotice({ kind: 'success', text: `Announcement added.${visibilityNote(created)}` });
    } else if (editing) {
      const updated = await data.content.updateAnnouncement(editing.id, input);
      replaceItem(updated);
      setNotice({ kind: 'success', text: `Changes saved.${visibilityNote(updated)}` });
    }
    setEditing(null);
  }

  async function setStatus(a: Announcement, status: PublishStatus, done: string) {
    setPendingId(a.id);
    setNotice(null);
    try {
      const updated = await data.content.updateAnnouncement(a.id, { status });
      replaceItem(updated);
      setNotice({
        kind: 'success',
        text: `“${updated.title.en}” ${done}.${status === 'published' ? visibilityNote(updated) : ''}`,
      });
    } catch (e) {
      setNotice({ kind: 'error', text: errorMessage(e, 'Could not change the status.') });
    } finally {
      setPendingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await data.content.deleteAnnouncement(deleting.id);
      setLoad((l) =>
        l.state === 'ready' ? { ...l, items: l.items.filter((a) => a.id !== deleting.id) } : l,
      );
      setNotice({ kind: 'success', text: `“${deleting.title.en}” deleted.` });
      setDeleting(null);
    } catch (e) {
      setDeleteError(errorMessage(e, 'Could not delete the announcement.'));
    } finally {
      setDeleteBusy(false);
    }
  }

  const addButton = canEdit && (
    <Button size="sm" onClick={() => setEditing('new')} className="shrink-0">
      <Icon name="plus" className="size-4" />
      Add announcement
    </Button>
  );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-sand-700 max-w-xl">
          Short notices shown on the website. Published items appear only between their{' '}
          <span className="whitespace-nowrap">“from” and “until”</span> dates.
        </p>
        {load.state === 'ready' && load.items.length > 0 && addButton}
      </div>

      {!canEdit && (
        <p className="text-sand-600 mt-3 text-sm">
          You can view announcements. Only editors and super admins can change them.
        </p>
      )}

      {notice && (
        <div
          role={notice.kind === 'error' ? 'alert' : 'status'}
          className={cn(
            'mt-5 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm',
            notice.kind === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-secondary-200 bg-secondary-50 text-secondary-800',
          )}
        >
          <Icon
            name={notice.kind === 'success' ? 'check' : 'alert'}
            className="mt-0.5 size-4 shrink-0"
          />
          <p className="flex-1">{notice.text}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss"
            className="-m-1 rounded p-1 opacity-70 hover:opacity-100"
          >
            <Icon name="close" className="size-4" />
          </button>
        </div>
      )}

      <div className="mt-5">
        {load.state === 'loading' && <LoadingList />}

        {load.state === 'error' && (
          <Card role="alert" className="text-center">
            <Icon name="alert" className="text-secondary-700 mx-auto size-8" />
            <p className="text-sand-900 mt-3 font-semibold">Announcements could not be loaded</p>
            <p className="text-sand-600 mt-1 text-sm">{load.message}</p>
            <Button variant="outline" size="sm" className="mt-5" onClick={reload}>
              Try again
            </Button>
          </Card>
        )}

        {load.state === 'ready' && load.items.length === 0 && (
          <Card className="text-center">
            <span className="bg-primary-50 text-primary-700 mx-auto inline-flex size-14 items-center justify-center rounded-full">
              <Icon name="megaphone" className="size-7" />
            </span>
            <p className="text-sand-900 mt-4 text-lg font-semibold">No announcements yet</p>
            <p className="text-sand-600 mt-1 text-sm">
              {canEdit
                ? 'Add one to let visitors know about upcoming news or changes.'
                : 'Announcements added by editors will appear here.'}
            </p>
            {addButton && <div className="mt-5">{addButton}</div>}
          </Card>
        )}

        {load.state === 'ready' && load.items.length > 0 && (
          <ul className="space-y-3">
            {load.items.map((a) => {
              const busy = pendingId === a.id;
              const translations = [a.title.hi && 'Hindi', a.title.te && 'Telugu'].filter(Boolean);
              return (
                <li key={a.id}>
                  <Card className="p-5 sm:p-6" aria-busy={busy || undefined}>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-secondary-900 min-w-0 font-serif text-xl leading-snug font-semibold break-words">
                        {a.title.en}
                      </h3>
                      <StateBadge announcement={a} />
                    </div>
                    {a.body.en && (
                      <p className="text-sand-700 mt-2 line-clamp-2 break-words">{a.body.en}</p>
                    )}
                    <p className="text-sand-600 mt-3 flex flex-wrap items-center gap-x-1 text-sm">
                      <Icon name="clock" className="mr-1 size-4 shrink-0" />
                      <Dates a={a} />
                    </p>
                    {translations.length > 0 && (
                      <p className="text-sand-600 mt-1 text-sm">
                        Also in {translations.join(' and ')}
                      </p>
                    )}

                    {canEdit && (
                      <div className="border-sand-200 mt-4 flex flex-wrap gap-2 border-t pt-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditing(a)}
                          disabled={busy}
                        >
                          <Icon name="edit" className="size-4" />
                          Edit
                        </Button>
                        {a.status === 'published' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void setStatus(a, 'draft', 'unpublished')}
                            disabled={busy}
                          >
                            Unpublish
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => void setStatus(a, 'published', 'published')}
                            disabled={busy}
                          >
                            Publish
                          </Button>
                        )}
                        {a.status !== 'archived' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => void setStatus(a, 'archived', 'archived')}
                            disabled={busy}
                          >
                            Archive
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-secondary-700 hover:bg-secondary-50 sm:ml-auto"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleting(a);
                          }}
                          disabled={busy}
                        >
                          Delete
                        </Button>
                      </div>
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
        title={editing === 'new' ? 'Add announcement' : 'Edit announcement'}
        className="max-w-2xl"
      >
        <AnnouncementForm
          // Remount per item so the form never shows another item's values.
          key={editing === 'new' ? 'new' : editing?.id}
          announcement={editing === 'new' ? null : editing}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      </Dialog>

      <Dialog
        open={deleting !== null}
        onClose={() => !deleteBusy && setDeleting(null)}
        title="Delete announcement?"
      >
        <div className="space-y-3 px-5 py-5 sm:px-6">
          <p className="text-sand-800">
            “<span className="font-semibold">{deleting?.title.en}</span>” will be removed
            permanently. This cannot be undone.
          </p>
          {deleting?.status !== 'archived' && (
            <p className="text-sand-600 text-sm">
              To keep it for reference instead, choose Archive.
            </p>
          )}
          {deleteError && (
            <p
              role="alert"
              className="border-secondary-200 bg-secondary-50 text-secondary-800 rounded-lg border px-3.5 py-2.5 text-sm"
            >
              {deleteError}
            </p>
          )}
        </div>
        <div className="border-sand-200 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="ghost" onClick={() => setDeleting(null)} disabled={deleteBusy}>
            Cancel
          </Button>
          <Button
            className="bg-secondary-700 hover:bg-secondary-800 text-white"
            onClick={() => void confirmDelete()}
            disabled={deleteBusy}
          >
            {deleteBusy ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
