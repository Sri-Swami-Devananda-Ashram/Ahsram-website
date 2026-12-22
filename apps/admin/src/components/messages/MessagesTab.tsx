import type { AdminUser, Enquiry } from '@ashram/types';
import { Button, Card, Icon, buttonClasses, cn } from '@ashram/ui';
import { useEffect, useState } from 'react';
import { useRouteLoaderData } from 'react-router';
import { data } from '../../lib/data';
import { formatIndiaDate, formatIndiaTime } from '../../lib/indiaTime';
import { canManageMessages } from '../../lib/permissions';
import { Dialog } from '../Dialog';

type Load =
  { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; items: Enquiry[] };

type Notice = { kind: 'success' | 'error'; text: string };

type Filter = 'new' | 'handled' | 'all';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'handled', label: 'Handled' },
  { id: 'all', label: 'All' },
];

function errorMessage(e: unknown, fallback: string) {
  return e instanceof Error ? e.message : fallback;
}

async function fetchMessages(): Promise<Load> {
  try {
    return { state: 'ready', items: await data.enquiries.list() };
  } catch (e) {
    return { state: 'error', message: errorMessage(e, 'Could not load messages.') };
  }
}

function matches(filter: Filter, m: Enquiry) {
  return filter === 'all' || (filter === 'new' ? !m.handled : m.handled);
}

function subjectOf(m: Enquiry) {
  return m.subject.trim() || '(No subject)';
}

/** Only link addresses that look like a plain email, so visitor input cannot add mailto parameters. */
function mailtoHref(m: Enquiry): string | null {
  const email = m.email?.trim();
  if (!email || !/^[^\s@?&#/:<>"]+@[^\s@?&#/:<>"]+\.[^\s@?&#/:<>"]+$/.test(email)) return null;
  return `mailto:${email}?subject=${encodeURIComponent(`Re: ${subjectOf(m)}`)}`;
}

/** Keeps digits and a leading +; no link when too few digits remain to be a number. */
function telHref(m: Enquiry): string | null {
  const raw = m.phone?.trim();
  if (!raw) return null;
  const digits = raw.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
  return digits.replace('+', '').length >= 6 ? `tel:${digits}` : null;
}

function NewLabel() {
  return (
    <span className="border-primary-200 bg-primary-50 text-primary-800 inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold">
      New
    </span>
  );
}

function LoadingList() {
  return (
    <div role="status" aria-label="Loading messages" className="space-y-3">
      {[0, 1, 2].map((i) => (
        <Card key={i} className="animate-pulse p-4 sm:p-5">
          <div className="bg-sand-200 h-5 w-1/3 rounded" />
          <div className="bg-sand-100 mt-3 h-4 w-2/3 rounded" />
        </Card>
      ))}
    </div>
  );
}

function ContactRow({
  icon,
  label,
  value,
  href,
}: {
  icon: 'mail' | 'phone';
  label: string;
  value?: string;
  href: string | null;
}) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd className="flex items-start gap-3">
        <Icon name={icon} className="text-sand-600 mt-0.5 size-4 shrink-0" />
        <span className="min-w-0 [overflow-wrap:anywhere] break-words">
          {!value ? (
            <span className="text-sand-600">No {label.toLowerCase()} given</span>
          ) : href ? (
            <a href={href} className="text-primary-700 hover:text-primary-800 underline">
              {value}
            </a>
          ) : (
            <span className="text-sand-900">{value}</span>
          )}
        </span>
      </dd>
    </div>
  );
}

export function MessagesTab() {
  const { user } = useRouteLoaderData('admin') as { user: AdminUser };
  const canManage = canManageMessages(user);

  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [filter, setFilter] = useState<Filter>('new');
  const [notice, setNotice] = useState<Notice | null>(null);
  /** Id of the open message; looked up in the list so it reflects updates. */
  const [openId, setOpenId] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Enquiry | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Initial state is already 'loading'.
  useEffect(() => {
    let ignore = false;
    void fetchMessages().then((result) => {
      if (!ignore) setLoad(result);
    });
    return () => {
      ignore = true;
    };
  }, []);

  function reload() {
    setLoad({ state: 'loading' });
    void fetchMessages().then(setLoad);
  }

  const items = load.state === 'ready' ? load.items : [];
  const newCount = items.filter((m) => !m.handled).length;
  const counts: Record<Filter, number> = {
    new: newCount,
    handled: items.length - newCount,
    all: items.length,
  };
  const visible = items.filter((m) => matches(filter, m));
  const opened = items.find((m) => m.id === openId) ?? null;

  function openMessage(m: Enquiry) {
    setActionError(null);
    setOpenId(m.id);
  }

  async function setHandled(m: Enquiry, handled: boolean) {
    setActionBusy(true);
    setActionError(null);
    setNotice(null);
    try {
      await data.enquiries.setHandled(m.id, handled);
      const updatedAt = new Date().toISOString();
      setLoad((l) =>
        l.state === 'ready'
          ? { ...l, items: l.items.map((x) => (x.id === m.id ? { ...x, handled, updatedAt } : x)) }
          : l,
      );
      setNotice({
        kind: 'success',
        text: `Message from ${m.name} marked as ${handled ? 'handled' : 'new'}.`,
      });
      setOpenId(null);
    } catch (e) {
      setActionError(errorMessage(e, 'Could not update the message.'));
    } finally {
      setActionBusy(false);
    }
  }

  function askDelete(m: Enquiry) {
    setDeleteError(null);
    setOpenId(null);
    setDeleting(m);
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await data.enquiries.delete(deleting.id);
      setLoad((l) =>
        l.state === 'ready' ? { ...l, items: l.items.filter((m) => m.id !== deleting.id) } : l,
      );
      setNotice({ kind: 'success', text: `Message from ${deleting.name} deleted.` });
      setDeleting(null);
    } catch (e) {
      setDeleteError(errorMessage(e, 'Could not delete the message.'));
    } finally {
      setDeleteBusy(false);
    }
  }

  const emptyText: Record<Filter, { title: string; hint: string }> = {
    new: {
      title: 'No new messages',
      hint:
        items.length > 0
          ? 'All messages have been handled.'
          : 'New messages from the website’s contact form will appear here.',
    },
    handled: {
      title: 'No handled messages',
      hint: 'Messages you mark as handled will appear here.',
    },
    all: {
      title: 'No messages yet',
      hint: 'Messages sent through the website’s contact form will appear here.',
    },
  };

  const mailto = opened && mailtoHref(opened);
  const tel = opened && telHref(opened);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-sand-700 max-w-xl">
          Messages sent by visitors through the website’s contact form.
        </p>
        {load.state === 'ready' && (
          <p className="text-sand-900 shrink-0 text-sm font-semibold" aria-live="polite">
            {newCount === 0
              ? 'No new messages'
              : `${newCount} new ${newCount === 1 ? 'message' : 'messages'}`}
          </p>
        )}
      </div>

      {!canManage && (
        <p className="text-sand-600 mt-3 text-sm">
          Only editors and super admins can read and manage messages.
        </p>
      )}

      {/* Filters */}
      <div role="group" aria-label="Show messages" className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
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
              {load.state === 'ready' && (
                <span
                  className={cn(
                    'min-w-5 rounded-full px-1.5 text-xs',
                    selected ? 'bg-primary-600 text-white' : 'bg-sand-200 text-sand-700',
                  )}
                >
                  {counts[f.id]}
                </span>
              )}
            </button>
          );
        })}
      </div>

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
            <p className="text-sand-900 mt-3 font-semibold">Messages could not be loaded</p>
            <p className="text-sand-600 mt-1 text-sm">{load.message}</p>
            <Button variant="outline" size="sm" className="mt-5" onClick={reload}>
              Try again
            </Button>
          </Card>
        )}

        {load.state === 'ready' && visible.length === 0 && (
          <Card className="text-center">
            <span className="bg-primary-50 text-primary-700 mx-auto inline-flex size-14 items-center justify-center rounded-full">
              <Icon name="inbox" className="size-7" />
            </span>
            <p className="text-sand-900 mt-4 text-lg font-semibold">{emptyText[filter].title}</p>
            <p className="text-sand-600 mt-1 text-sm">{emptyText[filter].hint}</p>
            {filter !== 'all' && items.length > 0 && (
              <Button variant="outline" size="sm" className="mt-5" onClick={() => setFilter('all')}>
                Show all messages
              </Button>
            )}
          </Card>
        )}

        {load.state === 'ready' && visible.length > 0 && (
          <ul className="space-y-3">
            {visible.map((m) => (
              <li key={m.id}>
                <Card
                  className={cn(
                    'p-0 transition-shadow hover:shadow-md sm:p-0',
                    !m.handled && 'border-primary-200',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => openMessage(m)}
                    className="focus-visible:ring-primary-600 block w-full rounded-2xl p-4 text-left focus-visible:ring-2 focus-visible:outline-none sm:p-5"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span
                        className={cn(
                          'text-sand-900 min-w-0 truncate',
                          m.handled ? 'font-medium' : 'font-semibold',
                        )}
                      >
                        {m.name}
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        {!m.handled && <NewLabel />}
                        <time
                          dateTime={m.createdAt}
                          title={formatIndiaTime(m.createdAt)}
                          className="text-sand-600 text-sm whitespace-nowrap"
                        >
                          {formatIndiaDate(m.createdAt)}
                        </time>
                      </span>
                    </span>
                    <span
                      className={cn(
                        'mt-1 block truncate',
                        m.handled ? 'text-sand-600' : 'text-secondary-900',
                      )}
                    >
                      {subjectOf(m)}
                    </span>
                  </button>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Message detail */}
      <Dialog
        open={opened !== null}
        onClose={() => !actionBusy && setOpenId(null)}
        title={opened ? subjectOf(opened) : 'Message'}
        className="max-w-2xl"
      >
        {opened && (
          <>
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="text-sand-900 font-semibold break-words">{opened.name}</p>
                {!opened.handled && <NewLabel />}
                <p className="text-sand-600 w-full text-sm">
                  Received {formatIndiaTime(opened.createdAt)}
                </p>
              </div>

              <dl className="space-y-2 text-sm">
                <ContactRow icon="mail" label="Email" value={opened.email} href={mailto} />
                <ContactRow icon="phone" label="Phone" value={opened.phone} href={tel} />
              </dl>

              {/* Plain text only: React escapes it, and line breaks are kept by pre-wrap. */}
              <div className="bg-sand-50 border-sand-200 rounded-xl border px-4 py-3">
                <p className="text-sand-900 break-words whitespace-pre-wrap">{opened.message}</p>
              </div>

              {(mailto || tel) && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  {mailto && (
                    <a href={mailto} className={buttonClasses('primary', 'sm')}>
                      <Icon name="mail" className="size-4" />
                      Reply by email
                    </a>
                  )}
                  {tel && (
                    <a href={tel} className={buttonClasses('outline', 'sm')}>
                      <Icon name="phone" className="size-4" />
                      Call
                    </a>
                  )}
                </div>
              )}

              {actionError && (
                <p
                  role="alert"
                  className="border-secondary-200 bg-secondary-50 text-secondary-800 rounded-lg border px-3.5 py-2.5 text-sm"
                >
                  {actionError}
                </p>
              )}
            </div>

            {canManage && (
              <div className="border-sand-200 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                <Button
                  variant="ghost"
                  className="text-secondary-700 hover:bg-secondary-50 sm:mr-auto"
                  onClick={() => askDelete(opened)}
                  disabled={actionBusy}
                >
                  Delete
                </Button>
                {opened.handled ? (
                  <Button
                    variant="outline"
                    onClick={() => void setHandled(opened, false)}
                    disabled={actionBusy}
                  >
                    {actionBusy ? 'Saving…' : 'Mark as new'}
                  </Button>
                ) : (
                  <Button onClick={() => void setHandled(opened, true)} disabled={actionBusy}>
                    <Icon name="check" className="size-4" />
                    {actionBusy ? 'Saving…' : 'Mark as handled'}
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </Dialog>

      <Dialog
        open={deleting !== null}
        onClose={() => !deleteBusy && setDeleting(null)}
        title="Delete message?"
      >
        <div className="space-y-3 px-5 py-5 sm:px-6">
          <p className="text-sand-800">
            The message from <span className="font-semibold">{deleting?.name}</span> will be removed
            permanently. This cannot be undone.
          </p>
          {deleting && !deleting.handled && (
            <p className="text-sand-600 text-sm">
              To keep it for reference instead, mark it as handled.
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
