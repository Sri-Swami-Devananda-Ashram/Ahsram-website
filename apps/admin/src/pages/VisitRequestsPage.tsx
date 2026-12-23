import { useI18n } from '@ashram/i18n';
import type { AdminUser, VisitRequest, VisitStatus } from '@ashram/types';
import { Button, Card, Icon, buttonClasses, cn } from '@ashram/ui';
import { useState, type ReactNode } from 'react';
import { useRouteLoaderData } from 'react-router';
import { Dialog } from '../components/Dialog';
import {
  Badge,
  EmptyState,
  LoadError,
  LoadingList,
  NoticeBanner,
  type Notice,
} from '../components/ListParts';
import { ADMIN_NAV } from '../config/nav';
import { data } from '../lib/data';
import { formatIndiaTime } from '../lib/indiaTime';
import { canChangeVisitStatus, canDeleteVisitRequests } from '../lib/permissions';
import { useItemList } from '../lib/useItemList';
import { useNow } from '../lib/useNow';
import {
  VISIT_FILTERS,
  VISIT_STATUS_ACTIONS,
  formatVisitDate,
  formatVisitDateLong,
  indiaToday,
  matchesVisitFilter,
  relativeVisitDay,
  sortVisitRequests,
  visitDayMonth,
  visitStatusStyle,
  visitorsLabel,
  type VisitFilter,
} from '../lib/visitRequestState';

/** Module-level so useItemList does not reload on every render. */
const fetchVisitRequests = () => data.visitRequests.list();

const STATUS_NOTE = 'Changing the status does not notify the visitor. Please call or email them.';

function errorMessage(e: unknown, fallback: string) {
  return e instanceof Error ? e.message : fallback;
}

/** Only link addresses that look like a plain email, so visitor input cannot add mailto parameters. */
function mailtoHref(v: VisitRequest): string | null {
  const email = v.email?.trim();
  if (!email || !/^[^\s@?&#/:<>"]+@[^\s@?&#/:<>"]+\.[^\s@?&#/:<>"]+$/.test(email)) return null;
  const subject = `Your visit to the Ashram on ${formatVisitDateLong(v.visitDate)}`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}

/** Keeps digits and a leading +; no link when too few digits remain to be a number. */
function telHref(v: VisitRequest): string | null {
  const raw = v.phone.trim();
  if (!raw) return null;
  const digits = raw.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
  return digits.replace('+', '').length >= 6 ? `tel:${digits}` : null;
}

function StatusBadge({ status }: { status: VisitStatus }) {
  const s = visitStatusStyle[status];
  return <Badge label={s.label} className={s.className} />;
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-sand-600 text-sm">{label}</dt>
      <dd className="text-sand-900 min-w-0 [overflow-wrap:anywhere] break-words">{children}</dd>
    </div>
  );
}

/** /visits – requests sent through the public "Plan a Visit" form. */
export function VisitRequestsPage() {
  const { m } = useI18n();
  const purposeLabel = (v: VisitRequest) => m.planVisit.purposes[v.purpose] ?? v.purpose;
  const item = ADMIN_NAV.find((n) => n.path === '/visits');
  const { user } = useRouteLoaderData('admin') as { user: AdminUser };
  const canChange = canChangeVisitStatus(user);
  const canDelete = canDeleteVisitRequests(user);

  const { load, reload, replace, remove } = useItemList<VisitRequest>(
    fetchVisitRequests,
    'Could not load visit requests.',
  );
  // Refreshed every minute, so Upcoming and Past move over at midnight in India.
  const today = indiaToday(useNow());

  const [filter, setFilter] = useState<VisitFilter>('new');
  const [notice, setNotice] = useState<Notice | null>(null);
  /** Id of the open request; looked up in the list so it reflects updates. */
  const [openId, setOpenId] = useState<string | null>(null);
  /** The status being saved, so only that button shows "Saving…". */
  const [pendingStatus, setPendingStatus] = useState<VisitStatus | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionDone, setActionDone] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<VisitRequest | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const items = load.state === 'ready' ? load.items : [];
  const counts = Object.fromEntries(
    VISIT_FILTERS.map((f) => [
      f.id,
      items.filter((v) => matchesVisitFilter(f.id, v, today)).length,
    ]),
  ) as Record<VisitFilter, number>;
  const newCount = counts.new;
  const visible = sortVisitRequests(
    filter,
    items.filter((v) => matchesVisitFilter(filter, v, today)),
  );
  const opened = items.find((v) => v.id === openId) ?? null;
  const actionBusy = pendingStatus !== null;

  function openRequest(v: VisitRequest) {
    setActionError(null);
    setActionDone(null);
    setOpenId(v.id);
  }

  async function changeStatus(v: VisitRequest, status: VisitStatus, doneLabel: string) {
    setPendingStatus(status);
    setActionError(null);
    setActionDone(null);
    setNotice(null);
    try {
      // Sends only { status }; throws when no row changed, so success is never shown by mistake.
      await data.visitRequests.setStatus(v.id, status);
      replace({ ...v, status });
      const text = `Visit request from ${v.name} marked as ${doneLabel}.`;
      setActionDone(text);
      setNotice({ kind: 'success', text });
    } catch (e) {
      setActionError(errorMessage(e, 'Could not update the visit request.'));
    } finally {
      setPendingStatus(null);
    }
  }

  function askDelete(v: VisitRequest) {
    setDeleteError(null);
    setOpenId(null);
    setDeleting(v);
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    setNotice(null);
    try {
      await data.visitRequests.delete(deleting.id);
      remove(deleting.id);
      setNotice({ kind: 'success', text: `Visit request from ${deleting.name} deleted.` });
      setDeleting(null);
    } catch (e) {
      setDeleteError(errorMessage(e, 'Could not delete the visit request.'));
    } finally {
      setDeleteBusy(false);
    }
  }

  const emptyText: Record<VisitFilter, { title: string; text: string }> = {
    new: {
      title: 'No new visit requests',
      text:
        items.length > 0
          ? 'Every request has been confirmed, declined or marked as done.'
          : 'Requests sent through the website’s Plan a Visit form will appear here.',
    },
    upcoming: {
      title: 'No upcoming visits',
      text: 'Confirmed visits from today onwards will appear here.',
    },
    past: {
      title: 'No past visits',
      text: 'Requests whose visit date has passed will appear here.',
    },
    all: {
      title: 'No visit requests yet',
      text: 'Requests sent through the website’s Plan a Visit form will appear here.',
    },
  };

  const mailto = opened && mailtoHref(opened);
  const tel = opened && telHref(opened);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl sm:text-4xl">{item?.label ?? 'Visit Requests'}</h1>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-sand-700 max-w-xl">
          Requests sent by visitors through the website’s Plan a Visit form. Dates are the visitor’s
          chosen day; times are India time (IST).
        </p>
        {load.state === 'ready' && (
          <p className="text-sand-900 shrink-0 text-sm font-semibold" aria-live="polite">
            {newCount === 0
              ? 'No new requests'
              : `${newCount} new ${newCount === 1 ? 'request' : 'requests'}`}
          </p>
        )}
      </div>

      {!canChange && (
        <p className="text-sand-600 mt-3 text-sm">
          Only editors and super admins can change the status of a request.
        </p>
      )}

      {/* Filters */}
      <div role="group" aria-label="Show visit requests" className="mt-5 flex flex-wrap gap-2">
        {VISIT_FILTERS.map((f) => {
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

      {notice && <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />}

      <div className="mt-5">
        {load.state === 'loading' && <LoadingList label="Loading visit requests" />}

        {load.state === 'error' && (
          <LoadError
            title="Visit requests could not be loaded"
            message={load.message}
            onRetry={reload}
          />
        )}

        {load.state === 'ready' && visible.length === 0 && (
          <EmptyState
            icon="users"
            title={emptyText[filter].title}
            text={emptyText[filter].text}
            action={
              filter !== 'all' && items.length > 0 ? (
                <Button variant="outline" size="sm" onClick={() => setFilter('all')}>
                  Show all requests
                </Button>
              ) : undefined
            }
          />
        )}

        {load.state === 'ready' && visible.length > 0 && (
          <ul className="space-y-3">
            {visible.map((v) => {
              const { day, month } = visitDayMonth(v.visitDate);
              const relative = relativeVisitDay(v.visitDate, today);
              const isNew = v.status === 'new';
              return (
                <li key={v.id}>
                  <Card
                    className={cn(
                      'p-0 transition-shadow hover:shadow-md sm:p-0',
                      isNew && 'border-primary-200',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => openRequest(v)}
                      className="focus-visible:ring-primary-600 flex w-full items-center gap-3 rounded-2xl p-4 text-left focus-visible:ring-2 focus-visible:outline-none sm:gap-4 sm:p-5"
                    >
                      <span
                        aria-hidden="true"
                        className="bg-accent-50 text-accent-800 flex size-12 shrink-0 flex-col items-center justify-center rounded-lg sm:size-14"
                      >
                        <span className="text-lg leading-none font-bold sm:text-xl">{day}</span>
                        <span className="text-xs font-semibold uppercase">{month}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-3">
                          <span
                            className={cn(
                              'text-sand-900 min-w-0 truncate',
                              isNew ? 'font-semibold' : 'font-medium',
                            )}
                          >
                            {v.name}
                          </span>
                          <StatusBadge status={v.status} />
                        </span>
                        <span className="text-sand-700 mt-0.5 block text-sm">
                          <time dateTime={v.visitDate}>{formatVisitDate(v.visitDate)}</time>
                          {relative && <span className="text-sand-500"> · {relative}</span>}
                        </span>
                        <span className="text-sand-600 block truncate text-sm">
                          {visitorsLabel(v.visitors)} · {purposeLabel(v)}
                        </span>
                      </span>
                    </button>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Request detail */}
      <Dialog
        open={opened !== null}
        onClose={() => !actionBusy && setOpenId(null)}
        title="Visit request"
        className="max-w-2xl"
      >
        {opened && (
          <>
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="text-sand-900 text-lg font-semibold break-words">{opened.name}</p>
                <StatusBadge status={opened.status} />
                <p className="text-sand-600 w-full text-sm">
                  Received{' '}
                  <time dateTime={opened.createdAt}>{formatIndiaTime(opened.createdAt)}</time>
                </p>
              </div>

              <dl className="space-y-3">
                <DetailRow label="Visit date">
                  <time dateTime={opened.visitDate}>{formatVisitDateLong(opened.visitDate)}</time>
                  {relativeVisitDay(opened.visitDate, today) && (
                    <span className="text-sand-600">
                      {' '}
                      · {relativeVisitDay(opened.visitDate, today)}
                    </span>
                  )}
                </DetailRow>
                <DetailRow label="Number of visitors">{opened.visitors}</DetailRow>
                <DetailRow label="Purpose">{purposeLabel(opened)}</DetailRow>
                <DetailRow label="Phone">
                  {tel ? (
                    <a href={tel} className="text-primary-700 hover:text-primary-800 underline">
                      {opened.phone}
                    </a>
                  ) : (
                    opened.phone
                  )}
                </DetailRow>
                <DetailRow label="Email">
                  {!opened.email ? (
                    <span className="text-sand-600">No email given</span>
                  ) : mailto ? (
                    <a href={mailto} className="text-primary-700 hover:text-primary-800 underline">
                      {opened.email}
                    </a>
                  ) : (
                    opened.email
                  )}
                </DetailRow>
              </dl>

              <div>
                <p className="text-sand-600 text-sm">Message</p>
                {/* Plain text only: React escapes it, and line breaks are kept by pre-wrap. */}
                <div className="bg-sand-50 border-sand-200 mt-1.5 rounded-xl border px-4 py-3">
                  {opened.message ? (
                    <p className="text-sand-900 break-words whitespace-pre-wrap">
                      {opened.message}
                    </p>
                  ) : (
                    <p className="text-sand-600">No message.</p>
                  )}
                </div>
              </div>

              {(tel || mailto) && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  {tel && (
                    <a href={tel} className={buttonClasses('primary', 'sm')}>
                      <Icon name="phone" className="size-4" />
                      Call
                    </a>
                  )}
                  {mailto && (
                    <a href={mailto} className={buttonClasses('outline', 'sm')}>
                      <Icon name="mail" className="size-4" />
                      Email
                    </a>
                  )}
                </div>
              )}

              {canChange && (
                <p className="border-accent-300 bg-accent-50 text-accent-900 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm">
                  <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
                  <span>{STATUS_NOTE}</span>
                </p>
              )}

              {actionDone && (
                <p
                  role="status"
                  className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900"
                >
                  <Icon name="check" className="mt-0.5 size-4 shrink-0" />
                  {actionDone}
                </p>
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

            {(canChange || canDelete) && (
              <div
                className={cn(
                  'border-sand-200 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:px-6',
                  !canDelete && 'sm:justify-end',
                )}
              >
                {canDelete && (
                  <Button
                    variant="ghost"
                    className="text-secondary-700 hover:bg-secondary-50 sm:mr-auto"
                    onClick={() => askDelete(opened)}
                    disabled={actionBusy}
                  >
                    Delete
                  </Button>
                )}
                {/* Reversed so Confirm sits on the right on wide screens and on top on phones
                    (the row is column-reverse there), with Delete apart at the other end. */}
                {canChange &&
                  [...VISIT_STATUS_ACTIONS]
                    .reverse()
                    .filter((a) => a.status !== opened.status)
                    .map((a) => (
                      <Button
                        key={a.status}
                        variant={a.variant}
                        onClick={() => void changeStatus(opened, a.status, a.done)}
                        disabled={actionBusy}
                      >
                        {a.status === 'confirmed' && <Icon name="check" className="size-4" />}
                        {pendingStatus === a.status ? 'Saving…' : a.label}
                      </Button>
                    ))}
              </div>
            )}
          </>
        )}
      </Dialog>

      {/* Delete confirmation (super admins only) */}
      <Dialog
        open={deleting !== null}
        onClose={() => !deleteBusy && setDeleting(null)}
        title="Delete visit request?"
      >
        <div className="space-y-3 px-5 py-5 sm:px-6">
          <p className="text-sand-800">
            The request from <span className="font-semibold break-words">{deleting?.name}</span>
            {deleting && <> for {formatVisitDate(deleting.visitDate)}</>} will be removed
            permanently. This cannot be undone.
          </p>
          {deleting && (deleting.status === 'new' || deleting.status === 'confirmed') && (
            <p className="text-sand-600 text-sm">
              To keep it for reference instead, mark it as done or declined.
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
