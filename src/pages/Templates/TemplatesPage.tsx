import { Search, SearchX, X } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { CategoryGuide } from '@/components/templates/CategoryGuide';
import { TemplateGrid } from '@/components/templates/TemplateCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { categoryHeading } from '@/data/seo';
import { useHydrated } from '@/hooks/useHydrated';
import { NotFoundPage } from '@/pages/NotFound/NotFoundPage';
import { categories, getCategory, queryTemplates, type SortOrder, type TemplateQuery } from '@/services/templateService';
import { cn } from '@/utils';

const TIERS = [{ value: 'all', label: 'All' }, { value: 'free', label: 'Free' }, { value: 'premium', label: 'Premium' }];
const SHAPES = [{ value: 'all', label: 'Any shape' }, { value: 'portrait', label: 'Portrait' }, { value: 'landscape', label: 'Landscape' }, { value: 'square', label: 'Square' }];
const SORTS = [{ value: 'recommended', label: 'Recommended' }, { value: 'newest', label: 'Newest' }, { value: 'name', label: 'Name, A to Z' }];

const NO_FILTERS = new URLSearchParams();

export function TemplatesPage() {
  const { category: categoryId } = useParams();
  const [address, setParams] = useSearchParams();
  const params = useHydrated() ? address : NO_FILTERS;
  const navigate = useNavigate();
  const category = getCategory(categoryId);
  if (categoryId && !category) return <NotFoundPage />;

  const get = (key: string, fallback: string) => params.get(key) ?? fallback;
  const set = (key: string, value: string, fallback: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== fallback) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  // Corporate designs are grouped by industry, New Year ones by age.
  const group = categoryId === 'corporate' ? { param: 'industry', label: 'Industry', all: 'All industries' } : { param: 'age', label: 'Age group', all: 'All ages' };
  const query: TemplateQuery = {
    search: get('q', ''),
    category: categoryId ?? 'all',
    subcategory: category?.subcategories?.find((s) => s.id === params.get(group.param))?.id ?? 'all',
    tier: get('type', 'all') as TemplateQuery['tier'],
    orientation: get('shape', 'all') as TemplateQuery['orientation'],
    photo: params.has('photo'),
    greeting: params.has('greeting'),
    sort: get('sort', 'recommended') as SortOrder,
  };
  const results = queryTemplates(query);
  const filtered = Boolean(query.search) || query.subcategory !== 'all' || query.tier !== 'all' || query.orientation !== 'all' || query.photo || query.greeting;
  const hasGreetings = queryTemplates({ category: query.category, greeting: true }).length > 0;

  return (
    <>
      <PageHeader title={category ? categoryHeading(category) : 'Find your invitation'}>
        {category?.description ?? 'Search by occasion, colour, motif or mood. Try “marigold”, “gold” or “dinosaur”.'}
      </PageHeader>
      <div className="wrap">
        <div role="search" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_13rem_10rem_11rem]">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-ink-soft" aria-hidden />
            <Input type="search" aria-label="Search templates" placeholder="Search templates" className="pl-10.5" value={query.search} onChange={(e) => set('q', e.target.value, '')} />
          </div>
          <Select aria-label="Category" value={categoryId ?? 'all'} onValueChange={(v) => { void navigate({ pathname: v === 'all' ? '/templates' : `/categories/${v}`, search: params.toString() }); }} options={[{ value: 'all', label: 'All categories' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
          <Select aria-label="Shape" value={query.orientation ?? 'all'} onValueChange={(v) => set('shape', v, 'all')} options={SHAPES} />
          <Select aria-label="Sort by" value={query.sort ?? 'recommended'} onValueChange={(v) => set('sort', v, 'recommended')} options={SORTS} />
        </div>
        {category?.subcategories && (
          <div role="group" aria-label={group.label} className="mt-4 flex flex-wrap gap-2">
            {[{ id: 'all', name: group.all }, ...category.subcategories].map((s) => <Chip key={s.id} active={query.subcategory === s.id} onClick={() => set(group.param, s.id, 'all')}>{s.name}</Chip>)}
          </div>
        )}
        <div className="mt-4 mb-9 flex flex-wrap items-center gap-2">
          {TIERS.map((t) => <Chip key={t.value} active={query.tier === t.value} onClick={() => set('type', t.value, 'all')}>{t.label}</Chip>)}
          <span className="mx-1 h-6 w-px bg-line" aria-hidden />
          <Chip active={query.photo ?? false} onClick={() => set('photo', query.photo ? '' : '1', '')}>With a photo</Chip>
          {(hasGreetings || query.greeting) && <Chip active={query.greeting ?? false} onClick={() => set('greeting', query.greeting ? '' : '1', '')}>Greeting cards</Chip>}
          {filtered && <Button variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}><X /> Clear filters</Button>}
          <p className="ml-auto text-sm text-ink-soft" role="status">{results.length} {results.length === 1 ? 'design' : 'designs'}</p>
        </div>
        {results.length ? <TemplateGrid templates={results} eagerCount={4} /> : (
          <div className="rounded-card bg-mist px-6 py-20 text-center">
            <SearchX className="mx-auto size-9 text-ink-soft" aria-hidden />
            <h2 className="mt-4 text-xl font-semibold">No designs match those filters</h2>
            <p className="mt-2 text-ink-soft">Try a broader word, or start with a blank card.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>
              <Button onClick={() => { void navigate('/editor'); }}>Start with a blank card</Button>
            </div>
          </div>
        )}
        {category && <CategoryGuide category={category} />}
      </div>
    </>
  );
}

const Chip = ({ active, onClick, children }: { active: boolean; onClick(): void; children: string }) => (
  <button type="button" aria-pressed={active} onClick={onClick} className={cn('h-10 rounded-full border px-4 text-sm font-semibold transition-colors', active ? 'border-ink bg-ink text-white' : 'border-ink/20 bg-white hover:border-ink/45')}>
    {children}
  </button>
);
