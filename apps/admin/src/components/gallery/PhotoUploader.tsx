import type { GalleryPhoto } from '@ashram/types';
import { Button, Icon, cn } from '@ashram/ui';
import { useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { data } from '../../lib/data';
import { errorMessage } from '../../lib/formValues';
import { ACCEPT, MAX_SIDE, fileProblem, formatBytes, prepareImage } from '../../lib/galleryImage';
import { photoCountLabel } from '../../lib/galleryState';

type ItemState = 'waiting' | 'preparing' | 'uploading' | 'done' | 'failed' | 'rejected';

interface QueueItem {
  key: string;
  file: File;
  state: ItemState;
  /** Error for failed / rejected; size of the prepared copy once known. */
  message?: string;
  detail?: string;
}

const STATE_LABEL: Record<ItemState, string> = {
  waiting: 'Waiting',
  preparing: 'Resizing…',
  uploading: 'Uploading…',
  done: 'Uploaded',
  failed: 'Failed',
  rejected: 'Cannot be used',
};

const isActive = (i: QueueItem) => i.state === 'preparing' || i.state === 'uploading';
const isPending = (i: QueueItem) => i.state === 'waiting' || isActive(i);
const isProblem = (i: QueueItem) => i.state === 'failed' || i.state === 'rejected';
const isFinished = (i: QueueItem) => i.state === 'done' || isProblem(i);

/** How long the "N photos added" message stays before the list closes. */
const CLOSE_DELAY_MS = 3000;

/**
 * Once nothing is left to upload and some files failed, only the failed ones stay
 * in the list, so they are easy to see and retry.
 */
function settle(list: QueueItem[]): QueueItem[] {
  if (list.some(isPending) || !list.some(isProblem)) return list;
  return list.filter((i) => i.state !== 'done');
}

/**
 * Upload area for one album. Files are prepared and uploaded one at a time (gentle on
 * phones and slow connections). A failed file never stops the others and can be retried.
 */
export function PhotoUploader({
  albumId,
  takeSortOrder,
  onUploaded,
}: {
  albumId: string;
  /** Next free position at the end of the album. */
  takeSortOrder: () => number;
  onUploaded: (photo: GalleryPhoto) => void;
}) {
  const inputId = useId();
  const [items, setItems] = useState<QueueItem[]>([]);
  const [dragOver, setDragOver] = useState(false);
  /** Photos added since the list was opened (failed ones that later succeed included). */
  const [added, setAdded] = useState(0);
  /** Last "N photos added" message, kept for screen readers after the list closes. */
  const [closedNotice, setClosedNotice] = useState('');
  /** Key of the file being worked on; guards against starting two at once. */
  const activeRef = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const busy = items.some(isActive);
  const next = items.find((i) => i.state === 'waiting');
  const pending = items.filter(isPending).length;
  const finished = items.filter(isFinished).length;
  const failed = items.filter((i) => i.state === 'failed').length;
  const problems = items.filter(isProblem).length;
  const allAdded = items.length > 0 && pending === 0 && problems === 0;

  const status =
    pending > 0
      ? `Uploading ${finished + 1} of ${items.length}…`
      : problems === 0
        ? `${photoCountLabel(added)} added`
        : added > 0
          ? `${photoCountLabel(added)} added, ${problems} could not be added`
          : `${photoCountLabel(problems)} could not be added`;

  function update(key: string, changes: Partial<QueueItem>) {
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...changes } : i)));
  }

  async function run(item: QueueItem) {
    activeRef.current = item.key;
    update(item.key, { state: 'preparing', message: undefined, detail: undefined });
    let result: Partial<QueueItem>;
    let photo: GalleryPhoto | null = null;
    try {
      const image = await prepareImage(item.file);
      update(item.key, {
        state: 'uploading',
        detail: `${image.width} × ${image.height} px, ${formatBytes(image.blob.size)}`,
      });
      photo = await data.gallery.uploadPhoto(albumId, image, takeSortOrder());
      result = { state: 'done' };
    } catch (err) {
      result = { state: 'failed', message: errorMessage(err, 'The photo could not be uploaded.') };
    }
    // Clear the guard before the state change that lets the next file start.
    activeRef.current = null;
    if (photo) setAdded((n) => n + 1);
    setItems((list) => settle(list.map((i) => (i.key === item.key ? { ...i, ...result } : i))));
    if (photo) onUploaded(photo);
  }

  useEffect(() => {
    if (!busy && next && activeRef.current === null) void run(next);
    // run only reads the item passed in; restarting on its identity would double-start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy, next]);

  // Leaving the page would stop the uploads still waiting.
  useEffect(() => {
    if (pending === 0) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [pending]);

  // Every file went up: show "N photos added" briefly, then close the list.
  // Adding files meanwhile makes allAdded false, which cancels this.
  useEffect(() => {
    if (!allAdded) return;
    const notice = `${photoCountLabel(added)} added`;
    const timer = window.setTimeout(() => {
      // Keep keyboard focus on the page when the button holding it disappears.
      if (listRef.current?.contains(document.activeElement)) inputRef.current?.focus();
      setClosedNotice(notice);
      // Only finished uploads are removed, so no file can be lost here.
      setItems((list) => list.filter((i) => i.state !== 'done'));
    }, CLOSE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [allAdded, added]);

  function addFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    // A new batch after everything went up starts a fresh count.
    if (items.every((i) => i.state === 'done')) setAdded(0);
    setClosedNotice('');
    const newItems = Array.from(files).map((file): QueueItem => {
      const problem = fileProblem(file);
      return {
        key: crypto.randomUUID(),
        file,
        state: problem ? 'rejected' : 'waiting',
        message: problem ?? undefined,
      };
    });
    setItems((list) => {
      // Uploads already finished and reported leave the list; failed ones stay for retry.
      const kept = list.some(isPending) ? list : list.filter((i) => i.state !== 'done');
      return settle([...kept, ...newItems]);
    });
  }

  function retry(key?: string) {
    setItems((list) =>
      list.map((i) =>
        i.state === 'failed' && (key === undefined || i.key === key)
          ? { ...i, state: 'waiting', message: undefined }
          : i,
      ),
    );
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragOver(false);
    addFiles(e.dataTransfer.files);
  }

  return (
    <section aria-labelledby={`${inputId}-title`}>
      <h2 id={`${inputId}-title`} className="sr-only">
        Upload photos
      </h2>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={cn(
          'flex flex-col items-center rounded-2xl border-2 border-dashed px-5 py-7 text-center transition-colors',
          dragOver ? 'border-primary-600 bg-primary-50' : 'border-sand-300 bg-white/60',
        )}
      >
        <span className="bg-primary-50 text-primary-700 inline-flex size-12 items-center justify-center rounded-full">
          <Icon name="upload" className="size-6" />
        </span>
        <p className="text-sand-900 mt-3 font-semibold">
          <span className="hidden sm:inline">Drag photos here, or </span>
          <label
            htmlFor={inputId}
            className="text-primary-700 hover:text-primary-800 has-focus-visible:ring-primary-600/30 cursor-pointer rounded underline underline-offset-2 has-focus-visible:ring-2"
          >
            <span className="sm:hidden">Choose photos</span>
            <span className="hidden sm:inline">choose photos</span>
            <input
              ref={inputRef}
              id={inputId}
              aria-describedby={`${inputId}-privacy`}
              type="file"
              accept={ACCEPT}
              multiple
              className="sr-only"
              onChange={(e) => {
                addFiles(e.currentTarget.files);
                // Allows choosing the same file again after a failure.
                e.currentTarget.value = '';
              }}
            />
          </label>
        </p>
        <p className="text-sand-600 mt-1 text-sm">
          JPEG, PNG or WebP, up to 10 MB each. Several at once is fine.
        </p>
        <p className="text-sand-500 mt-1 text-xs">
          A smaller copy (at most {MAX_SIDE} px) is made on this device and uploaded instead of the
          original. Location and camera details are removed.
        </p>
        <p id={`${inputId}-privacy`} className="text-sand-800 mt-2 text-xs font-medium">
          Photos can be opened by anyone with the link. Do not upload ID cards or private
          documents.
        </p>
      </div>

      {/* Always present, so the last message stays readable after the list closes. */}
      <p role="status" className="sr-only">
        {items.length > 0 ? status : closedNotice}
      </p>

      {items.length > 0 && (
        <div ref={listRef} className="border-sand-200 mt-4 rounded-2xl border bg-white">
          <div className="border-sand-200 border-b px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Announced by the status above; hidden here so it is not read twice. */}
              <p className="text-sand-900 text-sm font-semibold" aria-hidden="true">
                {status}
              </p>
              <div className="flex gap-2">
                {failed > 0 && !busy && (
                  <Button size="sm" variant="outline" onClick={() => retry()}>
                    Retry failed
                  </Button>
                )}
                {pending === 0 && (
                  <Button size="sm" variant="ghost" onClick={() => setItems([])}>
                    Clear list
                  </Button>
                )}
              </div>
            </div>
            <div
              role="progressbar"
              aria-label="Upload progress"
              aria-valuemin={0}
              aria-valuemax={items.length}
              aria-valuenow={finished}
              className="bg-sand-200 mt-2 h-2 overflow-hidden rounded-full"
            >
              <div
                className="bg-primary-600 h-full rounded-full transition-[width]"
                style={{ width: `${(finished / items.length) * 100}%` }}
              />
            </div>
          </div>

          <ul className="divide-sand-200 max-h-80 divide-y overflow-y-auto">
            {items.map((i) => (
              <li key={i.key} className="flex items-start gap-3 px-4 py-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full',
                    i.state === 'done' && 'bg-emerald-100 text-emerald-700',
                    (i.state === 'failed' || i.state === 'rejected') &&
                      'bg-secondary-50 text-secondary-700',
                    isActive(i) && 'bg-primary-50 text-primary-700',
                    i.state === 'waiting' && 'bg-sand-100 text-sand-500',
                  )}
                >
                  {i.state === 'done' ? (
                    <Icon name="check" className="size-4" />
                  ) : i.state === 'failed' || i.state === 'rejected' ? (
                    <Icon name="alert" className="size-4" />
                  ) : isActive(i) ? (
                    <span className="border-primary-600 size-3.5 animate-spin rounded-full border-2 border-t-transparent" />
                  ) : (
                    <Icon name="clock" className="size-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sand-900 truncate text-sm font-medium" title={i.file.name}>
                    {i.file.name}
                  </p>
                  <p className="text-sand-600 text-xs">
                    <span className="font-semibold">{STATE_LABEL[i.state]}</span>
                    {' · '}
                    {i.detail ?? formatBytes(i.file.size)}
                  </p>
                  {i.message && (
                    <p className="text-secondary-800 mt-1 text-sm break-words">{i.message}</p>
                  )}
                </div>
                {i.state === 'failed' && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0"
                    onClick={() => retry(i.key)}
                    aria-label={`Try again: ${i.file.name}`}
                  >
                    Try again
                  </Button>
                )}
                {(i.state === 'rejected' || i.state === 'failed') && (
                  <button
                    type="button"
                    onClick={() => setItems((list) => list.filter((x) => x.key !== i.key))}
                    aria-label={`Remove ${i.file.name} from the list`}
                    className="text-sand-500 hover:bg-sand-100 hover:text-secondary-900 -mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-lg"
                  >
                    <Icon name="close" className="size-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
