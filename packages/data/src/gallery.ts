import type { LocalizedText } from '@ashram/types';
import type {
  GalleryAlbumInput,
  GalleryImage,
  GalleryImageType,
  GalleryPhotoInput,
} from './repositories';

/** Storage bucket for gallery files (see supabase/migrations/20261223020000_gallery.sql). */
export const GALLERY_BUCKET = 'gallery';

/** Same limit as the bucket: 10 MB. */
export const GALLERY_MAX_BYTES = 10 * 1024 * 1024;

/** Accepted image types and the file extension each is saved with. */
export const GALLERY_IMAGE_TYPES: Record<GalleryImageType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function isGalleryImageType(type: string): type is GalleryImageType {
  return Object.hasOwn(GALLERY_IMAGE_TYPES, type);
}

export const NO_ALBUM_CHANGED =
  'Nothing was changed. The album may have been deleted, or you may not have permission to edit it.';

export const NO_PHOTO_CHANGED =
  'Nothing was changed. The photo may have been deleted, or you may not have permission to edit it.';

export const ALBUM_HAS_PHOTOS =
  'This album still has photos, so it cannot be deleted. Delete its photos first, or choose Unpublish or Archive to hide it from visitors.';

export const PHOTOS_CHANGED =
  'The photos in this album have changed since the page was loaded. Please reload and try again.';

/** Translations need English text to fall back to. */
function checkOptionalText(value: LocalizedText | null | undefined, field: string) {
  if (value && !value.en.trim() && (value.hi?.trim() || value.te?.trim())) {
    throw new Error(`Please add the English ${field}, or clear the translations.`);
  }
}

/** Checks the fields present in `input`; throws a user-facing message on the first problem. */
export function validateAlbum(input: Partial<GalleryAlbumInput>): void {
  if (input.title !== undefined && !input.title.en.trim()) {
    throw new Error('Please enter an English title.');
  }
  checkOptionalText(input.description, 'description');
  if (input.coverImageUrl && input.coverImageUrl.length > 2000) {
    throw new Error('The cover picture address is too long.');
  }
}

export function validatePhoto(input: Partial<GalleryPhotoInput>): void {
  checkOptionalText(input.caption, 'caption');
}

export function validateImage(image: GalleryImage): void {
  if (!isGalleryImageType(image.type) || image.blob.type !== image.type) {
    throw new Error('Only JPEG, PNG and WebP images can be uploaded.');
  }
  if (image.blob.size > GALLERY_MAX_BYTES) {
    throw new Error('The picture is larger than 10 MB.');
  }
}

/** "<album id>/<random UUID>.<extension>": never the original file name. */
export function galleryStoragePath(albumId: string, type: GalleryImageType): string {
  return `${albumId}/${crypto.randomUUID()}.${GALLERY_IMAGE_TYPES[type]}`;
}
