import type { GalleryAlbum, GalleryPhoto } from '@ashram/types';

/**
 * Who can see a photo, matching the RLS rule on public.gallery_photos:
 * visitors see a photo only when it is approved for publishing AND its album is published.
 */
export type PhotoVisibility = { visible: true } | { visible: false; reason: string };

export function photoVisibility(
  album: Pick<GalleryAlbum, 'status'>,
  photo: Pick<GalleryPhoto, 'publishApproved'>,
): PhotoVisibility {
  if (!photo.publishApproved) return { visible: false, reason: 'No permission to publish yet' };
  if (album.status !== 'published') return { visible: false, reason: 'Album is not published' };
  return { visible: true };
}

export const visibleStyle = {
  label: 'Visitors can see',
  className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

export const hiddenStyle = {
  label: 'Hidden from visitors',
  className: 'border-sand-300 bg-sand-100 text-sand-700',
};

export const coverStyle = {
  label: 'Album cover',
  className: 'border-primary-200 bg-primary-50 text-primary-800',
};

export function photoCountLabel(n: number): string {
  return n === 1 ? '1 photo' : `${n} photos`;
}

/** Short name for a photo in messages: its English caption, or its position. */
export function photoName(photo: GalleryPhoto, index: number): string {
  const caption = photo.caption?.en.trim();
  return caption ? `“${caption}”` : `Photo ${index + 1}`;
}
