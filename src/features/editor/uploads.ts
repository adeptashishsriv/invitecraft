import type { UploadedImage } from '@/types';
import { createId } from '@/utils';

/** Enough for a full A4 page at 300 DPI without filling the browser's storage. */
const MAX_SIDE = 3508;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const ACCEPT_IMAGES = ACCEPTED.join(',');

/** Read a picture, turn it upright, and shrink it if it is larger than print needs. */
export async function readImageFile(file: File): Promise<UploadedImage> {
  if (!ACCEPTED.includes(file.type)) {
    throw new Error(`${file.name} is not a supported picture. Use a JPG, PNG, WebP or GIF file.`);
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch (error) {
    throw new Error(`${file.name} could not be read. The file may be damaged.`, { cause: error });
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not process the picture.');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // JPEG has no transparency, so everything else is kept as PNG.
  const src = file.type === 'image/jpeg' ? canvas.toDataURL('image/jpeg', 0.92) : canvas.toDataURL('image/png');
  return { id: createId(), name: file.name, src, width: canvas.width, height: canvas.height, createdAt: Date.now() };
}
