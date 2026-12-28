import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import type { Season } from '@/data/seasons';
import { getCategory, queryTemplates, templatePreview, templatesIn } from '@/services/templateService';

/** The occasion of the moment, with a few of its designs. */
export function SeasonBanner({ season }: { season: Season }) {
  const category = getCategory(season.category);
  if (!category) return null;
  const picks = queryTemplates({ category: category.id }).filter((t) => t.orientation === 'portrait').slice(0, 4);
  return (
    <section aria-labelledby="season" className="relative overflow-hidden rounded-card p-6 text-white shadow-soft sm:p-9" style={{ backgroundColor: category.color }}>
      <span className="absolute inset-0 bg-linear-to-br from-black/30 to-black/5" aria-hidden />
      <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_1.7fr]">
        <div>
          <p className="inline-flex rounded-full bg-marigold px-3 py-1 text-sm font-semibold text-ink">In season now</p>
          <h2 id="season" className="display mt-4 text-3xl text-white sm:text-[2.6rem]">{season.title}</h2>
          <p className="mt-3 max-w-[42ch] text-lg text-white/90">{season.text}</p>
          <Button asChild variant="secondary" className="mt-6"><Link to={`/categories/${category.id}`}>See all {templatesIn(category.id).length} {category.name} designs</Link></Button>
        </div>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {picks.map((t) => (
            <li key={t.id}>
              <Link to={`/templates/${t.id}`} aria-label={`Preview ${t.name}`} className="group block rounded-lg focus-visible:outline-white">
                <img src={templatePreview(t.id, 'small')} alt="" width={400} height={560} loading="lazy" className="h-auto w-full rounded-lg shadow-lift transition-transform duration-300 group-hover:-translate-y-1.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
