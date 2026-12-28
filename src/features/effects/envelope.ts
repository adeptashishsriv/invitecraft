/* The look of the envelope, shared by the page that opens it and the picture of it
   that people send with a link. */
import type { MovingEffect } from './effects';

/** Colours of the back, the sides, the bottom fold, the flap and the seal. */
export const ENVELOPE: Record<MovingEffect, [string, string, string, string, string]> = {
  petals: ['#8f1246', '#c42a69', '#b81d5c', '#d23f7b', '#f5a623'],
  confetti: ['#0f5058', '#238590', '#1b7580', '#34979f', '#f5a623'],
  snow: ['#7d1420', '#b92a38', '#a9202e', '#c93c49', '#f3e3c0'],
  fireworks: ['#141d47', '#2c3b7d', '#25336f', '#3a4b93', '#e9b949'],
};
/** Drawn on 300 by 200. */
export const FOLDS = {
  sides: 'M0 0 150 112 0 200ZM300 0 150 112 300 200Z',
  bottom: 'M6 200 141 100q9-7 18 0L294 200Z',
  flap: 'M6 0H294q6 0 3 6L160 114q-10 8-20 0L3 6Q0 0 6 0Z',
};

/** Sky from top to bottom, and the colour of words on it. Matches SKY in CardReveal.tsx. */
const SCENE: Record<MovingEffect, [string, string, string]> = {
  petals: ['#fff6e3', '#fde6ee', '#12343b'],
  confetti: ['#e9f6f6', '#fff4dc', '#12343b'],
  snow: ['#142c45', '#41708f', '#ffffff'],
  fireworks: ['#0a0f2c', '#33235c', '#ffffff'],
};

/** The sealed envelope as a JPEG data address, for a chat. Keeps the card a surprise.
    Wide: the shape chat apps use for links, drawn once into public/images by npm run previews. */
export async function envelopePicture(effect: MovingEffect, wide = false): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = wide ? 630 : 1000;
  const c = canvas.getContext('2d');
  if (!c) throw new Error('This browser cannot draw pictures.');
  // Without the fonts the words are drawn in a similar one.
  await Promise.all(['88px "Rozha One UI"', '40px Figtree'].map((font) => document.fonts.load(font))).catch(() => undefined);
  const [back, side, bottom, flap, seal] = ENVELOPE[effect];
  const [top, end, ink] = SCENE[effect];
  const sky = c.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, top);
  sky.addColorStop(1, end);
  c.fillStyle = sky;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = ink;
  c.textAlign = 'center';
  c.font = '88px "Rozha One UI", Georgia, serif';
  c.fillText('You have a card', 600, wide ? 118 : 165);
  if (!wide) {
    c.font = '40px Figtree, sans-serif';
    c.fillText('Tap the link to open it', 600, 925);
  }

  c.save();
  const size = wide ? 2.1 : 2.6;
  c.translate(600 - 150 * size, wide ? 162 : 270);
  c.scale(size, size);
  const sheet = new Path2D();
  sheet.roundRect(0, 0, 300, 200, 8);
  c.shadowColor = 'rgb(10 25 40 / 0.35)';
  c.shadowBlur = 60;
  c.shadowOffsetY = 34;
  c.fillStyle = back;
  c.fill(sheet);
  c.shadowColor = 'transparent';
  c.clip(sheet);
  c.strokeStyle = 'rgb(0 0 0 / 0.13)';
  for (const [d, color] of [[FOLDS.sides, side], [FOLDS.bottom, bottom], [FOLDS.flap, flap]] as const) {
    const fold = new Path2D(d);
    c.fillStyle = color;
    c.fill(fold);
    c.stroke(fold);
  }
  c.translate(150, 112);
  const dot = (radius: number) => { c.beginPath(); c.arc(0, 0, radius, 0, Math.PI * 2); };
  c.fillStyle = seal;
  dot(23);
  c.fill();
  c.strokeStyle = 'rgb(0 0 0 / 0.2)';
  dot(18);
  c.stroke();
  c.fillStyle = 'rgb(0 0 0 / 0.2)';
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    c.beginPath();
    c.ellipse(0, -8.5, 3.4, 6.4, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = seal;
  dot(3.4);
  c.fill();
  c.restore();
  return canvas.toDataURL('image/jpeg', 0.9);
}
