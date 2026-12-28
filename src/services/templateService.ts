import categoriesJson from '@/data/categories.json';
import templateIndex from '@/data/template-index.json';
import { parseDocument } from '@/features/editor/document';
import type { CardDocument, Category, Orientation, TemplateSummary, Tier } from '@/types';
import { assetUrl } from '@/utils';

export const categories = categoriesJson as Category[];
export const templates = templateIndex as TemplateSummary[];

const loaders = import.meta.glob<{ default: unknown }>('/src/data/templates/*.json');

export const getCategory = (id: string | undefined) => categories.find((c) => c.id === id);
export const getTemplate = (id: string | undefined | null) => templates.find((t) => t.id === id);
export const isGreeting = (t: TemplateSummary) => t.tags.includes('greeting card');
export const inCategory = (t: TemplateSummary, id: string) => t.category === id || t.alsoIn.includes(id);
export const templatesIn = (id: string) => templates.filter((t) => inCategory(t, id));
export const templatePreview = (id: string, size: 'small' | 'large' = 'large') =>
  assetUrl(`templates/${id}${size === 'small' ? '-small' : ''}.webp`);

/** The second page of a two-page design. */
export const templateSecondPage = (id: string) => assetUrl(`templates/${id}-2.webp`);

/** A fresh, independent copy of a template. The original is never handed out. */
export async function loadTemplateDocument(id: string): Promise<CardDocument> {
  const load = loaders[`/src/data/templates/${id}.json`];
  if (!load) throw new Error('That template does not exist.');
  return parseDocument(structuredClone((await load()).default));
}

export type SortOrder = 'recommended' | 'newest' | 'name';
export interface TemplateQuery {
  search?: string;
  category?: string;
  subcategory?: string;
  tier?: Tier | 'all';
  orientation?: Orientation | 'all';
  photo?: boolean;
  /** Only cards that send a wish, not invitations. */
  greeting?: boolean;
  sort?: SortOrder;
}

const haystacks = new Map(
  templates.map((t) => [
    t.id,
    [t.name, t.subcategory, t.description, ...t.tags, ...[t.category, ...t.alsoIn].map((c) => getCategory(c)?.name ?? c)]
      .join(' ')
      .toLowerCase(),
  ]),
);

export function queryTemplates(q: TemplateQuery): TemplateSummary[] {
  const words = (q.search ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  const found = templates.filter(
    (t) =>
      words.every((w) => haystacks.get(t.id)?.includes(w)) &&
      (!q.category || q.category === 'all' || inCategory(t, q.category)) &&
      (!q.subcategory || q.subcategory === 'all' || t.subcategory === q.subcategory) &&
      (!q.tier || q.tier === 'all' || t.type === q.tier) &&
      (!q.orientation || q.orientation === 'all' || t.orientation === q.orientation) &&
      (!q.photo || t.hasPhoto) &&
      (!q.greeting || isGreeting(t)),
  );
  const own = (t: TemplateSummary) => (q.category && t.category === q.category ? 1 : 0);
  return found.sort((a, b) => {
    if (q.sort === 'name') return a.name.localeCompare(b.name);
    if (q.sort === 'newest') return b.added.localeCompare(a.added) || b.rank - a.rank;
    return own(b) - own(a) || Number(b.featured) - Number(a.featured) || b.rank - a.rank;
  });
}
