/* The look of the envelope, shared by the page that opens it and the pictures of it in
   public/images, which tools/previews draws. */
import type { Effect, MovingEffect } from './effects';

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

/** The picture that chat apps show with a link to a card without a template. */
export const envelopeImage = (effect: Effect) => `images/envelope-${effect === 'none' ? 'confetti' : effect}.jpg`;
/** The same for a card made from a template: its design, without names and dates. */
export const designImage = (templateId: string) => `images/chat/${templateId}.jpg`;
