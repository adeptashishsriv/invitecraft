/* The strip with our web address under a picture that is sent in a chat. */
const SITE_ADDRESS = 'www.torancards.com';

/** Height of the strip. It follows the area, so that it stays in proportion on wide and tall cards. */
const stripHeight = (width: number, height: number) => Math.round(Math.sqrt(width * height) * 0.055);

/** The picture with the strip below it, so that nothing on the card is covered. Both are JPEG data addresses. */
export async function signPicture(picture: string): Promise<string> {
  const image = new Image();
  image.src = picture;
  await image.decode();
  const { naturalWidth: width, naturalHeight: height } = image;
  const strip = stripHeight(width, height);
  const size = strip * 0.5;
  const plain = `400 ${size}px Figtree, sans-serif`;
  const bold = `600 ${size}px Figtree, sans-serif`;
  await Promise.all([document.fonts.load(plain), document.fonts.load(bold)]).catch(() => undefined);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height + strip;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.drawImage(image, 0, 0);
  const words = [{ text: 'Made with ', font: plain, color: '#48626a' }, { text: SITE_ADDRESS, font: bold, color: '#be185d' }]
    .map((part) => { c.font = part.font; return { ...part, width: c.measureText(part.text).width }; });
  let x = (width - words.reduce((sum, part) => sum + part.width, 0)) / 2;
  c.textBaseline = 'middle';
  for (const part of words) {
    c.font = part.font;
    c.fillStyle = part.color;
    c.fillText(part.text, x, height + strip * 0.53);
    x += part.width;
  }
  return canvas.toDataURL('image/jpeg', 0.92);
}
