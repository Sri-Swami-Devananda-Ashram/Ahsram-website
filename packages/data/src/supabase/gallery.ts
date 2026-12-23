import type { GalleryAlbum, GalleryPhoto, LocalizedText, PublishStatus } from '@ashram/types';
import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js';
import {
  ALBUM_HAS_PHOTOS,
  GALLERY_BUCKET,
  NO_ALBUM_CHANGED,
  NO_PHOTO_CHANGED,
  PHOTOS_CHANGED,
  galleryStoragePath,
  validateAlbum,
  validateImage,
  validatePhoto,
} from '../gallery';
import type { GalleryAlbumInput, GalleryPhotoInput, GalleryRepository } from '../repositories';

/** A row of public.gallery_albums as Supabase returns it, with its photo count. */
interface AlbumRow {
  id: string;
  title: LocalizedText;
  description: LocalizedText | null;
  cover_image_url: string | null;
  status: PublishStatus;
  created_at: string;
  updated_at: string;
  /** Embedded count of gallery_photos; follows RLS, so visitors count only photos they can see. */
  photo_count: { count: number }[];
}

/** A row of public.gallery_photos as Supabase returns it. */
interface PhotoRow {
  id: string;
  album_id: string;
  image_url: string;
  storage_path: string;
  caption: LocalizedText | null;
  publish_approved: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

const ALBUM_COLUMNS =
  'id, title, description, cover_image_url, status, created_at, updated_at, photo_count:gallery_photos(count)';

const PHOTO_COLUMNS =
  'id, album_id, image_url, storage_path, caption, publish_approved, sort_order, created_at, updated_at';

function albumFromRow(row: AlbumRow): GalleryAlbum {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    coverImageUrl: row.cover_image_url ?? undefined,
    photoCount: row.photo_count[0]?.count ?? 0,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function photoFromRow(row: PhotoRow): GalleryPhoto {
  return {
    id: row.id,
    albumId: row.album_id,
    imageUrl: row.image_url,
    storagePath: row.storage_path,
    caption: row.caption ?? undefined,
    publishApproved: row.publish_approved,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Converts only the fields present, so a status change leaves the rest untouched. */
function albumToRow(input: Partial<GalleryAlbumInput>) {
  const row: Partial<Omit<AlbumRow, 'photo_count'>> = {};
  if (input.title !== undefined) row.title = input.title;
  if (input.description !== undefined) row.description = input.description;
  if (input.coverImageUrl !== undefined) row.cover_image_url = input.coverImageUrl;
  if (input.status !== undefined) row.status = input.status;
  return row;
}

function photoToRow(input: Partial<GalleryPhotoInput>): Partial<PhotoRow> {
  const row: Partial<PhotoRow> = {};
  if (input.caption !== undefined) row.caption = input.caption;
  if (input.publishApproved !== undefined) row.publish_approved = input.publishApproved;
  return row;
}

function friendlyError(error: PostgrestError, action: string, thing: 'album' | 'photo'): Error {
  // 42501 = insufficient privilege (RLS rejected an insert).
  if (error.code === '42501') {
    return new Error(`You do not have permission to ${action} this ${thing}.`);
  }
  // 23503 = foreign key: the album still has photos, or a photo's album no longer exists.
  if (error.code === '23503') {
    return new Error(
      thing === 'album'
        ? ALBUM_HAS_PHOTOS
        : 'The album no longer exists. Please go back to the album list.',
    );
  }
  // 23514 = check constraint (e.g. missing English title).
  if (error.code === '23514') {
    return new Error('The database rejected these values. Please check the English text.');
  }
  return new Error(`Could not ${action} the ${thing}. Please try again.`);
}

/** Storage errors only carry a message; turn the common ones into plain advice. */
function uploadErrorMessage(message: string): string {
  if (/size|too large|payload/i.test(message)) return 'The picture is larger than 10 MB.';
  if (/mime|content type|not supported/i.test(message)) {
    return 'Only JPEG, PNG and WebP images can be uploaded.';
  }
  if (/row-level security|unauthorized|permission|policy/i.test(message)) {
    return 'You do not have permission to upload photos.';
  }
  return 'The picture could not be uploaded. Please check the connection and try again.';
}

/** Gallery methods backed by public.gallery_albums, public.gallery_photos and the "gallery" bucket. */
export function createSupabaseGallery(supabase: SupabaseClient): GalleryRepository {
  const bucket = () => supabase.storage.from(GALLERY_BUCKET);

  async function listPhotos(albumId: string): Promise<GalleryPhoto[]> {
    const { data, error } = await supabase
      .from('gallery_photos')
      .select(PHOTO_COLUMNS)
      .eq('album_id', albumId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
      .overrideTypes<PhotoRow[], { merge: false }>();
    if (error) throw friendlyError(error, 'load the photos of', 'album');
    return data.map(photoFromRow);
  }

  return {
    async listAlbums(options) {
      let query = supabase
        .from('gallery_albums')
        .select(ALBUM_COLUMNS)
        .order('created_at', { ascending: false });
      if (options?.publishedOnly) query = query.eq('status', 'published');
      if (options?.limit !== undefined) query = query.limit(options.limit);
      const { data, error } = await query.overrideTypes<AlbumRow[], { merge: false }>();
      if (error) throw new Error('Could not load the albums. Please try again.');
      return data.map(albumFromRow);
    },

    async createAlbum(input) {
      validateAlbum(input);
      const { data, error } = await supabase
        .from('gallery_albums')
        .insert(albumToRow(input))
        .select(ALBUM_COLUMNS)
        .single<AlbumRow>();
      if (error) throw friendlyError(error, 'add', 'album');
      return albumFromRow(data);
    },

    async updateAlbum(id, changes) {
      validateAlbum(changes);
      const { data, error } = await supabase
        .from('gallery_albums')
        .update({ ...albumToRow(changes), updated_at: new Date().toISOString() })
        .eq('id', id)
        .select(ALBUM_COLUMNS)
        .maybeSingle<AlbumRow>();
      if (error) throw friendlyError(error, 'save', 'album');
      // RLS silently filters rows it will not update, so an empty result means nothing changed.
      if (!data) throw new Error(NO_ALBUM_CHANGED);
      return albumFromRow(data);
    },

    async deleteAlbum(id) {
      const { data, error } = await supabase
        .from('gallery_albums')
        .delete()
        .eq('id', id)
        .select('id');
      if (error) throw friendlyError(error, 'delete', 'album');
      if (!data || data.length === 0) throw new Error(NO_ALBUM_CHANGED);
    },

    listPhotos,

    async uploadPhoto(albumId, image, sortOrder) {
      validateImage(image);
      const path = galleryStoragePath(albumId, image.type);
      const { error: uploadError } = await bucket().upload(path, image.blob, {
        contentType: image.type,
        // Paths are never reused, so browsers may keep the file for a year.
        cacheControl: '31536000',
        upsert: false,
      });
      if (uploadError) throw new Error(uploadErrorMessage(uploadError.message));

      const imageUrl = bucket().getPublicUrl(path).data.publicUrl;
      const { data, error } = await supabase
        .from('gallery_photos')
        .insert({
          album_id: albumId,
          image_url: imageUrl,
          storage_path: path,
          caption: null,
          publish_approved: false,
          sort_order: sortOrder,
        })
        .select(PHOTO_COLUMNS)
        .single<PhotoRow>();
      if (!error) return photoFromRow(data);

      // The row could not be saved: remove the file so it does not linger in storage.
      const reason = friendlyError(error, 'save', 'photo').message;
      const { data: removed, error: removeError } = await bucket().remove([path]);
      if (removeError || !removed || removed.length === 0) {
        throw new Error(
          `${reason} The uploaded file could not be removed either; it is stored as ${path}.`,
        );
      }
      throw new Error(`${reason} The uploaded file was removed.`);
    },

    async updatePhoto(id, changes) {
      validatePhoto(changes);
      const { data, error } = await supabase
        .from('gallery_photos')
        .update({ ...photoToRow(changes), updated_at: new Date().toISOString() })
        .eq('id', id)
        .select(PHOTO_COLUMNS)
        .maybeSingle<PhotoRow>();
      if (error) throw friendlyError(error, 'save', 'photo');
      if (!data) throw new Error(NO_PHOTO_CHANGED);
      return photoFromRow(data);
    },

    async reorderPhotos(albumId, photoIds) {
      const { data: rows, error } = await supabase
        .from('gallery_photos')
        .select('id, sort_order')
        .eq('album_id', albumId)
        .overrideTypes<Pick<PhotoRow, 'id' | 'sort_order'>[], { merge: false }>();
      if (error) throw friendlyError(error, 'reorder', 'photo');
      const current = new Map(rows.map((r) => [r.id, r.sort_order]));
      if (photoIds.some((id) => !current.has(id))) throw new Error(PHOTOS_CHANGED);

      // Only rows whose position changes are written (a move usually touches two rows).
      for (const [index, id] of photoIds.entries()) {
        if (current.get(id) === index) continue;
        const { data, error: updateError } = await supabase
          .from('gallery_photos')
          .update({ sort_order: index, updated_at: new Date().toISOString() })
          .eq('id', id)
          .eq('album_id', albumId)
          .select('id');
        if (updateError) throw friendlyError(updateError, 'reorder', 'photo');
        if (!data || data.length === 0) throw new Error(NO_PHOTO_CHANGED);
      }
      return listPhotos(albumId);
    },

    async deletePhoto(id) {
      const { data: row, error } = await supabase
        .from('gallery_photos')
        .select('id, album_id, image_url, storage_path')
        .eq('id', id)
        .maybeSingle<Pick<PhotoRow, 'id' | 'album_id' | 'image_url' | 'storage_path'>>();
      if (error) throw friendlyError(error, 'delete', 'photo');
      if (!row) throw new Error(NO_PHOTO_CHANGED);

      // 1. The file. An empty result means the file was already gone (e.g. an earlier attempt
      //    stopped after this step), which is fine: the row delete below is checked on its own.
      const { error: removeError } = await bucket().remove([row.storage_path]);
      if (removeError) {
        throw new Error(
          'The photo file could not be deleted, so nothing was removed. Please try again.',
        );
      }

      // 2. The row.
      const { data: deleted, error: deleteError } = await supabase
        .from('gallery_photos')
        .delete()
        .eq('id', id)
        .select('id');
      if (deleteError || !deleted || deleted.length === 0) {
        throw new Error(
          'The photo file was deleted, but the photo could not be removed from the album. Please try deleting it again.',
        );
      }

      // 3. The cover, only if it was this photo.
      const { data: cleared, error: coverError } = await supabase
        .from('gallery_albums')
        .update({ cover_image_url: null, updated_at: new Date().toISOString() })
        .eq('id', row.album_id)
        .eq('cover_image_url', row.image_url)
        .select('id');
      if (coverError) {
        return {
          coverCleared: false,
          warning:
            'The photo was deleted, but it may still be set as the album cover. Please choose a new cover.',
        };
      }
      return { coverCleared: (cleared?.length ?? 0) > 0 };
    },
  };
}
