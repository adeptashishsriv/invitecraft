/* What a guest sees when a shared card opens: an envelope, and something in the air.
   The choice is part of the link itself, so nothing about it is stored online. */
import { getTemplate } from '@/services/templateService';

export const EFFECTS = [
  { id: 'petals', label: 'Petals', text: 'Your guests tap an envelope. The card slides out while marigold and rose petals fall.' },
  { id: 'confetti', label: 'Confetti', text: 'Your guests tap an envelope. The card slides out in a burst of confetti.' },
  { id: 'snow', label: 'Snow', text: 'Your guests tap an envelope. The card slides out while snow falls.' },
  { id: 'fireworks', label: 'Fireworks', text: 'Your guests tap an envelope. The card slides out under fireworks.' },
  { id: 'none', label: 'None', text: 'Your guests see the card straight away, without an envelope.' },
] as const;
export type Effect = (typeof EFFECTS)[number]['id'];
export type MovingEffect = Exclude<Effect, 'none'>;

export const isEffect = (id: unknown): id is Effect => EFFECTS.some((e) => e.id === id);

const BY_CATEGORY: Record<string, Effect> = {
  christmas: 'snow', 'new-year': 'fireworks',
  birthday: 'confetti', 'baby-shower': 'confetti', graduation: 'confetti', school: 'confetti', retirement: 'confetti', party: 'confetti',
  corporate: 'none',
};
const BY_FESTIVAL: Record<string, Effect> = { christmas: 'snow', diwali: 'fireworks' };

/** The effect that suits a card. Weddings, ceremonies and other festivals get petals. */
export function effectFor(templateId: string | null): Effect {
  const template = getTemplate(templateId);
  // Without a template we cannot tell what the card is for, and it may be a sad occasion.
  if (!template) return 'none';
  return (template.category === 'festival' ? BY_FESTIVAL[template.subcategory] : BY_CATEGORY[template.category]) ?? 'petals';
}

/** Splits what follows the # of a link: "id" or "id-petals". Links without an effect show the card at once. */
export function readShareCode(code: string): { id: string; effect: Effect } {
  const [id = '', effect] = code.split('-');
  return { id, effect: isEffect(effect) ? effect : 'none' };
}
export const shareCode = (id: string, effect: Effect) => (effect === 'none' ? id : `${id}-${effect}`);
