import { ALBUM_HAS_PHOTOS } from '@ashram/data';
import type { AdminUser, GalleryAlbum, PublishStatus } from '@ashram/types';
import { Button, Card, Icon, buttonClasses } from '@ashram/ui';
import { useState } from 'react';
import { Link, useRouteLoaderData, useSearchParams } from 'react-router';
import { Dialog } from '../components/Dialog';
import {
  Badge,
  ConfirmDeleteDialog,
  EmptyState,
  ItemActions,
  LoadError,
  LoadingList,
  NoticeBanner,
  type Notice,
} from '../components/ListParts';
import { AlbumDetail } from '../components/gallery/AlbumDetail';
import { AlbumForm, type AlbumFormValues } from '../components/gallery/AlbumForm';
import { ADMIN_NAV } from '../config/nav';
import { data } from '../lib/data';
import { publishStatusStyle } from '../lib/eventState';
import { errorMessage } from '../lib/formValues';
import { photoCountLabel } from '../lib/galleryState';
import { canEditContent } from '../lib/permissions';
import { useItemList } from '../lib/useItemList';

/** Module-level so the list hook loads once. */
const fetchAlbums = () => data.gallery.listAlbums();

/** Shown before publishing an album that has no approved photos. */
interface PublishWarning {
  album: GalleryAlbum;
  total: number;
}

/** /gallery – albums, and the photos of one album (?album=<id>). */
export function GalleryPage() {
  const item = ADMIN_NAV.find((n) => n.path === '/gallery');
  const { user } = useRouteLoaderData('admin') as { user: AdminUser };
  const canEdit = canEditContent(user);
  const [params, setParams] = useSearchParams();
  const openId = params.get('album');

  const { load, reload, add, replace, remove, update } = useItemList(
    fetchAlbums,
    'Could not load the albums.',
  );

  const [notice, setNotice] = useState<Notice | null>(null);
  /** Album being edited; 'new' for the add form. */
  const [editing, setEditing] = useState<GalleryAlbum | 'new' | null>(null);
  const [deleting, setDeleting] = useState<GalleryAlbum | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  /** Album that still has photos, for the "cannot delete" explanation. */
  const [notEmpty, setNotEmpty] = useState<GalleryAlbum | null>(null);
  const [publishWarning, setPublishWarning] = useState<PublishWarning | null>(null);
  /** Album with a status change in progress. */
  const [pendingId, setPendingId] = useState<string | null>(null);

  const albums =
    load.state === 'ready'
      ? [...load.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      : [];
  const openAlbum = openId ? albums.find((a) => a.id === openId) : undefined;

  function open(id: string | null) {
    setParams(id ? { album: id } : {});
    window.scrollTo({ top: 0 });
  }

  async function save(values: AlbumFormValues) {
    if (editing === 'new') {
      const created = await data.gallery.createAlbum({
        ...values,
        coverImageUrl: null,
        status: 'draft',
      });
      add(created);
      setEditing(null);
      setNotice({ kind: 'success', text: 'Album added as a draft. Now upload its photos.' });
      open(created.id);
    } else if (editing) {
      const updated = await data.gallery.updateAlbum(editing.id, values);
      replace(updated);
      setEditing(null);
      setNotice({ kind: 'success', text: 'Changes saved.' });
    }
  }

  async function applyStatus(
    album: GalleryAlbum,
    status: PublishStatus,
    done: string,
    visiblePhotos?: number,
  ) {
    setPendingId(album.id);
    setNotice(null);
    try {
      const updated = await data.gallery.updateAlbum(album.id, { status });
      replace(updated);
      let text = `“${updated.title.en}” ${done}.`;
      if (status === 'published') {
        text +=
          visiblePhotos === 0
            ? ' Visitors can see the album, but no photos until you tick the permission box on some.'
            : ` Visitors can see ${photoCountLabel(visiblePhotos ?? 0)}.`;
      } else if (album.status === 'published') {
        text += ' Visitors can no longer see it.';
      }
      setNotice({ kind: 'success', text });
    } catch (err) {
      setNotice({ kind: 'error', text: errorMessage(err, 'Could not change the status.') });
    } finally {
      setPendingId(null);
    }
  }

  /** Publishing first checks how many photos visitors would actually see. */
  async function requestStatus(album: GalleryAlbum, status: PublishStatus, done: string) {
    if (status !== 'published') return applyStatus(album, status, done);
    setPendingId(album.id);
    setNotice(null);
    let approved: number;
    let total: number;
    try {
      const photos = await data.gallery.listPhotos(album.id);
      total = photos.length;
      approved = photos.filter((p) => p.publishApproved).length;
    } catch (err) {
      setPendingId(null);
      setNotice({ kind: 'error', text: errorMessage(err, 'Could not check the photos.') });
      return;
    }
    if (approved === 0) {
      setPendingId(null);
      setPublishWarning({ album, total });
      return;
    }
    await applyStatus(album, status, done, approved);
  }

  function requestDelete(album: GalleryAlbum) {
    setNotice(null);
    if (album.photoCount > 0) {
      setNotEmpty(album);
    } else {
      setDeleteError(null);
      setDeleting(album);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await data.gallery.deleteAlbum(deleting.id);
      remove(deleting.id);
      if (openId === deleting.id) open(null);
      setNotice({ kind: 'success', text: `“${deleting.title.en}” deleted.` });
      setDeleting(null);
    } catch (err) {
      const message = errorMessage(err, 'Could not delete the album.');
      if (message === ALBUM_HAS_PHOTOS) {
        // Someone added photos since the list loaded: explain, and refresh the count.
        setDeleting(null);
        setNotEmpty(deleting);
        reload();
      } else {
        setDeleteError(message);
      }
    } finally {
      setDeleteBusy(false);
    }
  }

  function albumActions(album: GalleryAlbum) {
    if (!canEdit) return null;
    return (
      <ItemActions
        status={album.status}
        busy={pendingId === album.id}
        onEdit={() => {
          setNotice(null);
          setEditing(album);
        }}
        onSetStatus={(status, done) => void requestStatus(album, status, done)}
        onDelete={() => requestDelete(album)}
      />
    );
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
      Add album
    </Button>
  );

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-3xl sm:text-4xl">{item?.label ?? 'Gallery'}</h1>

      {openId ? (
        <button
          type="button"
          onClick={() => open(null)}
          className="text-primary-700 hover:text-primary-800 mt-3 inline-flex items-center gap-1.5 text-sm font-semibold"
        >
          <Icon name="arrowLeft" className="size-4" />
          All albums
        </button>
      ) : (
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-sand-700 max-w-xl">
            Photo albums for the website’s Gallery page. Visitors see published albums, and in them
            only the photos the Ashram has given permission to publish.
          </p>
          {load.state === 'ready' && albums.length > 0 && addButton}
        </div>
      )}

      {!canEdit && (
        <p className="text-sand-600 mt-3 text-sm">
          You can view the gallery. Only editors and super admins can change it.
        </p>
      )}

      {notice && <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />}

      <div className="mt-5">
        {load.state === 'loading' && <LoadingList label="Loading albums" />}

        {load.state === 'error' && (
          <LoadError title="Albums could not be loaded" message={load.message} onRetry={reload} />
        )}

        {load.state === 'ready' && openId && !openAlbum && (
          <Card className="text-center">
            <p className="text-sand-900 font-semibold">Album not found</p>
            <p className="text-sand-600 mt-1 text-sm">It may have been deleted.</p>
            <Button variant="outline" size="sm" className="mt-5" onClick={() => open(null)}>
              Show all albums
            </Button>
          </Card>
        )}

        {openAlbum && (
          <AlbumDetail
            // Remount per album so photos and dialogs never carry over.
            key={openAlbum.id}
            album={openAlbum}
            canEdit={canEdit}
            actions={albumActions(openAlbum)}
            onAlbumReplace={replace}
            onAlbumUpdate={(change) => update(openAlbum.id, change)}
            onNotice={setNotice}
          />
        )}

        {load.state === 'ready' && !openId && albums.length === 0 && (
          <EmptyState
            icon="image"
            title="No albums yet"
            text={
              canEdit
                ? 'Create an album for an occasion, such as a festival, then upload its photos.'
                : 'Albums added by editors will appear here.'
            }
            action={addButton}
          />
        )}

        {!openId && albums.length > 0 && (
          <ul className="space-y-3">
            {albums.map((a) => {
              const translations = [a.title.hi && 'Hindi', a.title.te && 'Telugu'].filter(Boolean);
              return (
                <li key={a.id}>
                  <Card className="p-5 sm:p-6" aria-busy={pendingId === a.id || undefined}>
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <Link
                        to={{ search: `?album=${a.id}` }}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="bg-sand-100 text-sand-400 flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-xl sm:w-44"
                      >
                        {a.coverImageUrl ? (
                          <img
                            src={a.coverImageUrl}
                            alt=""
                            loading="lazy"
                            className="size-full object-cover"
                          />
                        ) : (
                          <Icon name="image" className="size-8" />
                        )}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:justify-between sm:gap-3">
                          <h2 className="min-w-0 text-xl leading-snug break-words">
                            <Link
                              to={{ search: `?album=${a.id}` }}
                              className="text-secondary-900 hover:text-primary-800 underline-offset-2 hover:underline"
                            >
                              {a.title.en}
                            </Link>
                          </h2>
                          <Badge {...publishStatusStyle[a.status]} />
                        </div>
                        <p className="text-sand-600 mt-1 flex items-center gap-1.5 text-sm">
                          <Icon name="image" className="size-4 shrink-0" />
                          {photoCountLabel(a.photoCount)}
                          {!a.coverImageUrl && a.photoCount > 0 && ' · no cover chosen'}
                        </p>
                        {a.description?.en && (
                          <p className="text-sand-700 mt-2 line-clamp-2 break-words">
                            {a.description.en}
                          </p>
                        )}
                        {translations.length > 0 && (
                          <p className="text-sand-600 mt-1 text-sm">
                            Also in {translations.join(' and ')}
                          </p>
                        )}
                        <Link
                          to={{ search: `?album=${a.id}` }}
                          className={buttonClasses('outline', 'sm', 'mt-3')}
                        >
                          {canEdit ? 'Open album and photos' : 'View photos'}
                          <Icon name="arrowRight" className="size-4" />
                        </Link>
                      </div>
                    </div>
                    {albumActions(a)}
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
        title={editing === 'new' ? 'Add album' : 'Edit album'}
        className="max-w-2xl"
      >
        <AlbumForm
          key={editing === 'new' ? 'new' : editing?.id}
          album={editing === 'new' ? null : editing}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      </Dialog>

      <ConfirmDeleteDialog
        title="Delete album?"
        itemName={deleting ? deleting.title.en : null}
        showArchiveHint={deleting?.status !== 'archived'}
        busy={deleteBusy}
        error={deleteError}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      />

      <Dialog
        open={notEmpty !== null}
        onClose={() => setNotEmpty(null)}
        title="This album still has photos"
      >
        {notEmpty && (
          <>
            <div className="space-y-3 px-5 py-5 sm:px-6">
              <p className="text-sand-800">
                “<span className="font-semibold break-words">{notEmpty.title.en}</span>” has{' '}
                {notEmpty.photoCount > 0 ? photoCountLabel(notEmpty.photoCount) : 'photos'}. An
                album can only be deleted when it is empty, so photos are never deleted by accident.
              </p>
              <ul className="text-sand-700 list-disc space-y-1 pl-5 text-sm">
                <li>To delete the album, open it, delete each photo, then delete the album.</li>
                <li>To hide it from visitors but keep the photos, choose Unpublish or Archive.</li>
              </ul>
            </div>
            <div className="border-sand-200 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <Button variant="ghost" onClick={() => setNotEmpty(null)}>
                Close
              </Button>
              {openId !== notEmpty.id && (
                <Button
                  onClick={() => {
                    const id = notEmpty.id;
                    setNotEmpty(null);
                    open(id);
                  }}
                >
                  Open album
                </Button>
              )}
            </div>
          </>
        )}
      </Dialog>

      <Dialog
        open={publishWarning !== null}
        onClose={() => setPublishWarning(null)}
        title="No photos visitors can see"
      >
        {publishWarning && (
          <>
            <div className="space-y-3 px-5 py-5 sm:px-6">
              <p className="text-sand-800">
                {publishWarning.total === 0
                  ? `“${publishWarning.album.title.en}” has no photos yet.`
                  : `None of the ${photoCountLabel(publishWarning.total)} in “${publishWarning.album.title.en}” has permission to publish.`}{' '}
                If you publish it now, visitors will see the album title but no photos.
              </p>
              <p className="text-sand-600 text-sm">
                To show a photo, open the album, choose Edit on the photo and tick “The Ashram has
                given permission to publish this photo”.
              </p>
            </div>
            <div className="border-sand-200 flex flex-col-reverse gap-2 border-t px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <Button variant="ghost" onClick={() => setPublishWarning(null)}>
                Cancel
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  const { album } = publishWarning;
                  setPublishWarning(null);
                  void applyStatus(album, 'published', 'published', 0);
                }}
              >
                Publish anyway
              </Button>
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
}
