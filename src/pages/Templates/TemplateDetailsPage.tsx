import { Check, ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { TemplateGrid } from '@/components/templates/TemplateCard';
import { TierBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { templateLabel } from '@/data/seo';
import { describeSize } from '@/features/exports/sizes';
import { NotFoundPage } from '@/pages/NotFound/NotFoundPage';
import { getCategory, getTemplate, queryTemplates, templatePreview, templateSecondPage } from '@/services/templateService';

export function TemplateDetailsPage() {
  const t = getTemplate(useParams().id);
  if (!t) return <NotFoundPage />;
  const category = getCategory(t.category);
  const similar = [...new Set([...queryTemplates({ category: t.category }), ...queryTemplates({}).filter((x) => x.tags.some((tag) => t.tags.includes(tag)))])]
    .filter((x) => x.id !== t.id).slice(0, 4);
  return (
    <div className="wrap pt-8">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link to="/templates" className="hover:text-rani hover:underline">Templates</Link></li>
          <li className="flex items-center gap-1.5"><ChevronRight className="size-3.5" aria-hidden /><Link to={`/categories/${t.category}`} className="hover:text-rani hover:underline">{category?.name}</Link></li>
          <li className="flex items-center gap-1.5" aria-current="page"><ChevronRight className="size-3.5" aria-hidden />{t.name}</li>
        </ol>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div className="grid content-center justify-items-center gap-6 rounded-[1.75rem] bg-mist p-6 sm:p-12">
          <img src={templatePreview(t.id)} alt={`${t.name}, ${templateLabel(t).toLowerCase()}. ${t.description}`} width={t.width / 2} height={t.height / 2} fetchPriority="high" className="max-h-[42rem] w-auto rounded-lg shadow-lift" />
          {t.pages && <img src={templateSecondPage(t.id)} alt={`${t.name}, page 2`} width={t.width / 2} height={t.height / 2} loading="lazy" className="max-h-[42rem] w-auto rounded-lg shadow-lift" />}
        </div>
        <div className="lg:pt-8">
          <TierBadge tier={t.type} />
          <h1 className="display mt-4 text-4xl sm:text-5xl">{t.name}</h1>
          <p className="mt-2 font-semibold text-rani">{templateLabel(t)}</p>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">{t.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to={`/editor?template=${t.id}`}>Customize this design</Link></Button>
            <Button asChild size="lg" variant="secondary"><Link to={`/categories/${t.category}`}>More {category?.name} designs</Link></Button>
          </div>
          {t.type === 'premium' && <p className="mt-5 rounded-2xl bg-marigold-soft px-5 py-4 text-sm leading-relaxed">Premium designs are open to everyone while Toran Cards is in preview. You can edit and download this one for free.</p>}
          <dl className="mt-8 divide-y border-y text-[0.95rem]">
            {[['Size', describeSize(t)], ['Pages', t.pages ? '2, front and inside' : ''], ['Style', getCategory(t.category)?.subcategories?.find((s) => s.id === t.subcategory)?.name ?? t.subcategory], ['Also good for', t.alsoIn.map((id) => getCategory(id)?.name).join(', ')]].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-3.5"><dt className="text-ink-soft">{k}</dt><dd className="text-right font-semibold first-letter:uppercase">{v}</dd></div>
            ))}
            <div className="flex items-center justify-between gap-6 py-3.5"><dt className="text-ink-soft">Colours</dt><dd className="flex gap-1.5">{t.palette.map((c) => <span key={c} title={c} className="size-6.5 rounded-full ring-1 ring-ink/15" style={{ backgroundColor: c }} />)}</dd></div>
          </dl>
          <ul className="mt-7 grid gap-3">
            {['Every word, colour and shape is editable', t.pages ? 'Both pages in one print-ready PDF, or as PNG, JPG and SVG' : 'Print-ready PDF, PNG, JPG and SVG', t.tags.includes('qr code') ? 'Has a frame for a picture of your own QR code' : t.hasPhoto ? 'Has a frame for your own photo' : 'Add your own photos if you like'].map((x) => <li key={x} className="flex items-center gap-3"><Check className="size-5 text-rani" aria-hidden />{x}</li>)}
          </ul>
        </div>
      </div>
      {similar.length > 0 && <section className="pt-24"><h2 className="display mb-8 text-3xl">You might also like</h2><TemplateGrid templates={similar} /></section>}
    </div>
  );
}
