import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogoMark } from '@/components/common/Logo';
import { CardReveal, isDark, skyOf } from '@/components/shared/CardReveal';
import { Button } from '@/components/ui/button';
import { openShared } from '@/features/account/share';
import { readShareCode, type Effect } from '@/features/effects/effects';
import { cn } from '@/utils';

type Card = { state: 'loading' | 'gone' | 'failed' } | { state: 'ready'; pages: string[] };

/** The page behind a share link: /card/#id, or /card/petals/#id for a card that opens with an effect. */
export function SharedCardPage({ opening }: { opening?: Effect }) {
  const code = readShareCode(useLocation().hash.slice(1));
  const id = code.id;
  const effect = opening ?? code.effect;
  const [card, setCard] = useState<Card>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    setCard({ state: 'loading' });
    openShared(id).then(
      (pages) => { if (current) setCard(pages ? { state: 'ready', pages } : { state: 'gone' }); },
      () => { if (current) setCard({ state: 'failed' }); },
    );
    return () => { current = false; };
  }, [id, attempt]);
  // The page is built beforehand without knowing the link, so the sky waits for the card.
  const sky = card.state === 'ready' ? effect : 'none';

  return (
    <div className={cn('flex min-h-dvh flex-col overflow-x-clip', skyOf(sky))}>
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-xl font-semibold"><LogoMark />Toran Cards</Link>
        <Button asChild size="sm" variant="secondary"><Link to="/templates">Make your own card</Link></Button>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6">
        {card.state === 'ready' ? (
          <CardReveal pages={card.pages} effect={effect} />
        ) : card.state === 'loading' ? (
          <p role="status" className="text-lg text-ink-soft">Opening your card</p>
        ) : card.state === 'gone' ? (
          <Note title="This card is no longer shared">The person who made it may have stopped sharing it, or part of the link is missing. Ask them to send it again.</Note>
        ) : (
          <Note title="The card could not be opened" action={<Button onClick={() => setAttempt((n) => n + 1)}>Try again</Button>}>Check your connection, then try again.</Note>
        )}
      </main>
      <footer className={cn('flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 py-5 text-sm', !isDark(sky) && 'text-ink-soft')}>
        <span>Made with Toran Cards</span>
        <Link to="/privacy" className="underline underline-offset-2 hover:no-underline">Privacy</Link>
        <Link to="/contact" className="underline underline-offset-2 hover:no-underline">Report this card</Link>
      </footer>
    </div>
  );
}

const Note = ({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) => (
  <div className="max-w-md text-center"><h1 className="display text-3xl">{title}</h1><p className="mt-3 text-lg text-ink-soft">{children}</p>{action && <div className="mt-6">{action}</div>}</div>
);
