import type { GalleryPhotoInput } from '@ashram/data';
import type { GalleryAlbum, GalleryPhoto } from '@ashram/types';
import { Button, Card, Icon, cn } from '@ashram/ui';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { data } from '../../lib/data';
import { publishStatusStyle } from '../../lib/eventState';
import { errorMessage } from '../../lib/formValues';
import {
  coverStyle,
  hiddenStyle,
  photoCountLabel,
  photoName,
  photoVisibility,
  visibleStyle,
} from '../../lib/galleryState';
import type { ListLoad } from '../../lib/useItemList';
import { Dialog } from '../Dialog';
import { Badge, EmptyState, LoadError, type Notice } from '../ListParts';
import { PhotoForm } from './PhotoForm';
import { PhotoUploader } from './PhotoUploader';

/** Photo grid skeleton while the album's photos load. */
function LoadingPhotos() {
  return (
    <div
      role="status"
      aria-label="Loading photos"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {[0, 1, 2].map((i) => (
        <Card key={i} className="animate-pulse overflow-hidden p-0">
          <div className="bg-sand-200 aspect-[4/3]" />
          <div className="space-y-2 p-4">
            <div className="bg-sand-200 h-4 w-1/2 rounded" />
            <div className="bg-sand-100 h-4 w-3/4 rounded" />
          </div>
        </Card>
      ))}
    </div>
  );
}

/** Short line under the album title saying what visitors see. */
function VisibilitySummary({
  album,
  total,
  visible,
}: {
  album: GalleryAlbum;
  total: number;
  visible: number;
}) {
  let tone: 'info' | 'warn' | 'ok' = 'info';
  let text: string;
  if (album.status !== 'published') {
    text = `This album is ${album.status === 'draft' ? 'a draft' : 'archived'}, so visitors cannot see it or any of its photos.`;
  } else if (total === 0) {
    tone = 'warn';
    text = 'This album is published but has no photos yet. Visitors see an empty album.';
  } else if (visible === 0) {
    tone = 'warn';
    text =
      'This album is published, but none of its photos has permission to publish, so visitors see an empty album. Edit a photo and tick the permission box to show it.';
  } else {
    tone = 'ok';
    text = `Visitors can see ${visible} of ${photoCountLabel(total)}.`;
  }
  return (
    <p
      className={cn(
        'mt-4 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm',
        tone === 'ok' && 'border-emerald-200 bg-emerald-50 text-emerald-900',
        tone === 'warn' && 'border-accent-300 bg-accent-50 text-accent-900',
        tone === 'info' && 'border-sand-300 bg-sand-100 text-sand-800',
      )}
    >
      <Icon name={tone === 'ok' ? 'check' : 'alert'} className="mt-0.5 size-4 shrink-0" />
      <span>{text}</span>
    </p>
  );
}

export function AlbumDetail({
  album,
  canEdit,
  actions,
  onAlbumReplace,
  onAlbumUpdate,
  onNotice,
}: {
  album: GalleryAlbum;
  canEdit: boolean;
  /** Edit / publish / archive / delete buttons for the album itself (from the page). */
  actions: ReactNode;
  /** A fresh album row from the server. */
  onAlbumReplace: (album: GalleryAlbum) => void;
  /** A change based on the latest album value (e.g. the photo count). */
  onAlbumUpdate: (change: (album: GalleryAlbum) => GalleryAlbum) => void;
  onNotice: (notice: Notice | null) => void;
}) {
  const [load, setLoad] = useState<ListLoad<GalleryPhoto>>({ state: 'loading' });
  const [editing, setEditing] = useState<GalleryPhoto | null>(null);
  const [deleting, setDeleting] = useState<GalleryPhoto | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  /** Photo with an action in progress (cover, move). */
  const [busyId, setBusyId] = useState<string | null>(null);
  /** Screen-reader announcement after a move. */
  const [moveStatus, setMoveStatus] = useState('');

  const fetchPhotos = useCallback(async (): Promise<ListLoad<GalleryPhoto>> => {
    try {
      return { state: 'ready', items: await data.gallery.listPhotos(album.id) };
    } catch (err) {
      return { state: 'error', message: errorMessage(err, 'Could not load the photos.') };
    }
  }, [album.id]);

  useEffect(() => {
    let ignore = false;
    void fetchPhotos().then((result) => {
      if (!ignore) setLoad(result);
    });
    return () => {
      ignore = true;
    };
  }, [fetchPhotos]);

  function reload() {
    setLoad({ state: 'loading' });
    void fetchPhotos().then(setLoad);
  }

  function setPhotos(change: (photos: GalleryPhoto[]) => GalleryPhoto[]) {
    setLoad((l) => (l.state === 'ready' ? { ...l, items: change(l.items) } : l));
  }

  const photos = load.state === 'ready' ? load.items : [];
  const visibleCount = photos.filter((p) => photoVisibility(album, p).visible).length;

  // New uploads go after the last photo, even when several finish before the list re-renders.
  const maxSortRef = useRef(-1);
  const nextSortRef = useRef(0);
  useEffect(() => {
    if (load.state !== 'ready') return;
    maxSortRef.current = load.items.reduce((max, p) => Math.max(max, p.sortOrder), -1);
  }, [load]);
  function takeSortOrder() {
    const n = Math.max(nextSortRef.current, maxSortRef.current + 1);
    nextSortRef.current = n + 1;
    return n;
  }

  function onUploaded(photo: GalleryPhoto) {
    setPhotos((list) => [...list, photo]);
    onAlbumUpdate((a) => ({ ...a, photoCount: a.photoCount + 1 }));
  }

  async function savePhoto(input: GalleryPhotoInput) {
    if (!editing) return;
    const updated = await data.gallery.updatePhoto(editing.id, input);
    setPhotos((list) => list.map((p) => (p.id === updated.id ? updated : p)));
    setEditing(null);

    const v = photoVisibility(album, updated);
    let text = v.visible
      ? 'Photo saved. Visitors can see it.'
      : `Photo saved. It is hidden from visitors: ${v.reason.toLowerCase()}.`;

    // A photo without permission must not stay on show as the album cover.
    if (!updated.publishApproved && album.coverImageUrl === updated.imageUrl) {
      try {
        onAlbumReplace(await data.gallery.updateAlbum(album.id, { coverImageUrl: null }));
        text += ' It was the album cover, so the cover has been cleared.';
      } catch (err) {
        onNotice({
          kind: 'error',
          text: `Photo saved, but it is still the album cover and visitors may see it. ${errorMessage(err, '')} Please choose another cover.`,
        });
        return;
      }
    }
    onNotice({ kind: 'success', text });
  }

  async function setCover(photo: GalleryPhoto) {
    setBusyId(photo.id);
    onNotice(null);
    try {
      onAlbumReplace(await data.gallery.updateAlbum(album.id, { coverImageUrl: photo.imageUrl }));
      onNotice({ kind: 'success', text: 'Album cover changed.' });
    } catch (err) {
      onNotice({ kind: 'error', text: errorMessage(err, 'Could not change the cover.') });
    } finally {
      setBusyId(null);
    }
  }

  async function move(index: number, delta: -1 | 1) {
    const target = index + delta;
    const photo = photos[index];
    if (!photo || target < 0 || target >= photos.length) return;
    const ids = photos.map((p) => p.id);
    [ids[index], ids[target]] = [ids[target]!, ids[index]!];
    setBusyId(photo.id);
    onNotice(null);
    try {
      const result = await data.gallery.reorderPhotos(album.id, ids);
      setPhotos(() => result);
      setMoveStatus(`Moved to position ${target + 1} of ${result.length}.`);
    } catch (err) {
      onNotice({ kind: 'error', text: errorMessage(err, 'Could not move the photo.') });
      // Some positions may have been saved: show what the database now holds.
      reload();
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      const result = await data.gallery.deletePhoto(deleting.id);
      setPhotos((list) => list.filter((p) => p.id !== deleting.id));
      onAlbumUpdate((a) => ({
        ...a,
        photoCount: Math.max(0, a.photoCount - 1),
        coverImageUrl: result.coverCleared ? undefined : a.coverImageUrl,
      }));
      setDeleting(null);
      if (result.warning) onNotice({ kind: 'error', text: result.warning });
      else {
        onNotice({
          kind: 'success',
          text: result.coverCleared
            ? 'Photo deleted. It was the album cover, so the cover has been cleared.'
            : 'Photo deleted.',
        });
      }
    } catch (err) {
      setDeleteError(errorMessage(err, 'Could not delete the photo.'));
      // A step may have succeeded (e.g. the file is gone): show the current state.
      reload();
    } finally {
      setDeleteBusy(false);
    }
  }

  const statusBadge = publishStatusStyle[album.status];
  const translations = [album.title.hi && 'Hindi', album.title.te && 'Telugu'].filter(Boolean);
  const deletingIndex = deleting ? photos.findIndex((p) => p.id === deleting.id) : -1;

  return (
    <div>
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="bg-sand-100 text-sand-400 flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-xl sm:w-48">
            {album.coverImageUrl ? (
              <img src={album.coverImageUrl} alt="" className="size-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs">
                <Icon name="image" className="size-8" />
                No cover yet
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:justify-between sm:gap-3">
              <h2 className="text-secondary-900 min-w-0 text-2xl break-words">{album.title.en}</h2>
              <Badge {...statusBadge} />
            </div>
            <p className="text-sand-600 mt-1 text-sm">{photoCountLabel(album.photoCount)}</p>
            {album.description?.en && (
              <p className="text-sand-700 mt-2 break-words whitespace-pre-line">
                {album.description.en}
              </p>
            )}
            {translations.length > 0 && (
              <p className="text-sand-600 mt-1 text-sm">Also in {translations.join(' and ')}</p>
            )}
          </div>
        </div>
        {load.state === 'ready' && (
          <VisibilitySummary album={album} total={photos.length} visible={visibleCount} />
        )}
        {actions}
      </Card>

      {canEdit && (
        <div className="mt-6">
          <PhotoUploader albumId={album.id} takeSortOrder={takeSortOrder} onUploaded={onUploaded} />
        </div>
      )}

      <h2 className="mt-8 text-xl sm:text-2xl">Photos</h2>
      <p className="sr-only" aria-live="polite">
        {moveStatus}
      </p>

      <div className="mt-4">
        {load.state === 'loading' && <LoadingPhotos />}

        {load.state === 'error' && (
          <LoadError title="Photos could not be loaded" message={load.message} onRetry={reload} />
        )}

        {load.state === 'ready' && photos.length === 0 && (
          <EmptyState
            icon="image"
            title="No photos in this album yet"
            text={
              canEdit
                ? 'Use the upload area above to add photos. They stay hidden from visitors until you tick the permission box for each one.'
                : 'Photos uploaded by editors will appear here.'
            }
          />
        )}

        {photos.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((p, index) => {
              const v = photoVisibility(album, p);
              const isCover = album.coverImageUrl === p.imageUrl;
              const busy = busyId !== null;
              const name = photoName(p, index);
              const others = [p.caption?.hi && 'Hindi', p.caption?.te && 'Telugu'].filter(Boolean);
              return (
                <li key={p.id}>
                  <Card
                    className="flex h-full flex-col overflow-hidden p-0"
                    aria-busy={busyId === p.id || undefined}
                  >
                    <div className="bg-sand-100 relative aspect-[4/3]">
                      <img
                        src={p.imageUrl}
                        alt={p.caption?.en ?? ''}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                      <span className="text-sand-900 absolute top-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold">
                        <span className="sr-only">Position </span>
                        {index + 1}
                      </span>
                      {isCover && (
                        <span className="absolute top-2 left-2">
                          <Badge {...coverStyle} />
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <div>
                        <Badge {...(v.visible ? visibleStyle : hiddenStyle)} />
                        {!v.visible && <p className="text-sand-600 mt-1 text-xs">{v.reason}</p>}
                      </div>
                      <p
                        className={cn(
                          'mt-2 text-sm break-words',
                          p.caption?.en ? 'text-sand-800' : 'text-sand-500 italic',
                        )}
                      >
                        {p.caption?.en || 'No caption'}
                      </p>
                      {others.length > 0 && (
                        <p className="text-sand-500 mt-0.5 text-xs">
                          Also in {others.join(' and ')}
                        </p>
                      )}

                      {canEdit && (
                        <div className="border-sand-200 mt-auto flex flex-wrap gap-2 border-t pt-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              onNotice(null);
                              setEditing(p);
                            }}
                            disabled={busy}
                            aria-label={`Edit ${name}`}
                          >
                            <Icon name="edit" className="size-4" />
                            Edit
                          </Button>
                          {p.publishApproved && !isCover && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => void setCover(p)}
                              disabled={busy}
                              aria-label={`Set ${name} as the album cover`}
                            >
                              Set as cover
                            </Button>
                          )}
                          <div className="flex w-full items-center gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="px-3"
                              onClick={() => void move(index, -1)}
                              disabled={busy || index === 0}
                              aria-label={`Move ${name} earlier`}
                            >
                              <Icon name="arrowLeft" className="size-4" />
                              Earlier
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="px-3"
                              onClick={() => void move(index, 1)}
                              disabled={busy || index === photos.length - 1}
                              aria-label={`Move ${name} later`}
                            >
                              Later
                              <Icon name="arrowRight" className="size-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-secondary-700 hover:bg-secondary-50 ml-auto px-3"
                              onClick={() => {
                                setDeleteError(null);
                                setDeleting(p);
                              }}
                              disabled={busy}
                              aria-label={`Delete ${name}`}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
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
        title="Edit photo"
        className="max-w-xl"
      >
        {editing && (
          <PhotoForm
            key={editing.id}
            photo={editing}
            onSubmit={savePhoto}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>

      <Dialog
        open={deleting !== null}
        onClose={() => !deleteBusy && setDeleting(null)}
        title="Delete photo?"
      >
        {deleting && (
          <>
            <div className="space-y-3 px-5 py-5 sm:px-6">
              <img
                src={deleting.imageUrl}
                alt=""
                className="bg-sand-100 mx-auto max-h-48 rounded-lg object-contain"
              />
              <p className="text-sand-800">
                {deletingIndex >= 0 ? photoName(deleting, deletingIndex) : 'This photo'} will be
                removed from the album and its file deleted. This cannot be undone.
              </p>
              {album.coverImageUrl === deleting.imageUrl && (
                <p className="text-sand-600 text-sm">
                  This photo is the album cover. The album will have no cover until you choose
                  another.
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
                {deleteBusy ? 'Deleting…' : 'Delete photo'}
              </Button>
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
}
