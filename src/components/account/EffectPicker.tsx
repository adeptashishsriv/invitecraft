import { Ban, Flower2, LoaderCircle, PartyPopper, Play, Snowflake, Sparkles, X } from 'lucide-react';
import { Dialog as Primitive } from 'radix-ui';
import { useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { CardReveal, isDark, skyOf } from '@/components/shared/CardReveal';
import { Button } from '@/components/ui/button';
import { sharePictures } from '@/features/account/share';
import { EFFECTS, type Effect } from '@/features/effects/effects';
import type { CardDocument } from '@/types';
import { cn } from '@/utils';

const ICONS: Record<Effect, ReactNode> = { petals: <Flower2 />, confetti: <PartyPopper />, snow: <Snowflake />, fireworks: <Sparkles />, none: <Ban /> };

/**
 * Chooses how a shared card opens, and shows it before anything is put online.
 * Once there is a link the choice has been made, so it is one line that can be opened again.
 */
export function EffectPicker({ value, onChange, document, sent }: { value: Effect; onChange(effect: Effect): void; document: CardDocument; sent: boolean }) {
  const [changing, setChanging] = useState(false);
  const chosen = EFFECTS.find((e) => e.id === value)!;
  const [pages, setPages] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => () => pages?.forEach((url) => URL.revokeObjectURL(url)), [pages]);

  const preview = async () => {
    setBusy(true);
    try {
      setPages((await sharePictures(document)).map((bytes) => URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/jpeg' }))));
    } catch {
      toast.error('The preview could not be made. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const choices = (
    <fieldset className={cn(!sent && 'mt-5')}>
      <legend className={cn(sent ? 'sr-only' : 'mb-2 text-sm font-semibold')}>How should the card open?</legend>
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {EFFECTS.map((e) => (
          <label key={e.id} className={cn('grid cursor-pointer justify-items-center gap-1.5 border-2 px-0.5 text-xs font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rani', sent ? 'rounded-xl py-2 [&_svg]:size-4.5' : 'rounded-2xl py-2.5 [&_svg]:size-5.5', value === e.id ? 'border-rani bg-blush text-rani-dark' : 'text-ink-soft hover:bg-mist')}>
            <input type="radio" name="effect" value={e.id} checked={value === e.id} onChange={() => onChange(e.id)} className="sr-only" />
            {ICONS[e.id]}{e.label}
          </label>
        ))}
      </div>
      <div className="mt-2.5 flex items-start justify-between gap-3">
        <p className="text-sm text-ink-soft">{sent ? 'A link you already sent keeps the opening it had.' : chosen.text}</p>
        <Button variant="secondary" size="sm" className="shrink-0" disabled={busy} onClick={() => void preview()}>{busy ? <LoaderCircle className="animate-spin" /> : <Play />}Try it</Button>
      </div>
    </fieldset>
  );

  return (
    <>
      {sent ? (
        <div className="border-t">
          <div className="flex min-h-13 items-center justify-between gap-3">
            <p className="flex items-center gap-2 [&_svg]:size-5 [&_svg]:text-rani">{ICONS[value]}<span>{value === 'none' ? 'Opens straight away' : <>Opens with <b className="font-semibold">{chosen.label.toLowerCase()}</b></>}</span></p>
            <Button variant="ghost" size="sm" className="-mr-4 text-rani" aria-expanded={changing} aria-label={changing ? undefined : 'Change how the card opens'} onClick={() => setChanging(!changing)}>{changing ? 'Done' : 'Change'}</Button>
          </div>
          {changing && <div className="pb-4">{choices}</div>}
        </div>
      ) : choices}
      <Primitive.Root open={pages !== null} onOpenChange={(open) => { if (!open) setPages(null); }}>
        <Primitive.Portal>
          <Primitive.Content aria-describedby={undefined} className={cn('fixed inset-0 z-60 flex flex-col overflow-y-auto', skyOf(value))}>
            <div className="flex h-16 shrink-0 items-center justify-between gap-3 px-4 sm:px-6">
              <Primitive.Title className="font-semibold">What your guests see</Primitive.Title>
              <Primitive.Close className={cn('inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold', isDark(value) ? 'hover:bg-white/15' : 'hover:bg-ink/10')}><X className="size-5" aria-hidden />Close preview</Primitive.Close>
            </div>
            <div className="flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6">{pages && <CardReveal pages={pages} effect={value} />}</div>
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </>
  );
}
