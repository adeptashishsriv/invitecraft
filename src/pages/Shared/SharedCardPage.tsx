import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogoMark } from '@/components/common/Logo';
import { Button } from '@/components/ui/button';
import { openShared } from '@/features/account/share';

type Card = { state: 'loading' | 'gone' | 'failed' } | { state: 'ready'; pages: string[] };

/** The page behind a share link: /card/#id. */
export function SharedCardPage() {
  const id = useLocation().hash.slice(1);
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
  const many = card.state === 'ready' && card.pages.length > 1;

  return (
    <div className="flex min-h-dvh flex-col bg-mist">
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-xl font-semibold"><LogoMark />Toran Cards</Link>
        <Button asChild size="sm" variant="secondary"><Link to="/templates">Make your own card</Link></Button>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6">
        {card.state === 'ready' ? (
          <>
            <h1 className="sr-only">A card for you</h1>
            <div className="flex flex-wrap items-center justify-center gap-6">
              {card.pages.map((src, i) => <img key={i} src={src} alt={many ? `Your card, page ${i + 1} of ${card.pages.length}` : 'Your card'} className="h-auto max-h-[calc(100dvh-11rem)] w-auto max-w-[min(100%,52rem)] rounded shadow-lift max-sm:max-h-none" />)}
            </div>
          </>
        ) : card.state === 'loading' ? (
          <p role="status" className="text-lg text-ink-soft">Opening your card</p>
        ) : card.state === 'gone' ? (
          <Note title="This card is no longer shared">The person who made it may have stopped sharing it, or part of the link is missing. Ask them to send it again.</Note>
        ) : (
          <Note title="The card could not be opened" action={<Button onClick={() => setAttempt((n) => n + 1)}>Try again</Button>}>Check your connection, then try again.</Note>
        )}
      </main>
      <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 py-5 text-sm text-ink-soft">
        <span>Made with Toran Cards</span>
        <Link to="/privacy" className="underline underline-offset-2 hover:text-rani">Privacy</Link>
        <Link to="/contact" className="underline underline-offset-2 hover:text-rani">Report this card</Link>
      </footer>
    </div>
  );
}

const Note = ({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) => (
  <div className="max-w-md text-center"><h1 className="display text-3xl">{title}</h1><p className="mt-3 text-lg text-ink-soft">{children}</p>{action && <div className="mt-6">{action}</div>}</div>
);
