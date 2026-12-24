import {
  GALLERY_MAX_BYTES,
  isGalleryImageType,
  type GalleryImage,
  type GalleryImageType,
} from '@ashram/data';

/**
 * Prepares a photo for upload, entirely in the browser:
 *   * longest side at most 2000 px, never enlarged;
 *   * upright: browsers apply the camera's rotation (EXIF orientation) when they decode
 *     an <img>, so its natural size and what drawImage paints are already the right way up;
 *   * no hidden data: the copy is drawn onto a canvas and encoded from pixels only, so
 *     EXIF, GPS location, camera details and XMP are never carried over.
 * Only this copy is uploaded, never the original file.
 */

export const MAX_SIDE = 2000;
const QUALITY = 0.85;

/** Lets the file picker offer only the accepted types. */
export const ACCEPT = 'image/jpeg,image/png,image/webp';

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const HEIC_NAME = /\.(heic|heif)$/i;

/** Why a file cannot be uploaded, or null when it can. */
export function fileProblem(file: File): string | null {
  if (file.type === 'image/heic' || file.type === 'image/heif' || HEIC_NAME.test(file.name)) {
    return 'HEIC photos (the usual iPhone format) cannot be used. Save or share the photo as JPEG first. On an iPhone you can also choose Settings › Camera › Formats › Most Compatible.';
  }
  if (!isGalleryImageType(file.type)) {
    return 'This type of file cannot be used. Please choose a JPEG, PNG or WebP image.';
  }
  if (file.size > GALLERY_MAX_BYTES) {
    return `This file is ${formatBytes(file.size)}. The limit is 10 MB.`;
  }
  return null;
}

function encode(canvas: HTMLCanvasElement, type: GalleryImageType): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

export interface PreparedImage extends GalleryImage {
  width: number;
  height: number;
}

/** Throws a user-facing message when the picture cannot be prepared. */
export async function prepareImage(file: File): Promise<PreparedImage> {
  const problem = fileProblem(file);
  if (problem) throw new Error(problem);

  const url = URL.createObjectURL(file);
  const canvas = document.createElement('canvas');
  try {
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      throw new Error(
        'This picture could not be opened. The file may be damaged, or may not really be a JPEG, PNG or WebP image.',
      );
    }

    const { naturalWidth: w, naturalHeight: h } = img;
    if (!w || !h) throw new Error('This picture has no size and cannot be used.');
    const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
    const width = Math.max(1, Math.round(w * scale));
    const height = Math.max(1, Math.round(h * scale));

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx)
      throw new Error('This browser could not prepare the picture. Please try another browser.');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    // Keep the original format (PNG keeps transparency). A browser that cannot write
    // the requested type returns PNG instead, so use the type it actually produced.
    const blob = await encode(canvas, file.type as GalleryImageType);
    if (!blob || !isGalleryImageType(blob.type)) {
      throw new Error('This browser could not prepare the picture. Please try another browser.');
    }
    if (blob.size > GALLERY_MAX_BYTES) {
      throw new Error(
        'Even after resizing, this picture is larger than 10 MB. Please save it as JPEG and try again.',
      );
    }
    return { blob, type: blob.type, width, height };
  } finally {
    URL.revokeObjectURL(url);
    // Frees the canvas memory straight away (matters on phones).
    canvas.width = 0;
    canvas.height = 0;
  }
}
