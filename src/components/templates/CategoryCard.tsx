import { Link } from 'react-router-dom';
import { queryTemplates, templatePreview, templatesIn } from '@/services/templateService';
import type { Category } from '@/types';

export function CategoryCard({ category: c }: { category: Category }) {
  const count = templatesIn(c.id).length;
  const picks = queryTemplates({ category: c.id }).filter((t) => t.orientation === 'portrait').slice(0, 2);
  return (
    <Link to={`/categories/${c.id}`} className="group relative flex h-64 flex-col overflow-hidden rounded-card p-6 text-white shadow-soft transition-shadow duration-300 hover:shadow-lift" style={{ backgroundColor: c.color }}>
      <span className="absolute inset-0 bg-linear-to-br from-black/25 to-black/0" aria-hidden />
      <span className="relative font-display text-[1.65rem] leading-tight">{c.name}</span>
      <span className="relative mt-1 text-sm font-semibold text-white/90">{count} {count === 1 ? 'design' : 'designs'}</span>
      <span className="absolute -right-3 -bottom-14 flex" aria-hidden>
        {picks.map((t, i) => (
          <img key={t.id} src={templatePreview(t.id, 'small')} alt="" width={400} height={560} loading="lazy" className={`w-30 rounded-md shadow-lift transition-transform duration-300 group-hover:-translate-y-3 ${i ? '-ml-8 rotate-8' : '-rotate-6'}`} />
        ))}
      </span>
    </Link>
  );
}
