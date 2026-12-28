import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Effect, MovingEffect } from '@/features/effects/effects';
import { playEffect } from '@/features/effects/particles';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils';

/** Envelope: back, sides, bottom fold, flap and seal. */
const PAPER: Record<MovingEffect, [string, string, string, string, string]> = {
  petals: ['#8f1246', '#c42a69', '#b81d5c', '#d23f7b', '#f5a623'],
  confetti: ['#0f5058', '#238590', '#1b7580', '#34979f', '#f5a623'],
  snow: ['#7d1420', '#b92a38', '#a9202e', '#c93c49', '#f3e3c0'],
  fireworks: ['#141d47', '#2c3b7d', '#25336f', '#3a4b93', '#e9b949'],
};
/** The sky behind the card. White snow and sparks need a dark one. */
const SKY: Record<Effect, string> = {
  none: 'bg-mist',
  petals: 'bg-linear-to-b from-[#fff6e3] to-[#fde6ee]',
  confetti: 'bg-linear-to-b from-[#e9f6f6] to-[#fff4dc]',
  snow: 'bg-linear-to-b from-[#142c45] to-[#41708f] text-white',
  fireworks: 'bg-linear-to-b from-[#0a0f2c] to-[#33235c] text-white',
};
export const skyOf = (effect: Effect) => SKY[effect];
export const isDark = (effect: Effect) => effect === 'snow' || effect === 'fireworks';

/** From the tap until the card has left the envelope. Matches the styles in index.css. */
const OPENING_MS = 1650;

/** A shared card. With an effect, it arrives in an envelope that the guest opens. */
export function CardReveal({ pages, effect }: { pages: string[]; effect: Effect }) {
  const still = useMediaQuery('(prefers-reduced-motion: reduce)');
  if (effect === 'none' || still) return <><h1 className="sr-only">A card for you</h1><Pages pages={pages} /></>;
  return <Envelope key={effect} pages={pages} effect={effect} />;
}

function Envelope({ pages, effect }: { pages: string[]; effect: MovingEffect }) {
  const [phase, setPhase] = useState<'closed' | 'opening' | 'open'>('closed');
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (phase !== 'opening') return;
    const timer = setTimeout(() => {
      setPhase('open');
      // The button that had the focus is gone.
      title.current?.focus({ preventScroll: true });
    }, OPENING_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const started = phase !== 'closed';
  useEffect(() => {
    if (!started || !canvas.current) return;
    const surface = canvas.current;
    let stop = () => {};
    const timer = setTimeout(() => { stop = playEffect(surface, effect); }, 700);
    return () => { clearTimeout(timer); stop(); };
  }, [started, effect]);

  const [back, side, bottom, flap, seal] = PAPER[effect];
  return (
    <>
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-20 size-full" />
      <h1 ref={title} tabIndex={-1} className={cn('outline-none', phase === 'open' ? 'sr-only' : cn('display text-center text-3xl text-inherit transition-opacity duration-300 sm:text-4xl', started && 'opacity-0'))}>{phase === 'open' ? 'A card for you' : 'You have a card'}</h1>
      {phase === 'open' ? (
        <>
          <Pages pages={pages} arriving />
          <button type="button" onClick={() => setPhase('closed')} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold hover:underline"><RotateCcw className="size-4" aria-hidden />Play again</button>
        </>
      ) : (
        <>
          <button
            type="button" aria-label="Open your card" data-opening={started || undefined} disabled={started} onClick={() => setPhase('opening')}
            className="envelope mt-10 block w-[min(86vw,29rem)]" style={{ '--seal': seal } as CSSProperties}
          >
            <span className="envelope-back" style={{ background: back }} />
            <span className="envelope-card"><img src={pages[0]} alt="" /></span>
            <svg className="envelope-front" viewBox="0 0 300 200" aria-hidden>
              <path d="M0 0 150 112 0 200ZM300 0 150 112 300 200Z" fill={side} />
              <path d="M6 200 141 100q9-7 18 0L294 200Z" fill={bottom} stroke="#0002" />
            </svg>
            <svg className="envelope-flap" viewBox="0 0 300 200" aria-hidden><path d="M6 0H294q6 0 3 6L160 114q-10 8-20 0L3 6Q0 0 6 0Z" fill={flap} stroke="#0002" /></svg>
            <svg className="envelope-seal" viewBox="0 0 60 60" aria-hidden>
              <circle cx="30" cy="30" r="27" fill={seal} /><circle cx="30" cy="30" r="21" fill="none" stroke="#0003" strokeWidth="1.5" />
              {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx="30" cy="20" rx="4" ry="7.5" fill="#0003" transform={`rotate(${i * 45} 30 30)`} />)}
              <circle cx="30" cy="30" r="4" fill={seal} />
            </svg>
          </button>
          <p className={cn('mt-8 text-lg transition-opacity duration-300', started && 'opacity-0')}>Tap the envelope to open it</p>
        </>
      )}
    </>
  );
}

const Pages = ({ pages, arriving }: { pages: string[]; arriving?: boolean }) => (
  <div className="flex flex-wrap items-center justify-center gap-6">
    {pages.map((src, i) => (
      <img
        key={i} src={src} alt={pages.length > 1 ? `Your card, page ${i + 1} of ${pages.length}` : 'Your card'}
        style={arriving ? { animationDelay: `${i * 0.7}s` } : undefined}
        className={cn('h-auto w-auto max-w-[min(100%,52rem)] rounded shadow-lift max-sm:max-h-none', arriving ? 'max-h-[calc(100dvh-15rem)] animate-arrive' : 'max-h-[calc(100dvh-11rem)]')}
      />
    ))}
  </div>
);
