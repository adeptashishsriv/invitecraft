import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { TierBadge } from '@/components/ui/badge';
import { templateLabel } from '@/data/seo';
import { getCategory, templatePreview } from '@/services/templateService';
import type { TemplateSummary } from '@/types';

export function TemplateCard({ template: t, eager = false }: { template: TemplateSummary; eager?: boolean }) {
  return (
    <article className="group flex flex-col">
      <Link to={`/templates/${t.id}`} className="relative block aspect-[5/6.4] overflow-hidden rounded-card bg-mist transition-shadow duration-300 group-hover:shadow-lift" aria-label={`Preview ${t.name}`}>
        <img
          src={templatePreview(t.id, 'small')} alt={`${t.name}, ${templateLabel(t).toLowerCase()}`} width={t.width / 5} height={t.height / 5}
          loading={eager ? 'eager' : 'lazy'} decoding="async"
          className="absolute inset-0 m-auto h-auto max-h-[calc(100%-2.5rem)] w-auto max-w-[calc(100%-2.5rem)] rounded-md shadow-soft transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-1"
        />
        <TierBadge tier={t.type} className="absolute top-3.5 left-3.5" />
      </Link>
      <div className="mt-3.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold"><Link to={`/templates/${t.id}`} className="hover:text-rani">{t.name}</Link></h3>
          <p className="text-sm text-ink-soft">{getCategory(t.category)?.name}{t.pages && ', 2 pages'}</p>
        </div>
        <Button asChild size="sm" variant="soft"><Link to={`/editor?template=${t.id}`} aria-label={`Customize ${t.name}`}>Customize</Link></Button>
      </div>
    </article>
  );
}

export const TemplateGrid = ({ templates, eagerCount = 0 }: { templates: TemplateSummary[]; eagerCount?: number }) => (
  <div className="grid grid-cols-1 gap-x-6 gap-y-10 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {templates.map((t, i) => <TemplateCard key={t.id} template={t} eager={i < eagerCount} />)}
  </div>
);
