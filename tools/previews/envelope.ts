import type { MovingEffect } from '@/features/effects/effects';
import { ENVELOPE, FOLDS } from '@/features/effects/envelope';

/** Sky from top to bottom, and the colour of words on it. Matches SKY in CardReveal.tsx. */
const SCENE: Record<MovingEffect, [string, string, string]> = {
  petals: ['#fff6e3', '#fde6ee', '#12343b'],
  confetti: ['#e9f6f6', '#fff4dc', '#12343b'],
  snow: ['#142c45', '#41708f', '#ffffff'],
  fireworks: ['#0a0f2c', '#33235c', '#ffffff'],
};

/** The sealed envelope as a JPEG data address, in the shape chat apps use for links.
    WhatsApp often shows only the square in the middle, so everything has to fit in there. */
export async function envelopePicture(effect: MovingEffect): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const c = canvas.getContext('2d');
  if (!c) throw new Error('This browser cannot draw pictures.');
  await document.fonts.load('74px "Rozha One UI"');
  const [back, side, bottom, flap, seal] = ENVELOPE[effect];
  const [top, end, ink] = SCENE[effect];
  const sky = c.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, top);
  sky.addColorStop(1, end);
  c.fillStyle = sky;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = ink;
  c.textAlign = 'center';
  c.font = '74px "Rozha One UI", Georgia, serif';
  c.fillText('You have a card', 600, 124);

  c.save();
  c.translate(330, 176);
  c.scale(1.8, 1.8);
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
