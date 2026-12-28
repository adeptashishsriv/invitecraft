/* The wide picture that chat apps show with a link. */

/** Mirrored in firestore.rules. Fits in one document beside two pages. */
export const MAX_PREVIEW_BYTES = 200_000;
/** The shape that chat apps show without cutting anything off. */
const WIDTH = 1200;
const HEIGHT = 630;

/** The whole first page, on a blurred enlargement of itself. */
export async function previewPicture(firstPage: Uint8Array): Promise<Uint8Array | null> {
  const card = await createImageBitmap(new Blob([firstPage.slice()], { type: 'image/jpeg' }));
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const c = canvas.getContext('2d');
  if (!c) return null;
  c.imageSmoothingQuality = 'high';
  // Shrinking and enlarging blurs in every browser. Safari has no blur filter.
  const tiny = document.createElement('canvas');
  tiny.width = 12;
  tiny.height = 6;
  const t = tiny.getContext('2d');
  if (!t) return null;
  const strip = Math.min(card.height, (card.width * HEIGHT) / WIDTH);
  t.drawImage(card, 0, (card.height - strip) / 2, card.width, strip, 0, 0, tiny.width, tiny.height);
  c.drawImage(tiny, 0.5, 0.5, tiny.width - 1, tiny.height - 1, 0, 0, WIDTH, HEIGHT);
  c.fillStyle = 'rgb(18 52 59 / 0.22)';
  c.fillRect(0, 0, WIDTH, HEIGHT);

  const scale = Math.min((HEIGHT - 36) / card.height, (WIDTH - 72) / card.width);
  const [w, h] = [card.width * scale, card.height * scale];
  c.shadowColor = 'rgb(10 25 40 / 0.45)';
  c.shadowBlur = 36;
  c.shadowOffsetY = 10;
  c.drawImage(card, (WIDTH - w) / 2, (HEIGHT - h) / 2, w, h);
  card.close();
  for (const quality of [0.88, 0.78, 0.65, 0.5]) {
    const picture = await new Promise<Blob | null>((resolve) => { canvas.toBlob(resolve, 'image/jpeg', quality); });
    if (picture && picture.size <= MAX_PREVIEW_BYTES) return new Uint8Array(await picture.arrayBuffer());
  }
  return null;
}
