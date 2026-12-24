import type { PublishStatus } from '@ashram/types';
import { Button, Card, Icon, cn, type IconName } from '@ashram/ui';
import type { ReactNode } from 'react';
import { Dialog } from './Dialog';

/** List building blocks shared by the event and schedule tabs (same look as announcements). */

export type Notice = { kind: 'success' | 'error'; text: string };

export function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        className,
      )}
    >
      {label}
    </span>
  );
}

export function NoticeBanner({ notice, onDismiss }: { notice: Notice; onDismiss: () => void }) {
  return (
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
        onClick={onDismiss}
        aria-label="Dismiss"
        className="-m-1 rounded p-1 opacity-70 hover:opacity-100"
      >
        <Icon name="close" className="size-4" />
      </button>
    </div>
  );
}

export function LoadingList({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-3">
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

export function LoadError({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <Card role="alert" className="text-center">
      <Icon name="alert" className="text-secondary-700 mx-auto size-8" />
      <p className="text-sand-900 mt-3 font-semibold">{title}</p>
      <p className="text-sand-600 mt-1 text-sm">{message}</p>
      <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
        Try again
      </Button>
    </Card>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: IconName;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <Card className="text-center">
      <span className="bg-primary-50 text-primary-700 mx-auto inline-flex size-14 items-center justify-center rounded-full">
        <Icon name={icon} className="size-7" />
      </span>
      <p className="text-sand-900 mt-4 text-lg font-semibold">{title}</p>
      <p className="text-sand-600 mt-1 text-sm">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

/** Edit / publish-unpublish / archive / delete row at the bottom of an item card. */
export function ItemActions({
  status,
  busy,
  onEdit,
  onSetStatus,
  onDelete,
}: {
  status: PublishStatus;
  busy: boolean;
  onEdit: () => void;
  onSetStatus: (status: PublishStatus, done: string) => void;
  onDelete: () => void;
}) {
  return (
    <div className="border-sand-200 mt-4 flex flex-wrap gap-2 border-t pt-4">
      <Button size="sm" variant="outline" onClick={onEdit} disabled={busy}>
        <Icon name="edit" className="size-4" />
        Edit
      </Button>
      {status === 'published' ? (
        <Button
          size="sm"
          variant="outline"
          onClick={() => onSetStatus('draft', 'unpublished')}
          disabled={busy}
        >
          Unpublish
        </Button>
      ) : (
        <Button size="sm" onClick={() => onSetStatus('published', 'published')} disabled={busy}>
          Publish
        </Button>
      )}
      {status !== 'archived' && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onSetStatus('archived', 'archived')}
          disabled={busy}
        >
          Archive
        </Button>
      )}
      <Button
        size="sm"
        variant="ghost"
        className="text-secondary-700 hover:bg-secondary-50 sm:ml-auto"
        onClick={onDelete}
        disabled={busy}
      >
        Delete
      </Button>
    </div>
  );
}

export function ConfirmDeleteDialog({
  title,
  itemName,
  showArchiveHint,
  busy,
  error,
  onCancel,
  onConfirm,
}: {
  title: string;
  /** null = closed. */
  itemName: string | null;
  showArchiveHint: boolean;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={itemName !== null} onClose={() => !busy && onCancel()} title={title}>
      <div className="space-y-3 px-5 py-5 sm:px-6">
        <p className="text-sand-800">
          “<span className="font-semibold break-words">{itemName}</span>” will be removed
          permanently. This cannot be undone.
        </p>
        {showArchiveHint && (
          <p className="text-sand-600 text-sm">To keep it for reference instead, choose Archive.</p>
        )}
        {error && (
          <p
            role="alert"
            className="border-secondary-200 bg-secondary-50 text-secondary-800 rounded-lg border px-3.5 py-2.5 text-sm"
          >
            {error}
          </p>
        )}
      </div>
      <div className="border-sand-200 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <Button variant="ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button
          className="bg-secondary-700 hover:bg-secondary-800 text-white"
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? 'Deleting…' : 'Delete'}
        </Button>
      </div>
    </Dialog>
  );
}
