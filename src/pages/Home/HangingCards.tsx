import { Link } from 'react-router-dom';
import type { Season } from '@/data/seasons';
import { getTemplate, queryTemplates, templatePreview } from '@/services/templateService';

/* Real templates, pegged to a line like the cards on a festive string. */
const CARDS = [
  { id: 'wedding-005', drop: 6, tilt: -3 },
  { id: 'haldi-001', drop: 46, tilt: 2.5 },
  { id: 'wedding-004', drop: 68, tilt: -1.5 },
  { id: 'birthday-001', drop: 68, tilt: 2 },
  { id: 'wedding-002', drop: 46, tilt: -2.5 },
  { id: 'birthday-004', drop: 6, tilt: 3 },
];

/** The two cards in the middle, which even a phone shows, belong to the season. */
const cardsFor = (season: Season | null) => {
  if (!season) return CARDS;
  const [left, right] = queryTemplates({ category: season.category }).filter((t) => t.orientation === 'portrait' && !CARDS.some((c) => c.id === t.id));
  return CARDS.map((c, i) => ({ ...c, id: (i === 2 ? left?.id : i === 3 ? right?.id : undefined) ?? c.id }));
};

export const HangingCards = ({ season }: { season: Season | null }) => (
  <div className="relative mx-auto mt-5 h-[21rem] w-full max-w-[100rem] sm:h-[25rem] lg:h-[28rem]">
    <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute top-0 left-1/2 h-28 w-full min-w-[75rem] -translate-x-1/2" aria-hidden>
      <path d="M-10 12C300 112 900 112 1210 12" fill="none" stroke="#12343B" strokeWidth="2" vectorEffect="non-scaling-stroke" opacity="0.55" />
    </svg>
    <ul className="absolute top-3 left-1/2 flex w-max -translate-x-1/2 gap-4 sm:gap-7 lg:gap-9">
      {cardsFor(season).map((c, i) => {
        const t = getTemplate(c.id);
        if (!t) return null;
        return (
          <li key={c.id} style={{ marginTop: c.drop }}>
            <Link
              to={`/templates/${c.id}`} aria-label={`Preview ${t.name}`}
              className="group block origin-top animate-hang rounded-lg"
              style={{ '--tilt': `${c.tilt}deg`, '--from': `${c.tilt * -3}deg`, animationDelay: `${i * 70}ms` } as React.CSSProperties}
            >
              <span className="relative z-10 mx-auto -mb-3 block h-8 w-3 rounded-sm bg-marigold shadow-soft" aria-hidden />
              <img
                src={templatePreview(c.id, 'small')} alt={`${t.name} invitation`} width={400} height={560} fetchPriority={i > 0 && i < 5 ? 'high' : 'auto'}
                className="w-38 rounded-lg shadow-lift transition-transform duration-300 group-hover:translate-y-1.5 sm:w-50 lg:w-57"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  </div>
);
