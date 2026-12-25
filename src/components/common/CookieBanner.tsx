import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { choose, useConsent } from '@/features/analytics/analytics';

/** Accept and Reject look the same on purpose: neither choice is pushed. */
export function CookieBanner() {
  const { choice, open } = useConsent();
  const panel = useRef<HTMLElement>(null);
  // Opened again from the footer: take keyboard and screen reader users there.
  useEffect(() => { if (open && choice) panel.current?.focus(); }, [open, choice]);
  if (!open) return null;
  return (
    <section ref={panel} tabIndex={-1} aria-label="Cookie choices" className="fixed inset-x-3 bottom-3 z-[60] mx-auto mb-[env(safe-area-inset-bottom)] max-w-3xl animate-fade rounded-2xl border bg-white p-4 shadow-lift outline-none sm:flex sm:items-center sm:gap-6 sm:p-5">
      <div className="text-sm leading-relaxed text-ink-soft">
        <p>
          <strong className="text-ink">May we count your visit?</strong> With your permission, Google Analytics uses cookies to show us which pages are useful. The site works the same either way. <Link to="/privacy" className="underline underline-offset-2 hover:text-rani">Privacy policy</Link>
        </p>
        {choice && <p className="mt-1">Your current choice: <strong className="text-ink">{choice === 'granted' ? 'accepted' : 'rejected'}</strong>.</p>}
      </div>
      <div className="mt-3 grid shrink-0 grid-cols-2 gap-2 sm:mt-0">
        <Button onClick={() => choose('denied')}>Reject</Button>
        <Button onClick={() => choose('granted')}>Accept</Button>
      </div>
    </section>
  );
}
