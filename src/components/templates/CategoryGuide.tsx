import { Link } from 'react-router-dom';
import { categoryGuides } from '@/data/category-guides';
import { categories } from '@/services/templateService';
import type { Category } from '@/types';

/** Wording ideas and advice below the designs, for people and for search engines. */
export function CategoryGuide({ category }: { category: Category }) {
  const guide = categoryGuides[category.id];
  const related = categories.filter((c) => c.group === category.group && c.id !== category.id).slice(0, 6);
  return (
    <section className="mt-20 rounded-card bg-mist p-7 sm:p-10">
      <p className="max-w-[70ch] text-lg leading-relaxed">{guide.intro}</p>
      <div className="mt-9 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="display text-2xl sm:text-3xl">{guide.noun} wording ideas</h2>
          <ul className="mt-5 grid gap-3.5">
            {guide.wording.map((w) => <li key={w} className="rounded-2xl bg-white px-5 py-4 leading-relaxed shadow-soft">{w}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="display text-2xl sm:text-3xl">Before you send it</h2>
          <ul className="mt-5 grid list-disc gap-3 pl-5 leading-relaxed marker:text-rani">
            {guide.tips.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </div>
      <nav aria-label="Related occasions" className="mt-10 border-t border-line pt-6">
        <h2 className="font-semibold">Related occasions</h2>
        <ul className="mt-3 flex flex-wrap gap-2.5">
          {related.map((c) => <li key={c.id}><Link to={`/categories/${c.id}`} className="inline-block rounded-full border border-ink/20 bg-white px-4 py-2 text-sm font-semibold hover:border-ink/45">{c.name}</Link></li>)}
        </ul>
      </nav>
    </section>
  );
}
